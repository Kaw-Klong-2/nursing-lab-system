import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import { generateNextTorCode } from '@/lib/procurement-server';
import {
  computeRoundItemTotals,
  mergeParentAndSingleSubName,
  ProcurementRoundItemDTO,
  ProcurementSubItem,
} from '@/lib/procurement-types';
import { logActivity } from '@/lib/activity-log';

export const dynamic = 'force-dynamic';

function parseOptionalDate(val: unknown): Date | null | undefined {
  if (val === undefined) return undefined;
  if (val === null || val === '') return null;
  const d = new Date(String(val));
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const round = await prisma.procurementRound.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          include: {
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
        },
        createdBy: { select: { id: true, name: true } },
      },
    });

    if (!round) {
      return NextResponse.json({ error: 'ไม่พบรอบการจัดซื้อที่ระบุ' }, { status: 404 });
    }

    const mappedItems = round.items.map((it) => ({
      ...it,
      linkedItem: it.linkedItem
        ? {
            id: it.linkedItem.id,
            code: it.linkedItem.code,
            name: it.linkedItem.name,
            unit: it.linkedItem.unit,
            usageUnit: it.linkedItem.usageUnit,
            conversionRatio: it.linkedItem.conversionRatio,
            minStockAlert: it.linkedItem.minStockAlert,
            currentStock: it.linkedItem.stockLots.reduce(
              (s, l) => s + (l.quantityRemaining || 0),
              0
            ),
          }
        : null,
    }));

    return NextResponse.json({ ...round, items: mappedItems });
  } catch (error) {
    console.error('GET /api/admin/procurement/rounds/[id] error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดรายละเอียดรอบจัดซื้อได้' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.procurementRound.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรอบการจัดซื้อที่ต้องการแก้ไข' }, { status: 404 });
    }

    // Prepare items update if provided
    let computedActualTotal = existing.actualTotal;
    let computedEstimatedTotal = existing.estimatedTotal;

    const incomingItems: Array<ProcurementRoundItemDTO & { saveToTorCatalog?: boolean; categoryLabel?: string }> | undefined =
      Array.isArray(body.items) ? body.items : undefined;

    // Ensure any newly entered vendor names exist in ProcurementVendor table
    const vendorNameToId = new Map<string, string>();
    const existingVendors = await prisma.procurementVendor.findMany({
      select: { id: true, name: true },
    });
    for (const v of existingVendors) vendorNameToId.set(v.name.trim(), v.id);

    const candidateVendorNames = new Set<string>();
    if (Array.isArray(body.vendorInvoices)) {
      for (const vi of body.vendorInvoices) {
        if (vi?.vendorName && String(vi.vendorName).trim()) {
          candidateVendorNames.add(String(vi.vendorName).trim());
        }
      }
    }
    if (incomingItems) {
      for (const item of incomingItems) {
        if (item.vendorName && item.vendorName.trim()) {
          candidateVendorNames.add(item.vendorName.trim());
        }
        if (Array.isArray(item.subItems)) {
          for (const sub of item.subItems) {
            if (sub.vendorName && sub.vendorName.trim()) {
              candidateVendorNames.add(sub.vendorName.trim());
            }
          }
        }
      }
    }

    for (const vName of candidateVendorNames) {
      if (!vendorNameToId.has(vName)) {
        const createdVendor = await prisma.procurementVendor.upsert({
          where: { name: vName },
          update: { isActive: true },
          create: { name: vName, isActive: true },
        });
        vendorNameToId.set(vName, createdVendor.id);
      }
    }

    // Auto-save new items to TOR catalog when requested (or when item has no torMaterialId and saveToTorCatalog !== false)
    const normalizedItems: ProcurementRoundItemDTO[] = [];
    if (incomingItems) {
      computedActualTotal = 0;
      computedEstimatedTotal = 0;

      for (let i = 0; i < incomingItems.length; i++) {
        const raw = incomingItems[i];
        let torMaterialId = raw.torMaterialId || null;

        // Auto-save brand-new item into TOR database so future purchases can select it effortlessly
        if (!torMaterialId && raw.saveToTorCatalog !== false && raw.name?.trim() && raw.specification?.trim()) {
          const newCode = await generateNextTorCode();
          const newTor = await prisma.procurementMaterialTor.create({
            data: {
              code: newCode,
              name: raw.name.trim(),
              categoryLabel: raw.categoryLabel?.trim() || body.materialCategory || existing.materialCategory || 'วัสดุการแพทย์และเวชภัณฑ์',
              specification: raw.specification.trim(),
              defaultQty: Number(raw.requestedQty) > 0 ? Number(raw.requestedQty) : 1,
              defaultUnit: String(raw.requestedUnit || 'ชิ้น').trim(),
              subItems:
                Array.isArray(raw.subItems) && raw.subItems.length > 0
                  ? (raw.subItems as unknown as Prisma.InputJsonValue)
                  : Prisma.JsonNull,
              linkedItemId: raw.linkedItemId || null,
              lastReceiptName: raw.receiptName?.trim() || null,
              lastActualUnit: raw.actualUnit?.trim() || null,
              lastUnitPrice: Number(raw.unitPrice) > 0 ? Number(raw.unitPrice) : null,
              lastVendorId: raw.vendorName?.trim() ? vendorNameToId.get(raw.vendorName.trim()) || null : null,
              usageCount: 1,
              isActive: true,
            },
          });
          torMaterialId = newTor.id;
        }

        // Normalize subItems calculations — if only 1 sub-item is present, promote/flatten into standalone main item!
        let resolvedName = String(raw.name || '').trim();
        let resolvedSpec = String(raw.specification || '').trim();
        let resolvedLinkedItemId = raw.linkedItemId || null;
        let resolvedReqQty = Math.max(0, Number(raw.requestedQty) || 0);
        let resolvedReqUnit = String(raw.requestedUnit || 'ชิ้น').trim();
        let resolvedActQty =
          raw.actualQty !== undefined && raw.actualQty !== null
            ? Math.max(0, Number(raw.actualQty) || 0)
            : resolvedReqQty;
        let resolvedActUnit = raw.actualUnit ? String(raw.actualUnit).trim() : resolvedReqUnit;
        let resolvedUnitPrice = Number(raw.unitPrice) || 0;
        let resolvedReceiptName = raw.receiptName ? String(raw.receiptName).trim() : null;
        let resolvedVendorName = raw.vendorName ? String(raw.vendorName).trim() : null;

        let cleanSubItems: ProcurementSubItem[] | null = null;
        if (Array.isArray(raw.subItems) && raw.subItems.length === 1) {
          const single = raw.subItems[0];
          resolvedName = mergeParentAndSingleSubName(resolvedName, single.label || '');
          if (single.specDetail?.trim() && !resolvedSpec.includes(single.specDetail.trim())) {
            resolvedSpec = resolvedSpec ? `${single.specDetail.trim()}\n${resolvedSpec}` : single.specDetail.trim();
          }
          resolvedReqQty = Math.max(0, Number(single.requestedQty) || 0);
          resolvedReqUnit = String(single.requestedUnit || resolvedReqUnit || 'ชิ้น').trim();
          resolvedActQty =
            single.actualQty !== undefined && single.actualQty !== null
              ? Math.max(0, Number(single.actualQty) || 0)
              : resolvedReqQty;
          resolvedActUnit = String(single.actualUnit || resolvedReqUnit).trim();
          if (single.unitPrice && Number(single.unitPrice) > 0) resolvedUnitPrice = Number(single.unitPrice);
          if (single.receiptName?.trim()) resolvedReceiptName = single.receiptName.trim();
          if (single.vendorName?.trim()) resolvedVendorName = single.vendorName.trim();
          if (single.linkedItemId) resolvedLinkedItemId = single.linkedItemId;
          cleanSubItems = null;
        } else if (Array.isArray(raw.subItems) && raw.subItems.length > 1) {
          cleanSubItems = raw.subItems.map((sub, sIdx) => {
            const reqQty = Math.max(0, Number(sub.requestedQty) || 0);
            const actQty =
              sub.actualQty !== undefined && sub.actualQty !== null
                ? Math.max(0, Number(sub.actualQty) || 0)
                : reqQty;
            const uPrice = Number(sub.unitPrice) || 0;
            const lTotal = sub.isPurchased === false ? 0 : Math.round(actQty * uPrice * 100) / 100;
            return {
              ...sub,
              subNo: `${i + 1}.${sIdx + 1}`,
              requestedQty: reqQty,
              requestedUnit: sub.requestedUnit || resolvedReqUnit || 'ชิ้น',
              isPurchased: sub.isPurchased !== false,
              actualQty: actQty,
              actualUnit: sub.actualUnit || sub.requestedUnit || resolvedReqUnit || 'ชิ้น',
              unitPrice: uPrice,
              lineTotal: lTotal,
            };
          });
        }

        const tempItem: ProcurementRoundItemDTO = {
          id: raw.id,
          torMaterialId,
          linkedItemId: resolvedLinkedItemId,
          sortOrder: i + 1,
          name: resolvedName,
          specification: resolvedSpec,
          requestedQty: resolvedReqQty,
          requestedUnit: resolvedReqUnit,
          summaryNote: raw.summaryNote ? String(raw.summaryNote).trim() : null,
          subItems: cleanSubItems,
          isPurchased: raw.isPurchased !== false,
          receiptName: resolvedReceiptName,
          actualQty: resolvedActQty,
          actualUnit: resolvedActUnit,
          unitPrice: resolvedUnitPrice,
          lineTotal: 0,
          vendorName: resolvedVendorName,
          stockedIn: Boolean(raw.stockedIn),
          stockLotId: raw.stockLotId || null,
          stockedInAt: raw.stockedInAt || null,
        };

        const calc = computeRoundItemTotals(tempItem);
        tempItem.lineTotal = calc.total;
        computedActualTotal += calc.total;
        computedEstimatedTotal +=
          cleanSubItems && cleanSubItems.length > 0
            ? cleanSubItems.reduce((s, x) => s + (Number(x.requestedQty) || 0) * (Number(x.unitPrice) || 0), 0)
            : Math.round(resolvedReqQty * resolvedUnitPrice * 100) / 100;

        normalizedItems.push(tempItem);
      }

      computedActualTotal = Math.round(computedActualTotal * 100) / 100;
      computedEstimatedTotal = Math.round(computedEstimatedTotal * 100) / 100;
    }

    const loanAmountVal =
      body.loanAmount !== undefined && body.loanAmount !== null
        ? Number(body.loanAmount)
        : existing.loanAmount ?? (body.budgetLimit !== undefined ? Number(body.budgetLimit) : existing.budgetLimit);

    const cashReturnComputed =
      body.cashReturnAmount !== undefined && body.cashReturnAmount !== null && body.cashReturnAmount !== ''
        ? Number(body.cashReturnAmount)
        : Math.max(0, Math.round((loanAmountVal - computedActualTotal) * 100) / 100);

    // Update round and replace items atomically
    const updated = await prisma.$transaction(async (db) => {
      if (incomingItems) {
        await db.procurementRoundItem.deleteMany({ where: { roundId: id } });
        if (normalizedItems.length > 0) {
          await db.procurementRoundItem.createMany({
            data: normalizedItems.map((it) => ({
              roundId: id,
              torMaterialId: it.torMaterialId || null,
              linkedItemId: it.linkedItemId || null,
              sortOrder: it.sortOrder,
              name: it.name,
              specification: it.specification,
              requestedQty: it.requestedQty,
              requestedUnit: it.requestedUnit,
              summaryNote: it.summaryNote || null,
              subItems:
                it.subItems && it.subItems.length > 0
                  ? (it.subItems as unknown as Prisma.InputJsonValue)
                  : Prisma.JsonNull,
              isPurchased: it.isPurchased,
              receiptName: it.receiptName || null,
              actualQty: it.actualQty ?? it.requestedQty,
              actualUnit: it.actualUnit || it.requestedUnit,
              unitPrice: it.unitPrice,
              lineTotal: it.lineTotal,
              vendorName: it.vendorName || null,
              stockedIn: it.stockedIn,
              stockLotId: it.stockLotId || null,
              stockedInAt: it.stockedInAt ? new Date(it.stockedInAt) : null,
            })),
          });
        }
      }

      return db.procurementRound.update({
        where: { id },
        data: {
          ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
          ...(body.materialCategory !== undefined ? { materialCategory: String(body.materialCategory).trim() } : {}),
          ...(body.budgetSource !== undefined ? { budgetSource: String(body.budgetSource).trim() } : {}),
          ...(body.fiscalYear !== undefined ? { fiscalYear: String(body.fiscalYear).trim() } : {}),
          ...(body.academicTermText !== undefined ? { academicTermText: String(body.academicTermText).trim() } : {}),
          ...(body.reasonText !== undefined ? { reasonText: String(body.reasonText).trim() } : {}),
          ...(body.budgetLimit !== undefined ? { budgetLimit: Number(body.budgetLimit) || 50000 } : {}),
          estimatedTotal: computedEstimatedTotal,
          actualTotal: computedActualTotal,
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.currentStep !== undefined ? { currentStep: Math.min(3, Math.max(1, Number(body.currentStep) || 1)) } : {}),

          ...(body.step1DocNo !== undefined ? { step1DocNo: body.step1DocNo ? String(body.step1DocNo).trim() : null } : {}),
          ...(body.step1DocDate !== undefined ? { step1DocDate: parseOptionalDate(body.step1DocDate) } : {}),
          ...(body.step1Urgency !== undefined ? { step1Urgency: String(body.step1Urgency) } : {}),
          ...(body.approvalDocNo !== undefined ? { approvalDocNo: body.approvalDocNo ? String(body.approvalDocNo).trim() : null } : {}),
          ...(body.approvalDocDate !== undefined ? { approvalDocDate: parseOptionalDate(body.approvalDocDate) } : {}),

          ...(body.step2DocNo !== undefined ? { step2DocNo: body.step2DocNo ? String(body.step2DocNo).trim() : null } : {}),
          ...(body.step2DocDate !== undefined ? { step2DocDate: parseOptionalDate(body.step2DocDate) } : {}),
          ...(body.step2Urgency !== undefined ? { step2Urgency: String(body.step2Urgency) } : {}),
          ...(body.loanAmount !== undefined ? { loanAmount: Number(body.loanAmount) || 0 } : {}),
          ...(body.loanContractNo !== undefined ? { loanContractNo: body.loanContractNo ? String(body.loanContractNo).trim() : null } : {}),
          ...(body.loanContractDate !== undefined ? { loanContractDate: parseOptionalDate(body.loanContractDate) } : {}),
          ...(body.loanDueDate !== undefined ? { loanDueDate: parseOptionalDate(body.loanDueDate) } : {}),

          ...(body.step3DocNo !== undefined ? { step3DocNo: body.step3DocNo ? String(body.step3DocNo).trim() : null } : {}),
          ...(body.step3DocDate !== undefined ? { step3DocDate: parseOptionalDate(body.step3DocDate) } : {}),
          ...(body.step3Urgency !== undefined ? { step3Urgency: String(body.step3Urgency) } : {}),
          ...(body.purchaseDate !== undefined ? { purchaseDate: parseOptionalDate(body.purchaseDate) } : {}),
          ...(body.deliveryDate !== undefined ? { deliveryDate: parseOptionalDate(body.deliveryDate) } : {}),
          ...(body.vendorInvoices !== undefined
            ? {
                vendorInvoices: Array.isArray(body.vendorInvoices)
                  ? (body.vendorInvoices as Prisma.InputJsonValue)
                  : Prisma.JsonNull,
              }
            : {}),
          ...(body.cashReturnReceiptBook !== undefined
            ? { cashReturnReceiptBook: body.cashReturnReceiptBook ? String(body.cashReturnReceiptBook).trim() : null }
            : {}),
          ...(body.cashReturnReceiptNo !== undefined
            ? { cashReturnReceiptNo: body.cashReturnReceiptNo ? String(body.cashReturnReceiptNo).trim() : null }
            : {}),
          cashReturnAmount: cashReturnComputed,

          ...(body.borrowerProfileId !== undefined ? { borrowerProfileId: body.borrowerProfileId || null } : {}),
          ...(body.borrowerSnapshot !== undefined
            ? {
                borrowerSnapshot: body.borrowerSnapshot
                  ? (body.borrowerSnapshot as Prisma.InputJsonValue)
                  : Prisma.JsonNull,
              }
            : {}),
          ...(body.signersSnapshot !== undefined
            ? { signersSnapshot: body.signersSnapshot as Prisma.InputJsonValue }
            : {}),
          ...(body.useThaiDigitsStep12 !== undefined ? { useThaiDigitsStep12: Boolean(body.useThaiDigitsStep12) } : {}),
          ...(body.useThaiDigitsStep3 !== undefined ? { useThaiDigitsStep3: Boolean(body.useThaiDigitsStep3) } : {}),
        },
        include: {
          items: {
            orderBy: { sortOrder: 'asc' },
            include: {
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
          },
        },
      });
    });

    // When saving Step 3 results (syncPurchaseHistory = true), update TOR master catalog with latest price/vendor/receiptName
    if (body.syncPurchaseHistory && normalizedItems.length > 0) {
      const nowDate = body.purchaseDate ? parseOptionalDate(body.purchaseDate) || new Date() : new Date();
      for (const it of normalizedItems) {
        if (!it.torMaterialId || !it.isPurchased) continue;
        const vendorId = it.vendorName ? vendorNameToId.get(it.vendorName) || null : null;
        await prisma.procurementMaterialTor.update({
          where: { id: it.torMaterialId },
          data: {
            ...(it.receiptName ? { lastReceiptName: it.receiptName } : {}),
            ...(it.actualUnit ? { lastActualUnit: it.actualUnit } : {}),
            ...(it.unitPrice > 0 ? { lastUnitPrice: it.unitPrice } : {}),
            ...(vendorId ? { lastVendorId: vendorId } : {}),
            ...(it.linkedItemId ? { linkedItemId: it.linkedItemId } : {}),
            ...(it.subItems && it.subItems.length > 0
              ? { subItems: it.subItems as unknown as Prisma.InputJsonValue }
              : {}),
            lastPurchasedAt: nowDate,
            usageCount: { increment: 1 },
          },
        }).catch(() => {});
      }
    }

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'PROCUREMENT_ROUND_UPDATE',
      entityType: 'PROCUREMENT_ROUND',
      entityId: updated.id,
      entityTitle: `${updated.roundCode} ${updated.title}`,
      details: `อัปเดตรอบจัดซื้อ (ขั้นที่ ${updated.currentStep}, สถานะ ${updated.status}, ${updated.items.length} รายการ)`,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH /api/admin/procurement/rounds/[id] error:', error);
    return NextResponse.json({ error: 'ไม่สามารถบันทึกรอบจัดซื้อได้' }, { status: 500 });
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
    const existing = await prisma.procurementRound.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบรอบการจัดซื้อ' }, { status: 404 });
    }

    await prisma.procurementRound.delete({ where: { id } });

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'PROCUREMENT_ROUND_DELETE',
      entityType: 'PROCUREMENT_ROUND',
      entityId: id,
      entityTitle: `${existing.roundCode} ${existing.title}`,
      details: `ลบรอบจัดซื้อ ${existing.roundCode}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/procurement/rounds/[id] error:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบรอบการจัดซื้อได้' }, { status: 500 });
  }
}
