import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { invalidateCache } from '@/lib/cache';
import { logActivity } from '@/lib/activity-log';
import { getSessionFromRequest } from '@/lib/session';
import { sanitizeAttachmentsForStorage } from '@/lib/maintenance-attachments';
import {
  parseOptionalDate,
  sanitizePartsUsed,
  sanitizeRepairStatus,
  sanitizeServiceType,
  sanitizeWarrantyStatus,
} from '@/lib/maintenance-records';

export const dynamic = 'force-dynamic';

// GET /api/maintenance/[id] — ดึงรายละเอียดใบงานซ่อมเดียว
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const log = await prisma.maintenanceLog.findUnique({
      where: { id },
      include: {
        asset: {
          include: {
            item: true,
            storageLocation: true,
          },
        },
        handledBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    if (!log) {
      return NextResponse.json({ error: 'ไม่พบใบงานซ่อมบำรุงนี้' }, { status: 404 });
    }

    return NextResponse.json(log);
  } catch (error) {
    console.error('Failed to get maintenance log:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดข้อมูลใบงานซ่อมได้' }, { status: 500 });
  }
}

// PUT /api/maintenance/[id] — แก้ไขใบงานซ่อม / แนบหรือลบไฟล์แนบ (เฉพาะ ADMIN / OFFICER)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || !['ADMIN', 'OFFICER'].includes(session.role)) {
      return NextResponse.json(
        { error: 'เฉพาะผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเท่านั้นที่สามารถแก้ไขใบงานซ่อมได้' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const existing = await prisma.maintenanceLog.findUnique({
      where: { id },
      include: { asset: { include: { item: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบใบงานซ่อมบำรุงที่ต้องการแก้ไข' }, { status: 404 });
    }

    const body = await req.json();
    const {
      assetId,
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
      attachments,
    } = body;

    if (issue !== undefined && !String(issue).trim()) {
      return NextResponse.json({ error: 'กรุณาระบุอาการชำรุด / รายละเอียดงานซ่อม' }, { status: 400 });
    }

    const targetAssetId = assetId && typeof assetId === 'string' ? assetId : existing.assetId;
    const nextStatus = status !== undefined ? sanitizeRepairStatus(status) : existing.status;

    const dataToUpdate: any = {};
    if (assetId && assetId !== existing.assetId) dataToUpdate.assetId = assetId;
    if (serviceRecordNo !== undefined) {
      dataToUpdate.serviceRecordNo = serviceRecordNo ? String(serviceRecordNo).trim().slice(0, 120) : null;
    }
    if (serviceType !== undefined) dataToUpdate.serviceType = sanitizeServiceType(serviceType);
    if (issue !== undefined) dataToUpdate.issue = String(issue).trim();
    if (diagnosis !== undefined) dataToUpdate.diagnosis = diagnosis ? String(diagnosis).trim() : null;
    if (partsUsed !== undefined) {
      const cleanParts = sanitizePartsUsed(partsUsed);
      dataToUpdate.partsUsed = cleanParts.length > 0 ? cleanParts : [];
    }
    if (reportedDate !== undefined) dataToUpdate.reportedDate = parseOptionalDate(reportedDate);
    if (sentDate !== undefined) {
      const parsed = parseOptionalDate(sentDate);
      if (parsed) dataToUpdate.sentDate = parsed;
    }
    if (completedDate !== undefined) {
      dataToUpdate.completedDate = parseOptionalDate(completedDate);
    } else if (nextStatus === 'COMPLETED' && !existing.completedDate) {
      dataToUpdate.completedDate = new Date();
    }
    if (repairShop !== undefined) dataToUpdate.repairShop = repairShop ? String(repairShop).trim() : null;
    if (technicianName !== undefined) {
      dataToUpdate.technicianName = technicianName ? String(technicianName).trim() : null;
    }
    if (warrantyStatus !== undefined) dataToUpdate.warrantyStatus = sanitizeWarrantyStatus(warrantyStatus);
    if (repairCost !== undefined) dataToUpdate.repairCost = Math.max(0, Number(repairCost) || 0);
    if (status !== undefined) dataToUpdate.status = nextStatus;
    if (technicianNote !== undefined) {
      dataToUpdate.technicianNote = technicianNote ? String(technicianNote).trim() : null;
    }
    if (recommendation !== undefined) {
      dataToUpdate.recommendation = recommendation ? String(recommendation).trim() : null;
    }
    if (attachments !== undefined) {
      const cleanAttachments = sanitizeAttachmentsForStorage(attachments);
      dataToUpdate.attachments = cleanAttachments;
    }

    const updated = await prisma.maintenanceLog.update({
      where: { id },
      data: dataToUpdate,
      include: {
        asset: { include: { item: true, storageLocation: true } },
        handledBy: { select: { id: true, name: true, role: true } },
      },
    });

    // Sync EquipmentAsset status when repair status changes
    if (status !== undefined && nextStatus !== existing.status) {
      if (nextStatus === 'UNDER_REPAIR' || nextStatus === 'CANNOT_REPAIR') {
        await prisma.equipmentAsset.update({
          where: { id: targetAssetId },
          data: {
            status: 'MAINTENANCE',
            condition: 'DAMAGED',
            note:
              nextStatus === 'CANNOT_REPAIR'
                ? `ซ่อมไม่ได้ / รอจำหน่าย: ${updated.issue}`
                : `ส่งซ่อม: ${updated.issue}`,
          },
        });
      } else if (nextStatus === 'COMPLETED') {
        const otherActive = await prisma.maintenanceLog.count({
          where: {
            assetId: targetAssetId,
            id: { not: id },
            status: { in: ['UNDER_REPAIR', 'CANNOT_REPAIR'] },
          },
        });
        if (otherActive === 0) {
          await prisma.equipmentAsset.update({
            where: { id: targetAssetId },
            data: {
              status: 'AVAILABLE',
              condition: 'GOOD',
              note: `ซ่อมเสร็จสมบูรณ์: ${updated.technicianNote || 'พร้อมใช้งาน'}`,
            },
          });
        }
      }
    }

    invalidateCache('items:');
    invalidateCache('dashboard:');

    await logActivity({
      userId: session.uid,
      action: 'UPDATE',
      entityType: 'ITEM',
      entityId: targetAssetId,
      entityTitle: `${updated.asset?.assetCode || ''} (${updated.asset?.item?.name || ''})`,
      details: `แก้ไขใบงานซ่อม ${updated.serviceRecordNo || updated.id} (${updated.asset?.assetCode || ''}): ${updated.issue}`,
    });

    return NextResponse.json({ success: true, log: updated });
  } catch (error) {
    console.error('Failed to update maintenance log:', error);
    return NextResponse.json({ error: 'ไม่สามารถบันทึกการแก้ไขใบงานซ่อมได้' }, { status: 500 });
  }
}

// DELETE /api/maintenance/[id] — ลบรายการซ่อมที่กรอกผิดพลาด (เฉพาะ ADMIN / OFFICER)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || !['ADMIN', 'OFFICER'].includes(session.role)) {
      return NextResponse.json(
        { error: 'เฉพาะผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเท่านั้นที่สามารถลบรายการซ่อมได้' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const existing = await prisma.maintenanceLog.findUnique({
      where: { id },
      include: { asset: { include: { item: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบใบงานซ่อมบำรุงที่ต้องการลบ' }, { status: 404 });
    }

    await prisma.maintenanceLog.delete({ where: { id } });

    // If asset was locked in MAINTENANCE solely because of this deleted record, restore to AVAILABLE
    if (existing.asset?.status === 'MAINTENANCE') {
      const remainingActive = await prisma.maintenanceLog.count({
        where: {
          assetId: existing.assetId,
          status: { in: ['UNDER_REPAIR', 'CANNOT_REPAIR'] },
        },
      });
      if (remainingActive === 0) {
        await prisma.equipmentAsset.update({
          where: { id: existing.assetId },
          data: {
            status: 'AVAILABLE',
            condition: 'GOOD',
            note: 'คืนสถานะพร้อมใช้หลังลบรายการซ่อมที่บันทึกผิดพลาด',
          },
        });
      }
    }

    invalidateCache('items:');
    invalidateCache('dashboard:');

    await logActivity({
      userId: session.uid,
      action: 'DELETE',
      entityType: 'ITEM',
      entityId: existing.assetId,
      entityTitle: `${existing.asset?.assetCode || ''} (${existing.asset?.item?.name || ''})`,
      details: `ลบรายการซ่อม ${existing.serviceRecordNo || existing.id} (${existing.asset?.assetCode || ''}): ${existing.issue}`,
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Failed to delete maintenance log:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบรายการซ่อมได้' }, { status: 500 });
  }
}
