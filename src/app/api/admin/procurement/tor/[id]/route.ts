import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import { logActivity } from '@/lib/activity-log';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.procurementMaterialTor.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรายการวัสดุ TOR ที่ต้องการแก้ไข' }, { status: 404 });
    }

    const updated = await prisma.procurementMaterialTor.update({
      where: { id },
      data: {
        ...(body.code !== undefined ? { code: String(body.code).trim() || null } : {}),
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.categoryLabel !== undefined ? { categoryLabel: String(body.categoryLabel).trim() } : {}),
        ...(body.specification !== undefined ? { specification: String(body.specification).trim() } : {}),
        ...(body.defaultUnit !== undefined ? { defaultUnit: String(body.defaultUnit).trim() } : {}),
        ...(body.defaultQty !== undefined ? { defaultQty: Number(body.defaultQty) > 0 ? Number(body.defaultQty) : 1 } : {}),
        ...(body.subItems !== undefined
          ? {
              subItems:
                Array.isArray(body.subItems) && body.subItems.length > 0
                  ? (body.subItems as Prisma.InputJsonValue)
                  : Prisma.JsonNull,
            }
          : {}),
        ...(body.linkedItemId !== undefined ? { linkedItemId: body.linkedItemId ? String(body.linkedItemId) : null } : {}),
        ...(body.lastReceiptName !== undefined ? { lastReceiptName: body.lastReceiptName ? String(body.lastReceiptName).trim() : null } : {}),
        ...(body.lastUnitPrice !== undefined
          ? {
              lastUnitPrice:
                body.lastUnitPrice !== null && body.lastUnitPrice !== ''
                  ? Number(body.lastUnitPrice)
                  : null,
            }
          : {}),
        ...(body.lastActualUnit !== undefined ? { lastActualUnit: body.lastActualUnit ? String(body.lastActualUnit).trim() : null } : {}),
        ...(body.lastVendorId !== undefined ? { lastVendorId: body.lastVendorId ? String(body.lastVendorId) : null } : {}),
        ...(body.note !== undefined ? { note: body.note ? String(body.note).trim() : null } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
      include: {
        lastVendor: { select: { id: true, name: true } },
        linkedItem: {
          select: {
            id: true,
            code: true,
            name: true,
            unit: true,
            usageUnit: true,
            conversionRatio: true,
            minStockAlert: true,
          },
        },
      },
    });

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'TOR_UPDATE',
      entityType: 'PROCUREMENT_TOR',
      entityId: updated.id,
      entityTitle: `${updated.code || ''} ${updated.name}`.trim(),
      details: `แก้ไขข้อมูลคุณลักษณะวัสดุ (TOR): ${updated.name}`,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH /api/admin/procurement/tor/[id] error:', error);
    return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลวัสดุ TOR ได้' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.procurementMaterialTor.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรายการวัสดุ TOR' }, { status: 404 });
    }

    const refCount = await prisma.procurementRoundItem.count({ where: { torMaterialId: id } });
    if (refCount > 0) {
      await prisma.procurementMaterialTor.update({
        where: { id },
        data: { isActive: false },
      });
    } else {
      await prisma.procurementMaterialTor.delete({ where: { id } });
    }

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'TOR_DELETE',
      entityType: 'PROCUREMENT_TOR',
      entityId: id,
      entityTitle: existing.name,
      details: refCount > 0 ? `ซ่อนรายการ TOR จากคลังหลัก (เคยใช้ใน ${refCount} รอบ)` : `ลบรายการ TOR: ${existing.name}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/procurement/tor/[id] error:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบรายการวัสดุ TOR ได้' }, { status: 500 });
  }
}
