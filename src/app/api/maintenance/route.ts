import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { invalidateCache } from '@/lib/cache';
import { logActivity } from '@/lib/activity-log';
import { getSessionFromRequest } from '@/lib/session';
import {
  mergeMaintenanceAttachments,
  sanitizeAttachmentsForStorage,
} from '@/lib/maintenance-attachments';
import {
  parseOptionalDate,
  sanitizePartsUsed,
  sanitizeRepairStatus,
  sanitizeServiceType,
  sanitizeWarrantyStatus,
} from '@/lib/maintenance-records';

export const dynamic = 'force-dynamic';

// GET: List maintenance records with optional filters
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const assetId = searchParams.get('assetId');
    const serviceType = searchParams.get('serviceType');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const where: any = {};
    if (status && status !== 'ALL') where.status = status;
    if (assetId) where.assetId = assetId;
    if (serviceType && serviceType !== 'ALL') where.serviceType = serviceType;

    if (from || to) {
      where.sentDate = {};
      if (from) {
        const dFrom = parseOptionalDate(from);
        if (dFrom) {
          dFrom.setHours(0, 0, 0, 0);
          where.sentDate.gte = dFrom;
        }
      }
      if (to) {
        const dTo = parseOptionalDate(to);
        if (dTo) {
          dTo.setHours(23, 59, 59, 999);
          where.sentDate.lte = dTo;
        }
      }
    }

    const logs = await prisma.maintenanceLog.findMany({
      where,
      include: {
        asset: {
          include: {
            item: true,
            storageLocation: true,
          },
        },
        handledBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: [{ sentDate: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(logs);
  } catch (error: any) {
    console.error('Failed to get maintenance logs:', error);
    return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
  }
}

// POST: Create a new repair / Service Record OR Complete repair and return to stock
export async function POST(req: Request) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || !['ADMIN', 'OFFICER'].includes(session.role)) {
      return NextResponse.json(
        { error: 'เฉพาะผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเท่านั้นที่สามารถบันทึกหรือแก้ไขรายการซ่อมได้' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      action,
      assetId,
      logId,
      serviceRecordNo,
      serviceType,
      issue,
      diagnosis,
      partsUsed,
      reportedDate,
      sentDate,
      completedDate,
      repairShop,
      technicianName,
      warrantyStatus,
      repairCost,
      status,
      technicianNote,
      recommendation,
      userId,
      attachments,
    } = body;

    const actorId = session.uid || userId || null;

    // 1. Action: CREATE_RECORD or SEND_REPAIR (รองรับทั้งส่งซ่อม, บันทึกประวัติซ่อมเสร็จแล้ว, ซ่อมไม่ได้)
    if (action === 'CREATE_RECORD' || action === 'SEND_REPAIR') {
      if (!assetId || !issue || !String(issue).trim()) {
        return NextResponse.json(
          { error: 'กรุณาเลือกครุภัณฑ์และระบุอาการชำรุด / รายละเอียดงานซ่อม' },
          { status: 400 }
        );
      }

      const targetAsset = await prisma.equipmentAsset.findUnique({
        where: { id: assetId },
        include: { item: true },
      });
      if (!targetAsset) {
        return NextResponse.json({ error: 'ไม่พบข้อมูลครุภัณฑ์ในระบบ' }, { status: 404 });
      }

      const cleanStatus = action === 'SEND_REPAIR' && !status ? 'UNDER_REPAIR' : sanitizeRepairStatus(status);
      const cleanServiceType = sanitizeServiceType(serviceType);
      const cleanWarranty = sanitizeWarrantyStatus(warrantyStatus);
      const cleanParts = sanitizePartsUsed(partsUsed);
      const cleanAttachments = sanitizeAttachmentsForStorage(attachments);
      const parsedReportedDate = parseOptionalDate(reportedDate);
      const parsedSentDate = parseOptionalDate(sentDate) || parsedReportedDate || new Date();
      const parsedCompletedDate =
        parseOptionalDate(completedDate) || (cleanStatus === 'COMPLETED' ? new Date() : null);

      // Update asset status only when UNDER_REPAIR or CANNOT_REPAIR (COMPLETED history does NOT lock an AVAILABLE asset)
      if (cleanStatus === 'UNDER_REPAIR' || cleanStatus === 'CANNOT_REPAIR') {
        await prisma.equipmentAsset.update({
          where: { id: assetId },
          data: {
            status: 'MAINTENANCE',
            condition: 'DAMAGED',
            note:
              cleanStatus === 'CANNOT_REPAIR'
                ? `ซ่อมไม่ได้ / รอจำหน่าย: ${String(issue).trim()}`
                : `ส่งซ่อม: ${String(issue).trim()}`,
          },
        });
      } else if (cleanStatus === 'COMPLETED' && targetAsset.status === 'MAINTENANCE') {
        await prisma.equipmentAsset.update({
          where: { id: assetId },
          data: {
            status: 'AVAILABLE',
            condition: 'GOOD',
            note: `ซ่อมเสร็จสมบูรณ์: ${technicianNote || 'พร้อมใช้งาน'}`,
          },
        });
      }

      const log = await prisma.maintenanceLog.create({
        data: {
          assetId,
          serviceRecordNo: serviceRecordNo ? String(serviceRecordNo).trim().slice(0, 120) : null,
          serviceType: cleanServiceType,
          issue: String(issue).trim(),
          diagnosis: diagnosis ? String(diagnosis).trim() : null,
          partsUsed: cleanParts.length > 0 ? (cleanParts as any) : undefined,
          reportedDate: parsedReportedDate,
          sentDate: parsedSentDate,
          completedDate: parsedCompletedDate,
          repairShop: repairShop ? String(repairShop).trim() : 'ศูนย์ซ่อมบำรุงพัสดุ / ช่างประจำคณะ',
          technicianName: technicianName ? String(technicianName).trim() : null,
          warrantyStatus: cleanWarranty,
          repairCost: Number(repairCost) || 0,
          status: cleanStatus,
          handledById: actorId,
          technicianNote: technicianNote ? String(technicianNote).trim() : null,
          recommendation: recommendation ? String(recommendation).trim() : null,
          attachments: cleanAttachments.length > 0 ? (cleanAttachments as any) : undefined,
        },
        include: {
          asset: { include: { item: true, storageLocation: true } },
          handledBy: { select: { id: true, name: true, role: true } },
        },
      });

      invalidateCache('items:');
      invalidateCache('dashboard:');

      await logActivity({
        userId: actorId,
        action: 'UPDATE',
        entityType: 'ITEM',
        entityId: assetId,
        entityTitle: `${log.asset?.assetCode || ''} (${log.asset?.item?.name || ''})`,
        details: `${
          cleanStatus === 'COMPLETED' ? 'บันทึกประวัติการซ่อมบำรุง' : 'เปิดใบส่งซ่อมครุภัณฑ์'
        } ${log.asset?.assetCode || ''}${log.serviceRecordNo ? ` [${log.serviceRecordNo}]` : ''}: ${String(issue).trim()}`,
      });

      return NextResponse.json({ success: true, log }, { status: 201 });
    }

    // 2. Action: COMPLETE_REPAIR (ซ่อมเสร็จแล้ว -> คืนเข้าสต็อกพร้อมใช้)
    if (action === 'COMPLETE_REPAIR') {
      if (!assetId) {
        return NextResponse.json({ error: 'ไม่พบรหัสอุปกรณ์' }, { status: 400 });
      }

      const updatedAsset = await prisma.equipmentAsset.update({
        where: { id: assetId },
        data: {
          status: 'AVAILABLE',
          condition: 'GOOD',
          note: `ซ่อมเสร็จสมบูรณ์เมื่อ ${new Date().toLocaleDateString('th-TH')}: ${technicianNote || 'พร้อมใช้งาน'}`,
        },
        include: { item: true },
      });

      const incomingCompleteAttachments = sanitizeAttachmentsForStorage(attachments);
      const parsedCompletedDate = parseOptionalDate(completedDate) || new Date();
      const cleanParts = partsUsed !== undefined ? sanitizePartsUsed(partsUsed) : undefined;

      if (logId) {
        const existingLog = await prisma.maintenanceLog.findUnique({
          where: { id: logId },
          select: { attachments: true },
        });
        const mergedAttachments =
          incomingCompleteAttachments.length > 0
            ? mergeMaintenanceAttachments(existingLog?.attachments, incomingCompleteAttachments)
            : undefined;

        await prisma.maintenanceLog.update({
          where: { id: logId },
          data: {
            status: 'COMPLETED',
            completedDate: parsedCompletedDate,
            repairCost: repairCost !== undefined ? Number(repairCost) : undefined,
            repairShop: repairShop || undefined,
            technicianName: technicianName !== undefined ? String(technicianName).trim() || null : undefined,
            serviceRecordNo: serviceRecordNo !== undefined ? String(serviceRecordNo).trim() || null : undefined,
            diagnosis: diagnosis !== undefined ? String(diagnosis).trim() || null : undefined,
            recommendation: recommendation !== undefined ? String(recommendation).trim() || null : undefined,
            warrantyStatus: warrantyStatus !== undefined ? sanitizeWarrantyStatus(warrantyStatus) : undefined,
            ...(cleanParts ? { partsUsed: cleanParts as any } : {}),
            technicianNote: technicianNote || 'ซ่อมแซมเสร็จสมบูรณ์ นำส่งคืนคลังพร้อมใช้',
            ...(mergedAttachments ? { attachments: mergedAttachments as any } : {}),
          },
        });
      } else {
        await prisma.maintenanceLog.updateMany({
          where: { assetId, status: 'UNDER_REPAIR' },
          data: {
            status: 'COMPLETED',
            completedDate: parsedCompletedDate,
            technicianNote: technicianNote || 'ซ่อมแซมเสร็จสมบูรณ์ นำส่งคืนคลังพร้อมใช้',
          },
        });
      }

      invalidateCache('items:');
      invalidateCache('dashboard:');

      await logActivity({
        userId: actorId,
        action: 'UPDATE',
        entityType: 'ITEM',
        entityId: assetId,
        entityTitle: `${updatedAsset.assetCode} (${updatedAsset.item?.name || ''})`,
        details: `ซ่อมเสร็จและรับคืนเข้าคลังพร้อมใช้งาน: ${updatedAsset.assetCode} (${technicianNote || 'พร้อมใช้งาน'})`,
      });

      return NextResponse.json({ success: true, asset: updatedAsset });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Maintenance API error:', error);
    return NextResponse.json({ error: 'Maintenance action failed' }, { status: 500 });
  }
}
