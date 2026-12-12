import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import { invalidateCache } from '@/lib/cache';
import { logActivity } from '@/lib/activity-log';
import { ProcurementSubItem } from '@/lib/procurement-types';

export const dynamic = 'force-dynamic';

interface StockInEntryInput {
  roundItemId: string;
  subIndex?: number | null;
  targetItemId?: string | null;
  createNewItem?: {
    name: string;
    categoryId: string;
    unit: string;
    usageUnit?: string;
    conversionRatio?: number;
  } | null;
  lotNumber: string;
  brand?: string | null;
  packSize: number;
  packageUnit: string;
  usageUnit?: string | null;
  quantity: number;
  unitCost: number;
  expiryDate?: string | null;
  supplier?: string | null;
  receivedDate?: string | null;
  note?: string | null;
  rememberMapping?: boolean;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id: roundId } = await context.params;
    const body = await req.json();
    const entries: StockInEntryInput[] = Array.isArray(body.entries) ? body.entries : [];

    if (entries.length === 0) {
      return NextResponse.json({ error: 'กรุณาเลือกอย่างน้อย 1 รายการเพื่อนำเข้าสต็อก' }, { status: 400 });
    }

    const round = await prisma.procurementRound.findUnique({
      where: { id: roundId },
      include: { items: true },
    });

    if (!round) {
      return NextResponse.json({ error: 'ไม่พบรอบการจัดซื้อ' }, { status: 404 });
    }

    const itemById = new Map(round.items.map((it) => [it.id, it]));
    const results: Array<{ roundItemId: string; subIndex?: number | null; itemId: string; lotId: string; itemName: string }> = [];

    for (const entry of entries) {
      const roundItem = itemById.get(entry.roundItemId);
      if (!roundItem) continue;

      const qty = Math.round(Number(entry.quantity) || 0);
      if (qty <= 0 || !entry.lotNumber?.trim()) continue;

      let resolvedItemId = entry.targetItemId || null;
      let resolvedItem = resolvedItemId
        ? await prisma.item.findUnique({ where: { id: resolvedItemId } })
        : null;

      // Create new inventory consumable item if requested
      if (!resolvedItem && entry.createNewItem?.name?.trim() && entry.createNewItem?.categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: entry.createNewItem.categoryId },
        });
        const prefix = (category?.code || 'MAT').toUpperCase();
        const existingCount = await prisma.item.count({
          where: { code: { startsWith: `${prefix}-` } },
        });
        const code = `${prefix}-${String(existingCount + 1).padStart(4, '0')}-${Date.now().toString().slice(-3)}`;

        resolvedItem = await prisma.item.create({
          data: {
            code,
            name: entry.createNewItem.name.trim(),
            type: 'CONSUMABLE',
            categoryId: entry.createNewItem.categoryId,
            unit: entry.createNewItem.unit?.trim() || entry.packageUnit || 'หน่วย',
            usageUnit: entry.createNewItem.usageUnit?.trim() || entry.usageUnit?.trim() || 'ชิ้น',
            conversionRatio: Number(entry.createNewItem.conversionRatio) > 0 ? Number(entry.createNewItem.conversionRatio) : Number(entry.packSize) || 1,
            minStockAlert: 5,
            brand: entry.brand?.trim() || null,
            description: roundItem.specification.slice(0, 500),
            status: 'ACTIVE',
            isBorrowable: false,
          },
        });
        resolvedItemId = resolvedItem.id;
      }

      if (!resolvedItem || !resolvedItemId) {
        continue;
      }

      const parsedPackSize = Number(entry.packSize) > 0 ? Math.round(Number(entry.packSize)) : Math.round(Number(resolvedItem.conversionRatio) || 1);
      const computedTotalPieces = Math.round(qty * parsedPackSize);
      const unitCost = Number(entry.unitCost) || 0;
      const totalCost = Math.round(qty * unitCost * 100) / 100;
      const parsedReceivedDate = entry.receivedDate ? new Date(entry.receivedDate) : round.deliveryDate || new Date();
      const effectivePackageUnit = entry.packageUnit?.trim() || resolvedItem.unit || 'หน่วย';
      const effectiveUsageUnit = entry.usageUnit?.trim() || resolvedItem.usageUnit || 'ชิ้น';

      const createdLot = await prisma.$transaction(async (db) => {
        const lot = await db.stockLot.create({
          data: {
            itemId: resolvedItem!.id,
            lotNumber: entry.lotNumber.trim(),
            brand: entry.brand?.trim() || null,
            packSize: parsedPackSize,
            packageUnit: effectivePackageUnit,
            totalPieces: computedTotalPieces,
            piecesRemaining: computedTotalPieces,
            quantityInitial: qty,
            quantityRemaining: qty,
            unitCost,
            expiryDate: entry.expiryDate ? new Date(entry.expiryDate) : null,
            receivedDate: parsedReceivedDate,
            supplier: entry.supplier?.trim() || null,
          },
        });

        await db.stockTransaction.create({
          data: {
            itemId: resolvedItem!.id,
            lotId: lot.id,
            type: 'IN',
            quantity: qty,
            unitCost,
            totalCost,
            referenceNumber: round.roundCode,
            createdById: actor.id,
            createdAt: parsedReceivedDate,
            note:
              entry.note?.trim() ||
              `รับเข้าจากจัดซื้อ ${round.roundCode} (Lot: ${entry.lotNumber.trim()}${entry.brand ? `, ยี่ห้อ: ${entry.brand}` : ''}, ขนาดบรรจุ ${parsedPackSize} ${effectiveUsageUnit}/${effectivePackageUnit})`,
          },
        });

        // Generate StockLotBox entries matching /api/stock/in convention
        const currentYearThai = String(new Date().getFullYear() + 543);
        const maxBox = await db.stockLotBox.findFirst({
          where: { itemId: resolvedItem!.id, year: currentYearThai },
          orderBy: { boxNumberInYear: 'desc' },
        });
        let counter = maxBox ? maxBox.boxNumberInYear : 0;
        const cleanItemCode = (resolvedItem!.code || 'ITEM').replace(/[^a-zA-Z0-9-]/g, '');
        const boxesCount = Math.min(qty, 200);
        const boxesData = [];
        for (let i = 1; i <= boxesCount; i++) {
          counter++;
          boxesData.push({
            lotId: lot.id,
            itemId: resolvedItem!.id,
            boxCode: `${cleanItemCode}-${currentYearThai}-B${String(counter).padStart(3, '0')}`,
            boxNumberInLot: i,
            boxNumberInYear: counter,
            year: currentYearThai,
            status: 'IN_STOCK',
          });
        }
        if (boxesData.length > 0) {
          await db.stockLotBox.createMany({ data: boxesData });
        }

        // Update round item / sub-item stockedIn status & optional mapping
        if (entry.subIndex !== undefined && entry.subIndex !== null && Array.isArray(roundItem.subItems)) {
          const subs = [...(roundItem.subItems as unknown as ProcurementSubItem[])];
          if (subs[entry.subIndex]) {
            subs[entry.subIndex] = {
              ...subs[entry.subIndex],
              linkedItemId: entry.rememberMapping !== false ? resolvedItem!.id : subs[entry.subIndex].linkedItemId,
              stockedIn: true,
              stockLotId: lot.id,
            };
          }
          const allSubsStocked = subs.every((s) => s.isPurchased === false || s.stockedIn);
          await db.procurementRoundItem.update({
            where: { id: roundItem.id },
            data: {
              subItems: subs as unknown as Prisma.InputJsonValue,
              stockedIn: allSubsStocked,
              stockedInAt: allSubsStocked ? new Date() : roundItem.stockedInAt,
            },
          });

          // Remember mapping on TOR master catalog subItems too
          if (entry.rememberMapping !== false && roundItem.torMaterialId) {
            const tor = await db.procurementMaterialTor.findUnique({ where: { id: roundItem.torMaterialId } });
            if (tor && Array.isArray(tor.subItems)) {
              const torSubs = [...(tor.subItems as unknown as ProcurementSubItem[])];
              if (torSubs[entry.subIndex]) {
                torSubs[entry.subIndex] = { ...torSubs[entry.subIndex], linkedItemId: resolvedItem!.id };
                await db.procurementMaterialTor.update({
                  where: { id: tor.id },
                  data: { subItems: torSubs as unknown as Prisma.InputJsonValue },
                });
              }
            }
          }
        } else {
          await db.procurementRoundItem.update({
            where: { id: roundItem.id },
            data: {
              ...(entry.rememberMapping !== false ? { linkedItemId: resolvedItem!.id } : {}),
              stockedIn: true,
              stockLotId: lot.id,
              stockedInAt: new Date(),
            },
          });

          if (entry.rememberMapping !== false && roundItem.torMaterialId) {
            await db.procurementMaterialTor.update({
              where: { id: roundItem.torMaterialId },
              data: { linkedItemId: resolvedItem!.id },
            }).catch(() => {});
          }
        }

        return lot;
      });

      results.push({
        roundItemId: roundItem.id,
        subIndex: entry.subIndex ?? null,
        itemId: resolvedItem.id,
        lotId: createdLot.id,
        itemName: resolvedItem.name,
      });
    }

    invalidateCache('dashboard');
    invalidateCache('items');

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'STOCK_IN',
      entityType: 'PROCUREMENT_ROUND',
      entityId: roundId,
      entityTitle: `${round.roundCode} Batch Stock-In`,
      details: `นำเข้าพัสดุเข้าสต็อกจากรอบจัดซื้อ ${round.roundCode} จำนวน ${results.length} รายการ`,
    });

    return NextResponse.json({
      success: true,
      importedCount: results.length,
      results,
    });
  } catch (error) {
    console.error('POST /api/admin/procurement/rounds/[id]/stock-in error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการนำเข้าสต็อกคลังพัสดุ' }, { status: 500 });
  }
}
