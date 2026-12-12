import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import { ensureProcurementSeeded, generateNextTorCode } from '@/lib/procurement-server';
import { logActivity } from '@/lib/activity-log';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').trim().toLowerCase();
    const category = (searchParams.get('category') || '').trim();
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const rows = await prisma.procurementMaterialTor.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(category && category !== 'ALL' ? { categoryLabel: category } : {}),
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
            stockLots: {
              where: { quantityRemaining: { gt: 0 } },
              select: { quantityRemaining: true },
            },
          },
        },
      },
      orderBy: [{ code: 'asc' }, { name: 'asc' }],
    });

    const mapped = rows
      .map((row) => {
        const currentStock = row.linkedItem
          ? row.linkedItem.stockLots.reduce((sum, lot) => sum + (lot.quantityRemaining || 0), 0)
          : undefined;
        return {
          ...row,
          linkedItem: row.linkedItem
            ? {
                id: row.linkedItem.id,
                code: row.linkedItem.code,
                name: row.linkedItem.name,
                unit: row.linkedItem.unit,
                usageUnit: row.linkedItem.usageUnit,
                conversionRatio: row.linkedItem.conversionRatio,
                minStockAlert: row.linkedItem.minStockAlert,
                currentStock,
              }
            : null,
        };
      })
      .filter((row) => {
        if (!search) return true;
        return (
          (row.code || '').toLowerCase().includes(search) ||
          row.name.toLowerCase().includes(search) ||
          row.specification.toLowerCase().includes(search) ||
          row.categoryLabel.toLowerCase().includes(search) ||
          (row.lastReceiptName || '').toLowerCase().includes(search) ||
          (row.linkedItem?.name || '').toLowerCase().includes(search) ||
          (row.linkedItem?.code || '').toLowerCase().includes(search)
        );
      });

    return NextResponse.json(mapped);
  } catch (error) {
    console.error('GET /api/admin/procurement/tor error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดฐานข้อมูลวัสดุ TOR ได้' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();
    const body = await req.json();
    const name = String(body.name || '').trim();
    const specification = String(body.specification || '').trim();

    if (!name || !specification) {
      return NextResponse.json(
        { error: 'กรุณาระบุชื่อรายการวัสดุและคุณลักษณะเฉพาะ (TOR)' },
        { status: 400 }
      );
    }

    const code = body.code ? String(body.code).trim() : await generateNextTorCode();

    const created = await prisma.procurementMaterialTor.create({
      data: {
        code,
        name,
        categoryLabel: String(body.categoryLabel || 'วัสดุการแพทย์และเวชภัณฑ์').trim(),
        specification,
        defaultUnit: String(body.defaultUnit || 'ชิ้น').trim(),
        defaultQty: Number(body.defaultQty) > 0 ? Number(body.defaultQty) : 1,
        subItems: Array.isArray(body.subItems) && body.subItems.length > 0
          ? (body.subItems as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        linkedItemId: body.linkedItemId ? String(body.linkedItemId) : null,
        lastReceiptName: body.lastReceiptName ? String(body.lastReceiptName).trim() : null,
        lastUnitPrice:
          body.lastUnitPrice !== undefined && body.lastUnitPrice !== null && body.lastUnitPrice !== ''
            ? Number(body.lastUnitPrice)
            : null,
        lastActualUnit: body.lastActualUnit ? String(body.lastActualUnit).trim() : null,
        lastVendorId: body.lastVendorId ? String(body.lastVendorId) : null,
        note: body.note ? String(body.note).trim() : null,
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
      action: 'TOR_CREATE',
      entityType: 'PROCUREMENT_TOR',
      entityId: created.id,
      entityTitle: `${created.code} ${created.name}`,
      details: `เพิ่มข้อมูลคุณลักษณะวัสดุ (TOR) ใหม่: ${created.name}`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/admin/procurement/tor error:', error);
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'รหัส TOR นี้มีอยู่ในระบบแล้ว' }, { status: 409 });
    }
    return NextResponse.json({ error: 'ไม่สามารถบันทึกข้อมูลวัสดุ TOR ได้' }, { status: 500 });
  }
}
