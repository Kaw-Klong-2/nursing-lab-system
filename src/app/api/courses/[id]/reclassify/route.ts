import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { invalidateCache } from '@/lib/cache';
import { getSessionFromRequest } from '@/lib/session';
import { logActivity } from '@/lib/activity-log';
import {
  resolveCourseSubGroupTag,
  UNASSIGNED_SUBGROUP_LABEL,
} from '@/lib/course-subgroup-utils';

type ReclassifyTarget = {
  recordType: 'REQUISITION' | 'BORROW' | 'POS_TX' | 'PRACTICE';
  id: string;
};

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session?.uid) {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }

    const actor = await prisma.user.findUnique({
      where: { id: session.uid },
      select: { id: true, role: true },
    });
    if (!actor || !['ADMIN', 'OFFICER'].includes(actor.role)) {
      return NextResponse.json(
        { error: 'เฉพาะแอดมินหรือเจ้าหน้าที่เท่านั้นที่สามารถจัดกลุ่มย้อนหลังได้' },
        { status: 403 }
      );
    }

    const { id: courseId } = await params;
    const body = await req.json();
    const items: ReclassifyTarget[] = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'กรุณาเลือกรายการที่ต้องการจัดกลุ่มอย่างน้อย 1 รายการ' }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, code: true, name: true },
    });
    if (!course) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลรายวิชา' }, { status: 404 });
    }

    const resolved = await resolveCourseSubGroupTag(prisma, {
      courseId,
      courseSubGroupId: body.courseSubGroupId,
      sectionLabel: body.sectionLabel,
    });

    const updatedRefs: string[] = [];

    await prisma.$transaction(async (tx) => {
      for (const target of items) {
        if (target.recordType === 'REQUISITION') {
          const reqRec = await tx.requisitionRequest.findFirst({
            where: { id: target.id, courseId },
            include: { borrowRequest: { select: { id: true, courseId: true } } },
          });
          if (!reqRec) continue;

          await tx.requisitionRequest.update({
            where: { id: reqRec.id },
            data: {
              courseSubGroupId: resolved.courseSubGroupId,
              sectionLabel: resolved.sectionLabel,
            },
          });

          // Sync StockTransactions associated with this requisition
          await tx.stockTransaction.updateMany({
            where: { referenceNumber: reqRec.requestNumber, courseId },
            data: {
              courseSubGroupId: resolved.courseSubGroupId,
              sectionLabel: resolved.sectionLabel,
            },
          });

          // Sync paired One-Stop BorrowRequest if same course
          if (reqRec.borrowRequest && reqRec.borrowRequest.courseId === courseId) {
            await tx.borrowRequest.update({
              where: { id: reqRec.borrowRequest.id },
              data: {
                courseSubGroupId: resolved.courseSubGroupId,
                sectionLabel: resolved.sectionLabel,
              },
            });
          }

          updatedRefs.push(reqRec.requestNumber);
        } else if (target.recordType === 'BORROW') {
          const brwRec = await tx.borrowRequest.findFirst({
            where: { id: target.id, courseId },
            include: { requisitionRequest: { select: { id: true, courseId: true, requestNumber: true } } },
          });
          if (!brwRec) continue;

          await tx.borrowRequest.update({
            where: { id: brwRec.id },
            data: {
              courseSubGroupId: resolved.courseSubGroupId,
              sectionLabel: resolved.sectionLabel,
            },
          });

          if (brwRec.requisitionRequest && brwRec.requisitionRequest.courseId === courseId) {
            await tx.requisitionRequest.update({
              where: { id: brwRec.requisitionRequest.id },
              data: {
                courseSubGroupId: resolved.courseSubGroupId,
                sectionLabel: resolved.sectionLabel,
              },
            });
            await tx.stockTransaction.updateMany({
              where: { referenceNumber: brwRec.requisitionRequest.requestNumber, courseId },
              data: {
                courseSubGroupId: resolved.courseSubGroupId,
                sectionLabel: resolved.sectionLabel,
              },
            });
          }

          updatedRefs.push(brwRec.requestNumber);
        } else if (target.recordType === 'POS_TX') {
          const posTx = await tx.stockTransaction.findFirst({
            where: { id: target.id, courseId },
            select: { id: true, referenceNumber: true },
          });
          if (!posTx) continue;

          if (posTx.referenceNumber) {
            await tx.stockTransaction.updateMany({
              where: { referenceNumber: posTx.referenceNumber, courseId },
              data: {
                courseSubGroupId: resolved.courseSubGroupId,
                sectionLabel: resolved.sectionLabel,
              },
            });
            updatedRefs.push(posTx.referenceNumber);
          } else {
            await tx.stockTransaction.update({
              where: { id: posTx.id },
              data: {
                courseSubGroupId: resolved.courseSubGroupId,
                sectionLabel: resolved.sectionLabel,
              },
            });
            updatedRefs.push(`POS-${posTx.id.slice(0, 8)}`);
          }
        } else if (target.recordType === 'PRACTICE') {
          const pbRec = await tx.practiceBooking.findFirst({
            where: { id: target.id, courseId },
            select: { id: true, bookingNumber: true },
          });
          if (!pbRec) continue;

          await tx.practiceBooking.update({
            where: { id: pbRec.id },
            data: {
              courseSubGroupId: resolved.courseSubGroupId,
              sectionLabel: resolved.sectionLabel,
            },
          });
          updatedRefs.push(pbRec.bookingNumber);
        }
      }
    });

    await logActivity({
      userId: actor.id,
      action: 'UPDATE',
      entityType: 'COURSE',
      entityId: courseId,
      entityTitle: `${course.code} ${course.name}`,
      details: `จัดกลุ่มย่อยย้อนหลัง ${updatedRefs.length} รายการ (${updatedRefs.slice(0, 5).join(', ')}${updatedRefs.length > 5 ? '...' : ''}) → กลุ่ม: ${resolved.subGroupName || UNASSIGNED_SUBGROUP_LABEL}${resolved.sectionLabel ? ` / ${resolved.sectionLabel}` : ''}`,
    });

    invalidateCache('courses_');
    invalidateCache('requisitions:');
    invalidateCache('borrow:');
    invalidateCache('dashboard:');

    return NextResponse.json({
      success: true,
      updatedCount: updatedRefs.length,
      message: `จัดกลุ่มย้อนหลังสำเร็จ ${updatedRefs.length} รายการ`,
    });
  } catch (error) {
    console.error('Failed to reclassify course records:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการจัดกลุ่มย้อนหลัง' },
      { status: 500 }
    );
  }
}
