/**
 * โมดูลคำสั่งปฏิบัติการสำหรับผู้ใช้งานทั่วไปและอาจารย์ (Role-Scoped User Action Tools)
 * - ทุกคำสั่งผ่าน 2 ขั้นตอน: Propose (Preview & Impact Card) -> Confirm -> Execute
 * - บังคับตรวจสอบสิทธิ์ RBAC + CourseEnrollment + ความเป็นเจ้าของ (userId = actor.id) ทั้งตอน Propose และ Execute
 */

import { prisma } from './prisma';
import { invalidateCache } from './cache';
import { logActivity } from './activity-log';
import { createNotification, notifyAdvisorByName, notifyRoles } from './notifications';
import { getBangkokParts, getBangkokStartOfDay } from './date-time-utils';
import { validateStudentCourseEnrollment, COURSE_ENROLLMENT_FORBIDDEN_MESSAGE } from './course-enrollment';
import { expandSmartDateList, resolveRoomsBySmartAliases } from './chatbot-domain-brain';
import { PendingAdminAction, SuggestedLink } from '@/types/chatbot';
import { ToolActor } from './chatbot-tools';

function makeUserActionId(): string {
  return `uact_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export const USER_ACTION_TOOL_DECLARATIONS = [
  {
    name: 'propose_practice_booking',
    description:
      'เตรียมยื่นคำขอจองรอบฝึกทักษะปฏิบัติการ (PracticeBooking) ให้ผู้ใช้งานปัจจุบัน โดยตรวจสอบรอบที่เปิดรับและจำนวนที่นั่งว่างจริงก่อนแสดงการ์ดยืนยัน',
    parameters: {
      type: 'OBJECT',
      properties: {
        dateStr: { type: 'STRING', description: 'วันที่ต้องการฝึก รูปแบบ YYYY-MM-DD (ค.ศ.)' },
        roomQuery: { type: 'STRING', description: 'ชื่อหรือรหัสห้อง (ถ้ามี) เช่น LAB-01-1, LAB-03' },
        startTime: { type: 'STRING', description: 'เวลาเริ่มต้นของรอบ เช่น "09:00", "13:00" (ถ้าไม่ระบุจะเลือกจากรอบที่เปิดในวันนั้น)' },
        skillTopic: { type: 'STRING', description: 'หัตถการที่ต้องการฝึก เช่น "การฉีดยา IM/SC", "การทำแผลปลอดเชื้อ", "การสวนปัสสาวะ"' },
        courseQuery: { type: 'STRING', description: 'รหัสหรือชื่อรายวิชาที่เกี่ยวข้อง (ถ้ามี) เช่น 222, 01980222' },
        practiceKitQuery: { type: 'STRING', description: 'ชื่อชุดฝึกปฏิบัติการที่ต้องการใช้ร่วมด้วย (ถ้ามี)' },
        objectives: { type: 'STRING', description: 'วัตถุประสงค์เพิ่มเติม (ถ้ามี)' },
      },
      required: ['dateStr', 'skillTopic'],
    },
  },
  {
    name: 'propose_borrow_requisition',
    description:
      'เตรียมยื่นคำขอยืมครุภัณฑ์ (BorrowRequest) และ/หรือขอเบิกเวชภัณฑ์สิ้นเปลือง (RequisitionRequest) ให้ผู้ใช้งานปัจจุบัน ตรวจสอบสิทธิ์ลงทะเบียนรายวิชา (CourseEnrollment) และสต็อกคงเหลือจริงก่อนแสดงการ์ดยืนยัน',
    parameters: {
      type: 'OBJECT',
      properties: {
        items: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              query: { type: 'STRING', description: 'ชื่อหรือรหัสพัสดุ/ครุภัณฑ์ เช่น "ถุงมือ", "เครื่องวัดความดัน", "เข็มฉีดยา"' },
              quantity: { type: 'INTEGER', description: 'จำนวนที่ต้องการ (ค่าเริ่มต้น 1)' },
            },
            required: ['query', 'quantity'],
          },
          description: 'รายการครุภัณฑ์และ/หรือเวชภัณฑ์ที่ต้องการยืม-เบิก',
        },
        courseQuery: { type: 'STRING', description: 'รหัสหรือชื่อรายวิชา เช่น "222", "01980222" (นิสิตต้องเลือกวิชาที่ลงทะเบียนเรียน)' },
        purpose: { type: 'STRING', description: 'วัตถุประสงค์การใช้งาน เช่น "ฝึกหัตถการในชั้นเรียน", "ซ้อมสอบ OSCE"' },
        useTarget: { type: 'STRING', description: 'SIMULATION (ฝึกกับหุ่นจำลอง — ค่าเริ่มต้น) หรือ HUMAN (ใช้กับคนจริง)' },
        borrowDate: { type: 'STRING', description: 'วันที่ต้องการรับ/ใช้งาน รูปแบบ YYYY-MM-DD (ไม่ระบุ = วันนี้)' },
        expectedReturnDate: { type: 'STRING', description: 'วันที่กำหนดคืนครุภัณฑ์ รูปแบบ YYYY-MM-DD (ไม่ระบุ = ถัดจากวันยืม 1 วัน)' },
      },
      required: ['items', 'purpose'],
    },
  },
  {
    name: 'propose_report_issue',
    description:
      'เตรียมแจ้งครุภัณฑ์ชำรุด/มีปัญหา (EquipmentIssueReport) ให้เจ้าหน้าที่ห้องปฏิบัติการรับทราบและดำเนินการซ่อมบำรุง',
    parameters: {
      type: 'OBJECT',
      properties: {
        assetQuery: { type: 'STRING', description: 'รหัสครุภัณฑ์หรือชื่ออุปกรณ์ เช่น "AED-01", "EQ-MED-0004", "เครื่องวัดความดัน"' },
        issueDescription: { type: 'STRING', description: 'อาการชำรุดหรือปัญหาที่พบอย่างชัดเจน' },
        urgency: { type: 'STRING', description: 'ระดับความเร่งด่วน: NORMAL (ปกติ), URGENT (ด่วน), หรือ CRITICAL (วิกฤติ/ห้ามใช้ทันที)' },
        contactPhone: { type: 'STRING', description: 'เบอร์ติดต่อกลับ (ถ้ามี)' },
      },
      required: ['assetQuery', 'issueDescription'],
    },
  },
  {
    name: 'propose_cancel_my_request',
    description:
      'เตรียมยกเลิกคำขอของตนเองที่ยังมีสถานะรออนุมัติ (PENDING) เท่านั้น (รองรับคำขอยืม เบิก จองห้อง และจองรอบฝึก)',
    parameters: {
      type: 'OBJECT',
      properties: {
        referenceCode: { type: 'STRING', description: 'รหัสเอกสารคำขอของตนเอง เช่น BRW-..., REQ-..., ROOM-..., SPB-...' },
      },
      required: ['referenceCode'],
    },
  },
];

export async function proposeUserScopedAction(
  toolName: string,
  rawArgs: Record<string, any> | undefined,
  actor: ToolActor
): Promise<{ pendingAction?: PendingAdminAction; error?: string; message: string }> {
  const role = (actor.role || 'USER').toUpperCase();
  if (role === 'VIEWER' || role === 'EXECUTIVE') {
    return {
      error: 'FORBIDDEN',
      message: 'บทบาทผู้ใช้งานนี้ใช้งานได้เฉพาะโหมดสอบถามและวิเคราะห์ข้อมูลเท่านั้นครับ',
    };
  }

  const args = rawArgs || {};

  switch (toolName) {
    case 'propose_practice_booking': {
      const expandedDates = expandSmartDateList([String(args.dateStr || '')]);
      const dateStr = expandedDates[0];
      const skillTopic = typeof args.skillTopic === 'string' ? args.skillTopic.trim() : '';
      const roomQuery = typeof args.roomQuery === 'string' ? args.roomQuery.trim() : '';
      const startTime = typeof args.startTime === 'string' ? args.startTime.trim() : '';
      const courseQuery = typeof args.courseQuery === 'string' ? args.courseQuery.trim() : '';
      const practiceKitQuery = typeof args.practiceKitQuery === 'string' ? args.practiceKitQuery.trim() : '';
      const objectives = typeof args.objectives === 'string' ? args.objectives.trim() : '';

      if (!dateStr || !skillTopic) {
        return { error: 'INVALID_ARGS', message: 'กรุณาระบุวันที่ (YYYY-MM-DD) และหัตถการที่ต้องการฝึกให้ครบถ้วนครับ' };
      }

      const [y, m, d] = dateStr.split('-').map(Number);
      const dayStart = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
      const dayEnd = new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));

      let roomIdsFilter: string[] | undefined;
      if (roomQuery) {
        const resolved = await resolveRoomsBySmartAliases([roomQuery]);
        if (resolved.matched.length > 0) {
          roomIdsFilter = resolved.matched.map((r) => r.id);
        }
      }

      const openSlots = await prisma.practiceSlot.findMany({
        where: {
          date: { gte: dayStart, lte: dayEnd },
          isOpen: true,
          ...(roomIdsFilter ? { roomId: { in: roomIdsFilter } } : {}),
          ...(startTime ? { startTime } : {}),
        },
        include: {
          room: { select: { id: true, code: true, name: true } },
          bookings: {
            where: { status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] } },
            select: { id: true, userId: true },
          },
        },
        orderBy: [{ startTime: 'asc' }, { room: { code: 'asc' } }],
        take: 15,
      });

      const availableSlots = openSlots.filter((s) => s.bookings.length < s.maxCapacity);
      if (availableSlots.length === 0) {
        return {
          error: 'NO_OPEN_SLOT',
          message: `ไม่พบรอบฝึกทักษะที่เปิดรับและยังมีที่นั่งว่างในวันที่ ${dateStr}${roomQuery ? ` ห้อง ${roomQuery}` : ''} ครับ แนะนำให้ลองเช็กตารางรอบฝึกวันอื่น`,
        };
      }

      const targetSlot = availableSlots[0];
      if (targetSlot.bookings.some((b) => b.userId === actor.id)) {
        return {
          error: 'ALREADY_BOOKED',
          message: `คุณมีรายการจองรอบฝึกทักษะห้อง ${targetSlot.room.code} วันที่ ${dateStr} เวลา ${targetSlot.startTime}-${targetSlot.endTime} น. อยู่แล้วครับ`,
        };
      }

      let course: { id: string; code: string; name: string; instructorName: string } | null = null;
      if (courseQuery) {
        course = await prisma.course.findFirst({
          where: {
            status: 'ACTIVE',
            OR: [
              { code: { contains: courseQuery, mode: 'insensitive' } },
              { name: { contains: courseQuery, mode: 'insensitive' } },
            ],
          },
          select: { id: true, code: true, name: true, instructorName: true },
        });
        if (!course) {
          return { error: 'COURSE_NOT_FOUND', message: `ไม่พบรายวิชา "${courseQuery}" ในระบบครับ` };
        }
        const enrollCheck = await validateStudentCourseEnrollment({ userId: actor.id, courseId: course.id });
        if (!enrollCheck.ok) {
          return { error: 'NOT_ENROLLED', message: COURSE_ENROLLMENT_FORBIDDEN_MESSAGE };
        }
      }

      let kit: { id: string; code: string; name: string } | null = null;
      if (practiceKitQuery) {
        kit = await prisma.practiceKit.findFirst({
          where: {
            isActive: true,
            OR: [
              { code: { contains: practiceKitQuery, mode: 'insensitive' } },
              { name: { contains: practiceKitQuery, mode: 'insensitive' } },
            ],
          },
          select: { id: true, code: true, name: true },
        });
      }

      const remainingSeats = targetSlot.maxCapacity - targetSlot.bookings.length;
      const warnings: string[] = [];
      if (availableSlots.length > 1 && !startTime && !roomQuery) {
        warnings.push(
          `วันที่ ${dateStr} มีรอบว่างทั้งหมด ${availableSlots.length} รอบ ระบบเลือกรอบแรก (${targetSlot.room.code} ${targetSlot.startTime}-${targetSlot.endTime} น.) ให้ — พิมพ์ระบุห้องหรือเวลาอื่นเพื่อเปลี่ยนได้ก่อนยืนยัน`
        );
      }

      const pendingAction: PendingAdminAction = {
        actionId: makeUserActionId(),
        actionType: 'CREATE_PRACTICE_BOOKING',
        title: `จองรอบฝึกทักษะปฏิบัติการ (${targetSlot.room.code})`,
        summary: `ฝึก "${skillTopic}" วันที่ ${dateStr} เวลา ${targetSlot.startTime}-${targetSlot.endTime} น.`,
        severity: 'LOW',
        impactCount: 1,
        details: [
          { label: 'หัตถการที่ฝึก', value: skillTopic, highlight: true },
          { label: 'ห้องและรอบเวลา', value: `${targetSlot.room.code} (${targetSlot.startTime} - ${targetSlot.endTime} น.)` },
          { label: 'วันที่', value: dateStr },
          { label: 'ที่นั่งคงเหลือ', value: `ว่าง ${remainingSeats} / ${targetSlot.maxCapacity} ที่นั่ง` },
          ...(course ? [{ label: 'รายวิชา / อาจารย์', value: `[${course.code}] ${course.name} (${course.instructorName})` }] : []),
          ...(kit ? [{ label: 'ชุดฝึกปฏิบัติการ', value: `${kit.code} ${kit.name}` }] : []),
          { label: 'สถานะหลังยื่น', value: 'PENDING (รอเจ้าหน้าที่/อาจารย์อนุมัติ)' },
        ],
        warnings: warnings.length > 0 ? warnings : undefined,
        payload: {
          slotId: targetSlot.id,
          roomCode: targetSlot.room.code,
          dateStr,
          startTime: targetSlot.startTime,
          endTime: targetSlot.endTime,
          skillTopic,
          objectives: objectives || null,
          courseId: course?.id || null,
          advisorName: course?.instructorName || null,
          practiceKitId: kit?.id || null,
        },
        createdAt: Date.now(),
      };

      return { pendingAction, message: 'เตรียมคำขอจองรอบฝึกทักษะเรียบร้อย กรุณาตรวจสอบและกดยืนยันครับ' };
    }

    case 'propose_borrow_requisition': {
      const rawItems: Array<{ query: string; quantity?: number }> = Array.isArray(args.items) ? args.items : [];
      const courseQuery = typeof args.courseQuery === 'string' ? args.courseQuery.trim() : '';
      const purpose = typeof args.purpose === 'string' && args.purpose.trim() ? args.purpose.trim() : 'ฝึกปฏิบัติการพยาบาล';
      const useTarget = String(args.useTarget || 'SIMULATION').toUpperCase() === 'HUMAN' ? 'HUMAN' : 'SIMULATION';

      const bkkNow = getBangkokParts(new Date());
      const defaultToday = `${bkkNow.year}-${String(bkkNow.month + 1).padStart(2, '0')}-${String(bkkNow.day).padStart(2, '0')}`;
      const borrowDates = expandSmartDateList([String(args.borrowDate || defaultToday)]);
      const borrowDateStr = borrowDates[0] || defaultToday;
      const [by, bm, bd] = borrowDateStr.split('-').map(Number);
      const nextDayDefault = new Date(Date.UTC(by, bm - 1, bd + 1)).toISOString().slice(0, 10);
      const returnDates = expandSmartDateList([String(args.expectedReturnDate || nextDayDefault)]);
      const expectedReturnDateStr = returnDates[0] || nextDayDefault;

      if (rawItems.length === 0) {
        return { error: 'INVALID_ARGS', message: 'กรุณาระบุชื่อพัสดุหรือครุภัณฑ์และจำนวนที่ต้องการยืม/เบิกครับ' };
      }

      // ตรวจสอบรายวิชาและสิทธิ์ CourseEnrollment สำหรับนิสิต
      let course: { id: string; code: string; name: string; instructorName: string } | null = null;
      if (courseQuery) {
        course = await prisma.course.findFirst({
          where: {
            status: 'ACTIVE',
            OR: [
              { code: { contains: courseQuery, mode: 'insensitive' } },
              { name: { contains: courseQuery, mode: 'insensitive' } },
            ],
          },
          select: { id: true, code: true, name: true, instructorName: true },
        });
        if (!course) {
          return { error: 'COURSE_NOT_FOUND', message: `ไม่พบรายวิชา "${courseQuery}" ในระบบครับ` };
        }
        const enrollCheck = await validateStudentCourseEnrollment({ userId: actor.id, courseId: course.id });
        if (!enrollCheck.ok) {
          return { error: 'NOT_ENROLLED', message: COURSE_ENROLLMENT_FORBIDDEN_MESSAGE };
        }
      } else if (role === 'USER') {
        const myEnrollments = await prisma.courseEnrollment.findMany({
          where: { userId: actor.id, course: { status: 'ACTIVE' } },
          include: { course: { select: { id: true, code: true, name: true, instructorName: true } } },
          take: 10,
        });
        if (myEnrollments.length === 1) {
          course = myEnrollments[0].course;
        } else if (myEnrollments.length > 1) {
          return {
            error: 'NEED_COURSE',
            message: `คุณลงทะเบียนอยู่ ${myEnrollments.length} รายวิชา (${myEnrollments.map((e) => `${e.course.code} ${e.course.name}`).join(', ')}) กรุณาระบุว่าต้องการยืม/เบิกในรายวิชาใดครับ`,
          };
        } else {
          return {
            error: 'NO_ENROLLMENT',
            message: 'ยังไม่พบรายชื่อของคุณลงทะเบียนในรายวิชาใดในระบบ กรุณาติดต่ออาจารย์ประจำวิชาหรือเจ้าหน้าที่ห้องแล็บเพื่อเพิ่มรายชื่อลงในรายวิชาก่อนครับ',
          };
        }
      }

      const borrowItems: Array<{ itemId: string; code: string; name: string; quantity: number; unit: string; available: number }> = [];
      const requisitionItems: Array<{ itemId: string; code: string; name: string; quantity: number; unit: string; available: number }> = [];
      const warnings: string[] = [];
      const notFoundNames: string[] = [];

      for (const reqItem of rawItems) {
        const q = String(reqItem?.query || '').trim();
        const qty = Math.max(1, Math.floor(Number(reqItem?.quantity || 1)));
        if (!q) continue;

        const found = await prisma.item.findFirst({
          where: {
            status: 'ACTIVE',
            OR: [
              { code: { equals: q, mode: 'insensitive' } },
              { name: { contains: q, mode: 'insensitive' } },
              { code: { contains: q, mode: 'insensitive' } },
            ],
          },
          include: {
            assets: { where: { status: 'AVAILABLE', isBorrowable: true }, select: { id: true } },
            stockLots: { where: { quantityRemaining: { gt: 0 } }, select: { quantityRemaining: true } },
          },
        });

        if (!found) {
          notFoundNames.push(q);
          continue;
        }

        if (found.type === 'EQUIPMENT') {
          if (!found.isBorrowable) {
            warnings.push(`"${found.name}" เป็นอุปกรณ์ประจำห้อง (ไม่อนุญาตให้ยืมออกนอกห้อง)`);
            continue;
          }
          const available = found.assets.length;
          if (available < qty) {
            warnings.push(`"${found.name}" ว่างพร้อมยืม ${available} ${found.unit} (ขอ ${qty} ${found.unit})`);
          }
          borrowItems.push({ itemId: found.id, code: found.code, name: found.name, quantity: qty, unit: found.unit, available });
        } else {
          const available = found.stockLots.reduce((sum, l) => sum + (l.quantityRemaining || 0), 0);
          if (available < qty) {
            warnings.push(`"${found.name}" คงเหลือในคลัง ${available} ${found.unit} (ขอเบิก ${qty} ${found.unit})`);
          }
          requisitionItems.push({ itemId: found.id, code: found.code, name: found.name, quantity: qty, unit: found.unit, available });
        }
      }

      if (borrowItems.length === 0 && requisitionItems.length === 0) {
        return {
          error: 'ITEMS_NOT_FOUND',
          message:
            notFoundNames.length > 0
              ? `ไม่พบรายการพัสดุ "${notFoundNames.join(', ')}" ที่พร้อมให้ยืม/เบิกในคลังครับ ลองค้นหาชื่อพัสดุที่มีในคลังก่อนได้เลย`
              : `ไม่สามารถสร้างคำขอได้: ${warnings.join('; ')}`,
        };
      }

      if (notFoundNames.length > 0) {
        warnings.push(`ไม่พบรายการในคลัง: ${notFoundNames.join(', ')}`);
      }

      const totalItems = borrowItems.length + requisitionItems.length;
      const pendingAction: PendingAdminAction = {
        actionId: makeUserActionId(),
        actionType: 'CREATE_BORROW_REQUISITION',
        title: `ยื่นคำขอ${borrowItems.length > 0 && requisitionItems.length > 0 ? 'ยืมครุภัณฑ์ + เบิกเวชภัณฑ์' : borrowItems.length > 0 ? 'ยืมครุภัณฑ์' : 'เบิกเวชภัณฑ์'} (${totalItems} รายการ)`,
        summary: `${purpose}${course ? ` • วิชา ${course.code}` : ''}`,
        severity: warnings.length > 0 ? 'MEDIUM' : 'LOW',
        impactCount: totalItems,
        details: [
          ...(borrowItems.length > 0
            ? [{ label: 'ครุภัณฑ์ที่ขอยืม', value: borrowItems.map((b) => `${b.name} ×${b.quantity} ${b.unit}`).join(', '), highlight: true }]
            : []),
          ...(requisitionItems.length > 0
            ? [{ label: 'เวชภัณฑ์ที่ขอเบิก', value: requisitionItems.map((r) => `${r.name} ×${r.quantity} ${r.unit}`).join(', '), highlight: true }]
            : []),
          ...(course ? [{ label: 'รายวิชา / อาจารย์', value: `[${course.code}] ${course.name} (${course.instructorName})` }] : []),
          { label: 'วัตถุประสงค์', value: `${purpose} (${useTarget === 'HUMAN' ? 'ใช้กับคนจริง' : 'ฝึกกับหุ่นจำลอง'})` },
          {
            label: borrowItems.length > 0 ? 'วันยืม - กำหนดคืน' : 'วันที่ต้องการรับของ',
            value: borrowItems.length > 0 ? `${borrowDateStr} ถึง ${expectedReturnDateStr}` : borrowDateStr,
          },
          { label: 'สถานะหลังยื่น', value: 'PENDING (รออนุมัติ)' },
        ],
        warnings: warnings.length > 0 ? warnings : undefined,
        payload: {
          borrowItems,
          requisitionItems,
          courseId: course?.id || null,
          courseCode: course?.code || null,
          advisorName: course?.instructorName || null,
          purpose,
          useTarget,
          borrowDateStr,
          expectedReturnDateStr,
        },
        createdAt: Date.now(),
      };

      return { pendingAction, message: 'เตรียมคำขอยืม-เบิกพัสดุเรียบร้อย กรุณาตรวจสอบรายการและกดยืนยันครับ' };
    }

    case 'propose_report_issue': {
      const assetQuery = typeof args.assetQuery === 'string' ? args.assetQuery.trim() : '';
      const issueDescription = typeof args.issueDescription === 'string' ? args.issueDescription.trim() : '';
      const rawUrgency = String(args.urgency || 'NORMAL').toUpperCase();
      const urgency: 'NORMAL' | 'URGENT' | 'CRITICAL' =
        rawUrgency === 'CRITICAL' ? 'CRITICAL' : rawUrgency === 'URGENT' ? 'URGENT' : 'NORMAL';
      const contactPhone = typeof args.contactPhone === 'string' ? args.contactPhone.trim() : '';

      if (!assetQuery || !issueDescription) {
        return { error: 'INVALID_ARGS', message: 'กรุณาระบุรหัส/ชื่อครุภัณฑ์ และอาการชำรุดที่พบครับ' };
      }

      const asset = await prisma.equipmentAsset.findFirst({
        where: {
          OR: [
            { assetCode: { equals: assetQuery, mode: 'insensitive' } },
            { assetCode: { contains: assetQuery, mode: 'insensitive' } },
            { govAssetCode: { contains: assetQuery, mode: 'insensitive' } },
            { item: { name: { contains: assetQuery, mode: 'insensitive' } } },
          ],
        },
        include: { item: { select: { name: true, code: true } } },
      });

      if (!asset) {
        return { error: 'ASSET_NOT_FOUND', message: `ไม่พบครุภัณฑ์ที่ตรงกับ "${assetQuery}" ในระบบครับ` };
      }

      const pendingAction: PendingAdminAction = {
        actionId: makeUserActionId(),
        actionType: 'REPORT_ISSUE',
        title: `แจ้งครุภัณฑ์ชำรุด (${asset.assetCode})`,
        summary: `${asset.item.name} — ${issueDescription}`,
        severity: urgency === 'CRITICAL' ? 'HIGH' : urgency === 'URGENT' ? 'MEDIUM' : 'LOW',
        impactCount: 1,
        details: [
          { label: 'ครุภัณฑ์', value: `${asset.assetCode} — ${asset.item.name}`, highlight: true },
          { label: 'อาการที่พบ', value: issueDescription },
          { label: 'ระดับความเร่งด่วน', value: urgency === 'CRITICAL' ? '🚨 วิกฤติ (ระงับใช้งานทันที)' : urgency === 'URGENT' ? '⚠️ ด่วน' : 'ปกติ' },
          { label: 'ผู้แจ้ง', value: actor.name },
        ],
        warnings:
          urgency === 'CRITICAL'
            ? ['ระดับ CRITICAL จะปรับสถานะครุภัณฑ์เป็น MAINTENANCE ทันทีเพื่อความปลอดภัย']
            : undefined,
        payload: {
          assetId: asset.id,
          assetCode: asset.assetCode,
          assetName: asset.item.name,
          issueDescription,
          urgency,
          contactPhone: contactPhone || null,
        },
        createdAt: Date.now(),
      };

      return { pendingAction, message: `เตรียมใบแจ้งครุภัณฑ์ชำรุด (${asset.assetCode}) เรียบร้อย กรุณาตรวจสอบและกดยืนยันครับ` };
    }

    case 'propose_cancel_my_request': {
      const code = typeof args.referenceCode === 'string' ? args.referenceCode.trim() : '';
      if (!code) {
        return { error: 'INVALID_ARGS', message: 'กรุณาระบุรหัสคำขอที่ต้องการยกเลิก เช่น BRW-..., REQ-..., ROOM-..., SPB-...' };
      }

      // ค้นหาเฉพาะคำขอที่เป็นของ actor.id เองเท่านั้น
      const [brw, req, rm, pb] = await Promise.all([
        prisma.borrowRequest.findFirst({ where: { requestNumber: { equals: code, mode: 'insensitive' }, userId: actor.id } }),
        prisma.requisitionRequest.findFirst({ where: { requestNumber: { equals: code, mode: 'insensitive' }, userId: actor.id } }),
        prisma.roomBooking.findFirst({
          where: { bookingNumber: { equals: code, mode: 'insensitive' }, userId: actor.id },
          include: { room: { select: { code: true } } },
        }),
        prisma.practiceBooking.findFirst({
          where: { bookingNumber: { equals: code, mode: 'insensitive' }, userId: actor.id },
        }),
      ]);

      let target: { entityType: 'BORROW' | 'REQUISITION' | 'ROOM' | 'PRACTICE'; id: string; code: string; status: string; desc: string } | null = null;
      if (brw) target = { entityType: 'BORROW', id: brw.id, code: brw.requestNumber, status: brw.status, desc: `คำขอยืมครุภัณฑ์ (${brw.purpose})` };
      else if (req) target = { entityType: 'REQUISITION', id: req.id, code: req.requestNumber, status: req.status, desc: `คำขอเบิกเวชภัณฑ์ (${req.purpose})` };
      else if (rm) target = { entityType: 'ROOM', id: rm.id, code: rm.bookingNumber, status: rm.status, desc: `จองห้อง ${rm.room.code} (${rm.title})` };
      else if (pb) target = { entityType: 'PRACTICE', id: pb.id, code: pb.bookingNumber, status: pb.status, desc: `จองรอบฝึก (${pb.skillTopic})` };

      if (!target) {
        return {
          error: 'NOT_FOUND',
          message: `ไม่พบคำขอรหัส "${code}" ที่เป็นชื่อของคุณในระบบครับ (สามารถยกเลิกได้เฉพาะคำขอของตนเองเท่านั้น)`,
        };
      }

      if (target.status !== 'PENDING') {
        return {
          error: 'NOT_PENDING',
          message: `คำขอ ${target.code} มีสถานะปัจจุบันเป็น ${target.status} จึงไม่สามารถยกเลิกเองผ่านแชทได้ (ยกเลิกได้เฉพาะสถานะ PENDING เท่านั้น กรุณาติดต่อเจ้าหน้าที่ห้องแล็บครับ)`,
        };
      }

      const pendingAction: PendingAdminAction = {
        actionId: makeUserActionId(),
        actionType: 'CANCEL_MY_REQUEST',
        title: `ยกเลิกคำขอ ${target.code}`,
        summary: `เปลี่ยนสถานะ ${target.desc} จาก PENDING เป็น CANCELLED`,
        severity: 'MEDIUM',
        impactCount: 1,
        details: [
          { label: 'รหัสคำขอ', value: target.code, highlight: true },
          { label: 'รายละเอียด', value: target.desc },
          { label: 'สถานะใหม่', value: 'CANCELLED (ยกเลิก)' },
        ],
        payload: target,
        createdAt: Date.now(),
      };

      return { pendingAction, message: `เตรียมยกเลิกคำขอ ${target.code} เรียบร้อย กรุณากดยืนยันครับ` };
    }

    default:
      return { error: 'UNKNOWN_USER_TOOL', message: `ไม่พบเครื่องมือ ${toolName}` };
  }
}

export async function executeConfirmedUserScopedAction(
  pendingAction: PendingAdminAction,
  actor: ToolActor
): Promise<{
  success: boolean;
  replyText: string;
  executionResult?: { success: boolean; referenceCode?: string; viewUrl?: string };
  suggestedLinks?: SuggestedLink[];
}> {
  const role = (actor.role || 'USER').toUpperCase();
  if (role === 'VIEWER' || role === 'EXECUTIVE') {
    return {
      success: false,
      replyText: '❌ ปฏิเสธการดำเนินการ: บทบาทนี้ไม่ได้รับอนุญาตให้บันทึกรายการในระบบครับ',
    };
  }

  const p = pendingAction.payload || {};

  try {
    switch (pendingAction.actionType) {
      case 'CREATE_PRACTICE_BOOKING': {
        const slot = await prisma.practiceSlot.findUnique({
          where: { id: p.slotId },
          include: {
            room: { select: { code: true } },
            bookings: { where: { status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] } }, select: { id: true } },
          },
        });
        if (!slot || !slot.isOpen || slot.bookings.length >= slot.maxCapacity) {
          return {
            success: false,
            replyText: '❌ ไม่สามารถจองได้ เนื่องจากรอบฝึกทักษะนี้เต็มหรือถูกปิดไปแล้วครับ',
          };
        }

        if (p.courseId) {
          const enrollCheck = await validateStudentCourseEnrollment({ userId: actor.id, courseId: p.courseId });
          if (!enrollCheck.ok) {
            return { success: false, replyText: `❌ ${COURSE_ENROLLMENT_FORBIDDEN_MESSAGE}` };
          }
        }

        const bkk = getBangkokParts(new Date());
        const thaiYear = bkk.year + 543;
        const datePart = `${thaiYear}${String(bkk.month + 1).padStart(2, '0')}${String(bkk.day).padStart(2, '0')}`;
        const count = await prisma.practiceBooking.count();
        const bookingNumber = `SPB-${datePart}-${String(count + 1).padStart(3, '0')}`;

        await prisma.practiceBooking.create({
          data: {
            bookingNumber,
            userId: actor.id,
            slotId: slot.id,
            skillTopic: p.skillTopic,
            objectives: p.objectives || null,
            courseId: p.courseId || null,
            advisorName: p.advisorName || null,
            practiceKitId: p.practiceKitId || null,
            bookedById: actor.id,
            status: 'PENDING',
          },
        });

        invalidateCache('dashboard:');
        notifyRoles(['ADMIN', 'OFFICER'], {
          title: `คำขอจองรอบฝึกทักษะใหม่ [${bookingNumber}]`,
          message: `${actor.name} ขอจองรอบฝึกห้อง ${slot.room.code} วันที่ ${p.dateStr} (${p.startTime}-${p.endTime})`,
          type: 'REQUEST_SUBMITTED',
          linkUrl: '/approvals',
        }).catch(() => {});

        await logActivity({
          userId: actor.id,
          userName: actor.name,
          userRole: actor.role,
          action: 'BOOKING_CREATE',
          entityType: 'PRACTICE_BOOKING',
          entityTitle: bookingNumber,
          details: `จองรอบฝึกผ่าน AI: ${slot.room.code} ${p.dateStr} (${p.skillTopic})`,
        });

        return {
          success: true,
          replyText: `✅ **ยื่นคำขอจองรอบฝึกทักษะสำเร็จ!**\n• รหัสคำขอ: **${bookingNumber}**\n• ห้อง: ${slot.room.code} วันที่ ${p.dateStr} (${p.startTime}-${p.endTime} น.)\n• หัตถการ: ${p.skillTopic}\n\nระบบส่งเรื่องไปยังเจ้าหน้าที่/อาจารย์เพื่อพิจารณาอนุมัติแล้วครับ`,
          executionResult: { success: true, referenceCode: bookingNumber, viewUrl: '/practice' },
          suggestedLinks: [{ label: 'ดูรายการรอบฝึกทักษะ', href: '/practice' }],
        };
      }

      case 'CREATE_BORROW_REQUISITION': {
        if (p.courseId) {
          const enrollCheck = await validateStudentCourseEnrollment({ userId: actor.id, courseId: p.courseId });
          if (!enrollCheck.ok) {
            return { success: false, replyText: `❌ ${COURSE_ENROLLMENT_FORBIDDEN_MESSAGE}` };
          }
        }

        const borrowItems: Array<{ itemId: string; quantity: number; name: string }> = p.borrowItems || [];
        const requisitionItems: Array<{ itemId: string; quantity: number; name: string; unit?: string }> = p.requisitionItems || [];
        const bkk = getBangkokParts(new Date());
        const datePart = `${bkk.year}${String(bkk.month + 1).padStart(2, '0')}${String(bkk.day).padStart(2, '0')}`;
        const [by, bm, bd] = String(p.borrowDateStr).split('-').map(Number);
        const [ry, rm, rd] = String(p.expectedReturnDateStr).split('-').map(Number);
        const borrowDate = new Date(Date.UTC(by, bm - 1, bd, 0, 0, 0, 0));
        const expectedReturnDate = new Date(Date.UTC(ry, rm - 1, rd, 0, 0, 0, 0));

        const createdCodes: string[] = [];

        await prisma.$transaction(async (tx) => {
          let createdReqId: string | null = null;
          if (requisitionItems.length > 0) {
            const reqCount = await tx.requisitionRequest.count();
            const reqNumber = `REQ-${datePart}-${String(reqCount + 1).padStart(3, '0')}`;
            const reqRecord = await tx.requisitionRequest.create({
              data: {
                requestNumber: reqNumber,
                userId: actor.id,
                courseId: p.courseId || null,
                purpose: p.purpose,
                useTarget: p.useTarget || 'SIMULATION',
                dateNeeded: borrowDate,
                advisorName: p.advisorName || null,
                status: 'PENDING',
                items: {
                  create: requisitionItems.map((it) => ({
                    itemId: it.itemId,
                    quantityRequested: it.quantity,
                    requestedUnit: it.unit || null,
                  })),
                },
              },
            });
            createdReqId = reqRecord.id;
            createdCodes.push(reqNumber);
          }

          if (borrowItems.length > 0) {
            const brwCount = await tx.borrowRequest.count();
            const brwNumber = `BRW-${datePart}-${String(brwCount + 1).padStart(3, '0')}`;
            await tx.borrowRequest.create({
              data: {
                requestNumber: brwNumber,
                userId: actor.id,
                courseId: p.courseId || null,
                purpose: p.purpose,
                useTarget: p.useTarget || 'SIMULATION',
                borrowDate,
                expectedReturnDate,
                advisorName: p.advisorName || null,
                requisitionRequestId: createdReqId,
                status: 'PENDING',
                items: {
                  create: borrowItems.map((it) => ({
                    itemId: it.itemId,
                    quantity: it.quantity,
                  })),
                },
              },
            });
            createdCodes.push(brwNumber);
          }
        });

        invalidateCache('dashboard:');
        notifyRoles(['ADMIN', 'OFFICER'], {
          title: `คำขอยืม-เบิกพัสดุใหม่ [${createdCodes.join(' / ')}]`,
          message: `${actor.name} ยื่นคำขอผ่าน AI (${p.purpose})`,
          type: 'REQUEST_SUBMITTED',
          linkUrl: '/approvals',
        }).catch(() => {});
        if (p.advisorName) {
          notifyAdvisorByName(p.advisorName, {
            title: `นิสิตยื่นคำขอยืม-เบิกพัสดุ [${createdCodes.join(' / ')}]`,
            message: `${actor.name} ยื่นคำขอในรายวิชา ${p.courseCode || ''} (${p.purpose})`,
            type: 'INSTRUCTOR_ACK',
            linkUrl: '/approvals',
          }).catch(() => {});
        }

        await logActivity({
          userId: actor.id,
          userName: actor.name,
          userRole: actor.role,
          action: 'BOOKING_CREATE',
          entityType: borrowItems.length > 0 ? 'BORROW' : 'REQUISITION',
          entityTitle: createdCodes.join(' / '),
          details: `ยื่นคำขอยืม-เบิกผ่าน AI (${p.purpose})`,
        });

        return {
          success: true,
          replyText: `✅ **ยื่นคำขอเรียบร้อยแล้วครับ!**\n• รหัสเอกสาร: **${createdCodes.join(', ')}**\n• สถานะ: รออนุมัติ (PENDING)\n\nเมื่ออาจารย์และเจ้าหน้าที่อนุมัติแล้ว ระบบจะแจ้งเตือนให้มารับพัสดุที่ห้องเตรียมการ ชั้น 3 ครับ`,
          executionResult: { success: true, referenceCode: createdCodes[0], viewUrl: '/borrow' },
          suggestedLinks: [{ label: 'ติดตามสถานะคำขอ', href: '/borrow' }],
        };
      }

      case 'REPORT_ISSUE': {
        const now = new Date();
        const bkk = getBangkokParts(now);
        const thaiYear = bkk.year + 543;
        const datePart = `${thaiYear}${String(bkk.month + 1).padStart(2, '0')}${String(bkk.day).padStart(2, '0')}`;
        const countToday = await prisma.equipmentIssueReport.count({
          where: { createdAt: { gte: getBangkokStartOfDay(now) } },
        });
        const reportNumber = `REP-${datePart}-${String(countToday + 1).padStart(3, '0')}`;
        const reporterRole = role === 'USER' ? 'STUDENT' : role === 'ADMIN' || role === 'OFFICER' ? 'OFFICER' : 'TEACHER';

        await prisma.$transaction(async (tx) => {
          await tx.equipmentIssueReport.create({
            data: {
              reportNumber,
              assetId: p.assetId,
              reporterName: actor.name,
              reporterRole,
              contactPhone: p.contactPhone || null,
              issueDescription: p.issueDescription,
              urgency: p.urgency || 'NORMAL',
              status: 'PENDING',
            },
          });

          if (p.urgency === 'CRITICAL') {
            await tx.equipmentAsset.update({
              where: { id: p.assetId },
              data: {
                status: 'MAINTENANCE',
                condition: 'DAMAGED',
                note: `ระงับใช้ชั่วคราว (แจ้งผ่าน AI): ${p.issueDescription}`,
              },
            });
          }
        });

        notifyRoles(['ADMIN', 'OFFICER'], {
          title: `แจ้งครุภัณฑ์ชำรุด [${reportNumber}]`,
          message: `${actor.name} แจ้ง ${p.assetCode} (${p.assetName}): ${p.issueDescription}`,
          type: 'MAINTENANCE',
          priority: p.urgency === 'CRITICAL' ? 'URGENT' : 'HIGH',
          linkUrl: '/maintenance',
        }).catch(() => {});

        await logActivity({
          userId: actor.id,
          userName: actor.name,
          userRole: actor.role,
          action: 'UPDATE',
          entityType: 'ITEM',
          entityTitle: `${reportNumber} (${p.assetCode})`,
          details: `แจ้งครุภัณฑ์ชำรุดผ่าน AI: ${p.issueDescription}`,
        });

        return {
          success: true,
          replyText: `🔧 **บันทึกใบแจ้งครุภัณฑ์ชำรุดเรียบร้อยแล้วครับ!**\n• เลขที่แจ้งซ่อม: **${reportNumber}**\n• อุปกรณ์: ${p.assetCode} (${p.assetName})\n• อาการ: ${p.issueDescription}\n\nระบบได้ส่งแจ้งเตือนไปยังเจ้าหน้าที่ห้องปฏิบัติการแล้วครับ`,
          executionResult: { success: true, referenceCode: reportNumber, viewUrl: '/maintenance/report' },
          suggestedLinks: [{ label: 'ดูหน้าซ่อมบำรุง/แจ้งชำรุด', href: role === 'ADMIN' || role === 'OFFICER' ? '/maintenance' : '/maintenance/report' }],
        };
      }

      case 'CANCEL_MY_REQUEST': {
        let updatedCount = 0;
        if (p.entityType === 'BORROW') {
          const r = await prisma.borrowRequest.updateMany({
            where: { id: p.id, userId: actor.id, status: 'PENDING' },
            data: { status: 'CANCELLED' },
          });
          updatedCount = r.count;
        } else if (p.entityType === 'REQUISITION') {
          const r = await prisma.requisitionRequest.updateMany({
            where: { id: p.id, userId: actor.id, status: 'PENDING' },
            data: { status: 'CANCELLED' },
          });
          updatedCount = r.count;
        } else if (p.entityType === 'ROOM') {
          const r = await prisma.roomBooking.updateMany({
            where: { id: p.id, userId: actor.id, status: 'PENDING' },
            data: { status: 'CANCELLED' },
          });
          updatedCount = r.count;
        } else if (p.entityType === 'PRACTICE') {
          const r = await prisma.practiceBooking.updateMany({
            where: { id: p.id, userId: actor.id, status: 'PENDING' },
            data: { status: 'CANCELLED' },
          });
          updatedCount = r.count;
        }

        if (updatedCount === 0) {
          return {
            success: false,
            replyText: `❌ ไม่สามารถยกเลิกคำขอ ${p.code} ได้ (อาจถูกอนุมัติหรือยกเลิกไปแล้ว หรือไม่ใช่คำขอของคุณครับ)`,
          };
        }

        invalidateCache('room-bookings:');
        invalidateCache('dashboard:');

        await logActivity({
          userId: actor.id,
          userName: actor.name,
          userRole: actor.role,
          action: 'BOOKING_CANCEL',
          entityType: p.entityType === 'ROOM' ? 'ROOM_BOOKING' : p.entityType === 'PRACTICE' ? 'PRACTICE_BOOKING' : p.entityType,
          entityTitle: p.code,
          details: `ยกเลิกคำขอตนเองผ่าน AI (${p.code})`,
        });

        await createNotification({
          userId: actor.id,
          title: `ยกเลิกคำขอ ${p.code} เรียบร้อย`,
          message: `คุณได้ยกเลิกคำขอเลขที่ ${p.code} เรียบร้อยแล้ว`,
          type: 'SYSTEM',
          linkUrl: p.entityType === 'ROOM' ? '/rooms' : p.entityType === 'PRACTICE' ? '/practice' : '/borrow',
        }).catch(() => {});

        return {
          success: true,
          replyText: `✅ **ยกเลิกคำขอ ${p.code} เรียบร้อยแล้วครับ**`,
          executionResult: {
            success: true,
            referenceCode: p.code,
            viewUrl: p.entityType === 'ROOM' ? '/rooms' : p.entityType === 'PRACTICE' ? '/practice' : '/borrow',
          },
          suggestedLinks: [{ label: 'ดูรายการคำขอ', href: p.entityType === 'ROOM' ? '/rooms' : p.entityType === 'PRACTICE' ? '/practice' : '/borrow' }],
        };
      }

      default:
        return { success: false, replyText: 'ไม่พบประเภทคำสั่งที่รองรับครับ' };
    }
  } catch (err: any) {
    console.error('executeConfirmedUserScopedAction error:', err);
    return {
      success: false,
      replyText: `❌ เกิดข้อผิดพลาดในการบันทึกรายการ: ${err?.message || 'โปรดลองใหม่อีกครั้ง'}`,
    };
  }
}
