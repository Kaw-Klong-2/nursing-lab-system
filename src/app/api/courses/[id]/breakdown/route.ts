import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { formatUserName } from '@/lib/user-utils';
import {
  UNASSIGNED_SUBGROUP_KEY,
  UNASSIGNED_SUBGROUP_LABEL,
  UNASSIGNED_SECTION_LABEL,
  parseStockTxQuantity,
  formatAggregatedItemUsage,
} from '@/lib/course-subgroup-utils';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        subGroups: {
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        },
        stockTransactions: {
          where: { type: 'OUT_REQUISITION' },
          include: {
            item: {
              select: {
                id: true,
                code: true,
                name: true,
                unit: true,
                usageUnit: true,
                conversionRatio: true,
              },
            },
            createdBy: { select: { id: true, prefix: true, name: true } },
            courseSubGroup: { select: { id: true, name: true, groupType: true, instructorName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        requisitionRequests: {
          include: {
            user: { select: { id: true, prefix: true, name: true, studentId: true } },
            courseSubGroup: { select: { id: true, name: true, groupType: true } },
            items: {
              include: {
                item: {
                  select: { id: true, code: true, name: true, unit: true, usageUnit: true, conversionRatio: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        borrowRequests: {
          include: {
            user: { select: { id: true, prefix: true, name: true, studentId: true } },
            courseSubGroup: { select: { id: true, name: true, groupType: true } },
            items: {
              include: {
                item: { select: { id: true, code: true, name: true, unit: true } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        practiceBookings: {
          include: {
            user: { select: { id: true, prefix: true, name: true, studentId: true } },
            courseSubGroup: { select: { id: true, name: true, groupType: true } },
            practiceKit: { select: { id: true, name: true, code: true } },
            slot: { select: { date: true, startTime: true, endTime: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลรายวิชา' }, { status: 404 });
    }

    // Build lookup map of subGroups
    const subGroupMap = new Map(course.subGroups.map((sg) => [sg.id, sg]));
    const reqByRefNumber = new Map(course.requisitionRequests.map((r) => [r.requestNumber, r]));

    // Helper: resolve subgroup metadata for any record
    const getGroupMeta = (sgId?: string | null) => {
      if (sgId && subGroupMap.has(sgId)) {
        const sg = subGroupMap.get(sgId)!;
        return {
          key: sg.id,
          subGroupId: sg.id,
          name: sg.name,
          code: sg.code,
          groupType: sg.groupType,
          instructorName: sg.instructorName,
          isActive: sg.isActive,
        };
      }
      return {
        key: UNASSIGNED_SUBGROUP_KEY,
        subGroupId: null,
        name: UNASSIGNED_SUBGROUP_LABEL,
        code: null,
        groupType: 'GENERAL',
        instructorName: null,
        isActive: true,
      };
    };

    // Accumulators for SubGroups
    type ItemAcc = {
      itemId: string;
      code: string;
      name: string;
      mainUnit: string;
      usageUnit: string;
      ratio: number;
      wholePacks: number;
      subPieces: number;
      subUnitLabel: string;
      totalCost: number;
    };

    type EquipAcc = {
      itemId: string;
      code: string;
      name: string;
      unit: string;
      totalQuantity: number;
      borrowCount: number;
    };

    type SubGroupAcc = {
      key: string;
      subGroupId: string | null;
      name: string;
      code: string | null;
      groupType: string;
      instructorName: string | null;
      isActive: boolean;
      totalCost: number;
      requisitionCount: number;
      borrowCount: number;
      posCount: number;
      practiceCount: number;
      itemsMap: Map<string, ItemAcc>;
      equipMap: Map<string, EquipAcc>;
      sectionsBreakdown: Map<string, { sectionLabel: string; cost: number; count: number }>;
    };

    const subGroupAccMap = new Map<string, SubGroupAcc>();

    const ensureSubGroupAcc = (sgId?: string | null): SubGroupAcc => {
      const meta = getGroupMeta(sgId);
      if (!subGroupAccMap.has(meta.key)) {
        subGroupAccMap.set(meta.key, {
          ...meta,
          totalCost: 0,
          requisitionCount: 0,
          borrowCount: 0,
          posCount: 0,
          practiceCount: 0,
          itemsMap: new Map(),
          equipMap: new Map(),
          sectionsBreakdown: new Map(),
        });
      }
      return subGroupAccMap.get(meta.key)!;
    };

    // Pre-populate all configured subGroups (even if 0 usage)
    for (const sg of course.subGroups) {
      ensureSubGroupAcc(sg.id);
    }

    // Section-level accumulator
    const sectionAccMap = new Map<
      string,
      {
        sectionLabel: string;
        totalCost: number;
        requisitionCount: number;
        borrowCount: number;
        posCount: number;
        practiceCount: number;
      }
    >();

    const ensureSectionAcc = (sec?: string | null) => {
      const label = sec && sec.trim() ? sec.trim() : UNASSIGNED_SECTION_LABEL;
      if (!sectionAccMap.has(label)) {
        sectionAccMap.set(label, {
          sectionLabel: label,
          totalCost: 0,
          requisitionCount: 0,
          borrowCount: 0,
          posCount: 0,
          practiceCount: 0,
        });
      }
      return sectionAccMap.get(label)!;
    };

    for (const sec of course.sections || []) {
      ensureSectionAcc(sec);
    }

    // Item-to-SubGroup matrix accumulator (both Consumables & Equipment)
    type ItemMatrixCell = {
      subGroupId: string | null;
      subGroupName: string;
      sectionLabel: string;
      wholePacks: number;
      subPieces: number;
      subUnitLabel: string;
      mainUnit: string;
      usageUnit: string;
      ratio: number;
      equipmentQty: number;
      cost: number;
      docRefs: Set<string>;
    };

    type ItemMatrixEntry = {
      itemId: string;
      code: string;
      name: string;
      itemType: 'CONSUMABLE' | 'EQUIPMENT';
      mainUnit: string;
      usageUnit: string;
      ratio: number;
      wholePacks: number;
      subPieces: number;
      subUnitLabel: string;
      equipmentQty: number;
      totalCost: number;
      cells: Map<string, ItemMatrixCell>;
    };

    const itemMatrixMap = new Map<string, ItemMatrixEntry>();

    // 1. Aggregate StockTransactions (actual dispensed consumable cost — REQ + POS)
    const posGroups = new Map<
      string,
      {
        id: string;
        referenceNumber: string;
        date: Date;
        requesterName: string;
        courseSubGroupId: string | null;
        sectionLabel: string | null;
        totalCost: number;
        itemSummaries: string[];
        txIds: string[];
      }
    >();

    let totalExpense = 0;

    for (const tx of course.stockTransactions) {
      // Fallback: if tx has null subGroup/section, check linked RequisitionRequest
      const linkedReq = tx.referenceNumber ? reqByRefNumber.get(tx.referenceNumber) : undefined;
      const effectiveSgId = tx.courseSubGroupId ?? linkedReq?.courseSubGroupId ?? null;
      const effectiveSection = tx.sectionLabel ?? linkedReq?.sectionLabel ?? null;

      const cost = Math.abs(tx.totalCost || 0);
      totalExpense += cost;

      const sgAcc = ensureSubGroupAcc(effectiveSgId);
      sgAcc.totalCost += cost;

      const secLabel = effectiveSection && effectiveSection.trim() ? effectiveSection.trim() : UNASSIGNED_SECTION_LABEL;
      const secAcc = ensureSectionAcc(effectiveSection);
      secAcc.totalCost += cost;

      const sgSec = sgAcc.sectionsBreakdown.get(secLabel) || { sectionLabel: secLabel, cost: 0, count: 0 };
      sgSec.cost += cost;
      sgAcc.sectionsBreakdown.set(secLabel, sgSec);

      const parsed = parseStockTxQuantity(tx);
      const ratio = Number(tx.item.conversionRatio) > 1 ? Number(tx.item.conversionRatio) : 1;

      // SubGroup item usage
      const existingItemAcc = sgAcc.itemsMap.get(tx.itemId) || {
        itemId: tx.itemId,
        code: tx.item.code,
        name: tx.item.name,
        mainUnit: tx.item.unit,
        usageUnit: tx.item.usageUnit || tx.item.unit,
        ratio,
        wholePacks: 0,
        subPieces: 0,
        subUnitLabel: parsed.subUnitLabel,
        totalCost: 0,
      };
      existingItemAcc.wholePacks += parsed.wholePacks;
      existingItemAcc.subPieces += parsed.subPieces;
      if (parsed.subPieces > 0) existingItemAcc.subUnitLabel = parsed.subUnitLabel;
      existingItemAcc.totalCost += cost;
      sgAcc.itemsMap.set(tx.itemId, existingItemAcc);

      // Item matrix (Consumable)
      const matrixKey = `CONSUMABLE:${tx.itemId}`;
      const mEntry = itemMatrixMap.get(matrixKey) || {
        itemId: tx.itemId,
        code: tx.item.code,
        name: tx.item.name,
        itemType: 'CONSUMABLE' as const,
        mainUnit: tx.item.unit,
        usageUnit: tx.item.usageUnit || tx.item.unit,
        ratio,
        wholePacks: 0,
        subPieces: 0,
        subUnitLabel: parsed.subUnitLabel,
        equipmentQty: 0,
        totalCost: 0,
        cells: new Map(),
      };
      mEntry.wholePacks += parsed.wholePacks;
      mEntry.subPieces += parsed.subPieces;
      if (parsed.subPieces > 0) mEntry.subUnitLabel = parsed.subUnitLabel;
      mEntry.totalCost += cost;

      const cellKey = `${sgAcc.key}::${secLabel}`;
      const cell = mEntry.cells.get(cellKey) || {
        subGroupId: sgAcc.subGroupId,
        subGroupName: sgAcc.name,
        sectionLabel: secLabel,
        wholePacks: 0,
        subPieces: 0,
        subUnitLabel: parsed.subUnitLabel,
        mainUnit: tx.item.unit,
        usageUnit: tx.item.usageUnit || tx.item.unit,
        ratio,
        equipmentQty: 0,
        cost: 0,
        docRefs: new Set<string>(),
      };
      cell.wholePacks += parsed.wholePacks;
      cell.subPieces += parsed.subPieces;
      if (parsed.subPieces > 0) cell.subUnitLabel = parsed.subUnitLabel;
      cell.cost += cost;
      if (tx.referenceNumber) cell.docRefs.add(tx.referenceNumber);
      mEntry.cells.set(cellKey, cell);
      itemMatrixMap.set(matrixKey, mEntry);

      // Identify POS transactions (not linked to any RequisitionRequest)
      if (!linkedReq) {
        const posRef = tx.referenceNumber || `POS-${tx.id.slice(0, 8)}`;
        const existingPos = posGroups.get(posRef);
        const qtyLabel =
          parsed.subPieces > 0
            ? `${parsed.subPieces} ${parsed.subUnitLabel}`
            : `${parsed.wholePacks} ${tx.item.unit}`;
        if (existingPos) {
          existingPos.totalCost += cost;
          existingPos.itemSummaries.push(`${tx.item.name} (${qtyLabel})`);
          existingPos.txIds.push(tx.id);
        } else {
          posGroups.set(posRef, {
            id: tx.id,
            referenceNumber: posRef,
            date: tx.createdAt,
            requesterName: tx.createdBy ? formatUserName(tx.createdBy) : 'เจ้าหน้าที่หน้าเคาน์เตอร์',
            courseSubGroupId: effectiveSgId,
            sectionLabel: effectiveSection,
            totalCost: cost,
            itemSummaries: [`${tx.item.name} (${qtyLabel})`],
            txIds: [tx.id],
          });
        }
      }
    }

    // Count POS records per subgroup & section
    for (const pos of posGroups.values()) {
      const sgAcc = ensureSubGroupAcc(pos.courseSubGroupId);
      sgAcc.posCount += 1;
      const secLabel = pos.sectionLabel?.trim() || UNASSIGNED_SECTION_LABEL;
      const sgSec = sgAcc.sectionsBreakdown.get(secLabel) || { sectionLabel: secLabel, cost: 0, count: 0 };
      sgSec.count += 1;
      sgAcc.sectionsBreakdown.set(secLabel, sgSec);

      const secAcc = ensureSectionAcc(pos.sectionLabel);
      secAcc.posCount += 1;
    }

    // 2. Count RequisitionRequests
    const activeReqs = course.requisitionRequests.filter(
      (r) => !['CANCELLED', 'REJECTED'].includes(r.status)
    );
    for (const req of activeReqs) {
      const sgAcc = ensureSubGroupAcc(req.courseSubGroupId);
      sgAcc.requisitionCount += 1;
      const secLabel = req.sectionLabel?.trim() || UNASSIGNED_SECTION_LABEL;
      const sgSec = sgAcc.sectionsBreakdown.get(secLabel) || { sectionLabel: secLabel, cost: 0, count: 0 };
      sgSec.count += 1;
      sgAcc.sectionsBreakdown.set(secLabel, sgSec);

      const secAcc = ensureSectionAcc(req.sectionLabel);
      secAcc.requisitionCount += 1;
    }

    // 3. Aggregate BorrowRequests (Equipment usage by subgroup & section)
    const activeBorrows = course.borrowRequests.filter(
      (b) => !['CANCELLED', 'REJECTED'].includes(b.status)
    );
    for (const brw of activeBorrows) {
      const sgAcc = ensureSubGroupAcc(brw.courseSubGroupId);
      sgAcc.borrowCount += 1;
      const secLabel = brw.sectionLabel?.trim() || UNASSIGNED_SECTION_LABEL;
      const sgSec = sgAcc.sectionsBreakdown.get(secLabel) || { sectionLabel: secLabel, cost: 0, count: 0 };
      sgSec.count += 1;
      sgAcc.sectionsBreakdown.set(secLabel, sgSec);

      const secAcc = ensureSectionAcc(brw.sectionLabel);
      secAcc.borrowCount += 1;

      for (const bIt of brw.items) {
        if (bIt.returnCondition === 'DISALLOWED' || (bIt.quantity || 0) <= 0) continue;
        const qty = bIt.quantity || 1;
        const eqAcc = sgAcc.equipMap.get(bIt.itemId) || {
          itemId: bIt.itemId,
          code: bIt.item.code,
          name: bIt.item.name,
          unit: bIt.item.unit,
          totalQuantity: 0,
          borrowCount: 0,
        };
        eqAcc.totalQuantity += qty;
        eqAcc.borrowCount += 1;
        sgAcc.equipMap.set(bIt.itemId, eqAcc);

        // Item matrix (Equipment)
        const matrixKey = `EQUIPMENT:${bIt.itemId}`;
        const mEntry = itemMatrixMap.get(matrixKey) || {
          itemId: bIt.itemId,
          code: bIt.item.code,
          name: bIt.item.name,
          itemType: 'EQUIPMENT' as const,
          mainUnit: bIt.item.unit,
          usageUnit: bIt.item.unit,
          ratio: 1,
          wholePacks: 0,
          subPieces: 0,
          subUnitLabel: bIt.item.unit,
          equipmentQty: 0,
          totalCost: 0,
          cells: new Map(),
        };
        mEntry.equipmentQty += qty;

        const cellKey = `${sgAcc.key}::${secLabel}`;
        const cell = mEntry.cells.get(cellKey) || {
          subGroupId: sgAcc.subGroupId,
          subGroupName: sgAcc.name,
          sectionLabel: secLabel,
          wholePacks: 0,
          subPieces: 0,
          subUnitLabel: bIt.item.unit,
          mainUnit: bIt.item.unit,
          usageUnit: bIt.item.unit,
          ratio: 1,
          equipmentQty: 0,
          cost: 0,
          docRefs: new Set<string>(),
        };
        cell.equipmentQty += qty;
        cell.docRefs.add(brw.requestNumber);
        mEntry.cells.set(cellKey, cell);
        itemMatrixMap.set(matrixKey, mEntry);
      }
    }

    // 4. Count PracticeBookings
    const activePractices = course.practiceBookings.filter(
      (p) => !['CANCELLED', 'REJECTED'].includes(p.status)
    );
    for (const pb of activePractices) {
      const sgAcc = ensureSubGroupAcc(pb.courseSubGroupId);
      sgAcc.practiceCount += 1;
      const secLabel = pb.sectionLabel?.trim() || UNASSIGNED_SECTION_LABEL;
      const sgSec = sgAcc.sectionsBreakdown.get(secLabel) || { sectionLabel: secLabel, cost: 0, count: 0 };
      sgSec.count += 1;
      sgAcc.sectionsBreakdown.set(secLabel, sgSec);

      const secAcc = ensureSectionAcc(pb.sectionLabel);
      secAcc.practiceCount += 1;
    }

    // Format final arrays
    const bySubGroup = Array.from(subGroupAccMap.values())
      .map((sg) => ({
        key: sg.key,
        subGroupId: sg.subGroupId,
        name: sg.name,
        code: sg.code,
        groupType: sg.groupType,
        instructorName: sg.instructorName,
        isActive: sg.isActive,
        totalCost: Math.round(sg.totalCost * 100) / 100,
        percentOfBudget:
          course.allocatedBudget > 0
            ? Math.round((sg.totalCost / course.allocatedBudget) * 1000) / 10
            : 0,
        percentOfSpent:
          totalExpense > 0
            ? Math.round((sg.totalCost / totalExpense) * 1000) / 10
            : 0,
        requisitionCount: sg.requisitionCount,
        borrowCount: sg.borrowCount,
        posCount: sg.posCount,
        practiceCount: sg.practiceCount,
        totalDocs: sg.requisitionCount + sg.borrowCount + sg.posCount + sg.practiceCount,
        itemsUsed: Array.from(sg.itemsMap.values())
          .map((acc) => {
            const formatted = formatAggregatedItemUsage(acc);
            return {
              itemId: acc.itemId,
              code: acc.code,
              name: acc.name,
              unit: formatted.unit,
              totalQuantity: formatted.totalQuantity,
              totalCost: Math.round(acc.totalCost * 100) / 100,
            };
          })
          .sort((a, b) => b.totalCost - a.totalCost),
        equipmentUsed: Array.from(sg.equipMap.values()).sort(
          (a, b) => b.totalQuantity - a.totalQuantity
        ),
        sectionsBreakdown: Array.from(sg.sectionsBreakdown.values()).sort((a, b) => b.cost - a.cost),
      }))
      .sort((a, b) => {
        if (a.key === UNASSIGNED_SUBGROUP_KEY) return 1;
        if (b.key === UNASSIGNED_SUBGROUP_KEY) return -1;
        return b.totalCost - a.totalCost || b.totalDocs - a.totalDocs;
      });

    const bySection = Array.from(sectionAccMap.values())
      .map((sec) => ({
        ...sec,
        totalCost: Math.round(sec.totalCost * 100) / 100,
        percentOfSpent:
          totalExpense > 0 ? Math.round((sec.totalCost / totalExpense) * 1000) / 10 : 0,
        totalDocs: sec.requisitionCount + sec.borrowCount + sec.posCount + sec.practiceCount,
      }))
      .sort((a, b) => {
        if (a.sectionLabel === UNASSIGNED_SECTION_LABEL) return 1;
        if (b.sectionLabel === UNASSIGNED_SECTION_LABEL) return -1;
        return b.totalCost - a.totalCost || b.totalDocs - a.totalDocs;
      });

    const byItem = Array.from(itemMatrixMap.values())
      .map((m) => {
        const totalFormatted =
          m.itemType === 'EQUIPMENT'
            ? { totalQuantity: m.equipmentQty, unit: m.mainUnit }
            : formatAggregatedItemUsage(m);
        return {
          itemId: m.itemId,
          code: m.code,
          name: m.name,
          itemType: m.itemType,
          unit: totalFormatted.unit,
          totalQuantity: totalFormatted.totalQuantity,
          totalCost: Math.round(m.totalCost * 100) / 100,
          breakdown: Array.from(m.cells.values())
            .map((c) => {
              const cellFormatted =
                m.itemType === 'EQUIPMENT'
                  ? { totalQuantity: c.equipmentQty, unit: c.mainUnit }
                  : formatAggregatedItemUsage(c);
              return {
                subGroupId: c.subGroupId,
                subGroupName: c.subGroupName,
                sectionLabel: c.sectionLabel,
                quantity: cellFormatted.totalQuantity,
                unit: cellFormatted.unit,
                cost: Math.round(c.cost * 100) / 100,
                docCount: c.docRefs.size,
              };
            })
            .sort((a, b) => b.cost - a.cost || b.quantity - a.quantity),
        };
      })
      .sort((a, b) => b.totalCost - a.totalCost || b.totalQuantity - a.totalQuantity);

    // Unified source records list for Admin/Officer inspection & reclassification
    const records: Array<{
      id: string;
      recordType: 'REQUISITION' | 'BORROW' | 'POS_TX' | 'PRACTICE';
      referenceNumber: string;
      date: string;
      requesterName: string;
      purpose: string;
      status: string;
      totalCost: number;
      itemSummary: string;
      courseSubGroupId: string | null;
      courseSubGroupName: string;
      sectionLabel: string | null;
    }> = [];

    for (const req of course.requisitionRequests) {
      records.push({
        id: req.id,
        recordType: 'REQUISITION',
        referenceNumber: req.requestNumber,
        date: req.createdAt.toISOString(),
        requesterName: req.user ? formatUserName(req.user) : '-',
        purpose: req.purpose,
        status: req.status,
        totalCost: Math.round((req.totalCost || 0) * 100) / 100,
        itemSummary: req.items
          .slice(0, 3)
          .map((it) => `${it.item.name} (${it.quantityDispensed || it.quantityRequested} ${it.requestedUnit || it.item.unit})`)
          .join(', ') + (req.items.length > 3 ? ` +${req.items.length - 3} รายการ` : ''),
        courseSubGroupId: req.courseSubGroupId,
        courseSubGroupName: req.courseSubGroup?.name || UNASSIGNED_SUBGROUP_LABEL,
        sectionLabel: req.sectionLabel,
      });
    }

    for (const brw of course.borrowRequests) {
      records.push({
        id: brw.id,
        recordType: 'BORROW',
        referenceNumber: brw.requestNumber,
        date: brw.createdAt.toISOString(),
        requesterName: brw.user ? formatUserName(brw.user) : '-',
        purpose: brw.purpose,
        status: brw.status,
        totalCost: 0,
        itemSummary: brw.items
          .slice(0, 3)
          .map((it) => `${it.item.name} (${it.quantity} ${it.item.unit})`)
          .join(', ') + (brw.items.length > 3 ? ` +${brw.items.length - 3} รายการ` : ''),
        courseSubGroupId: brw.courseSubGroupId,
        courseSubGroupName: brw.courseSubGroup?.name || UNASSIGNED_SUBGROUP_LABEL,
        sectionLabel: brw.sectionLabel,
      });
    }

    for (const pos of posGroups.values()) {
      const sg = pos.courseSubGroupId ? subGroupMap.get(pos.courseSubGroupId) : null;
      records.push({
        id: pos.id,
        recordType: 'POS_TX',
        referenceNumber: pos.referenceNumber,
        date: pos.date.toISOString(),
        requesterName: pos.requesterName,
        purpose: 'ตัดจ่ายหน้าเคาน์เตอร์ (POS)',
        status: 'DISPENSED',
        totalCost: Math.round(pos.totalCost * 100) / 100,
        itemSummary:
          pos.itemSummaries.slice(0, 3).join(', ') +
          (pos.itemSummaries.length > 3 ? ` +${pos.itemSummaries.length - 3} รายการ` : ''),
        courseSubGroupId: pos.courseSubGroupId,
        courseSubGroupName: sg?.name || UNASSIGNED_SUBGROUP_LABEL,
        sectionLabel: pos.sectionLabel,
      });
    }

    for (const pb of course.practiceBookings) {
      records.push({
        id: pb.id,
        recordType: 'PRACTICE',
        referenceNumber: pb.bookingNumber,
        date: pb.createdAt.toISOString(),
        requesterName: pb.user ? formatUserName(pb.user) : '-',
        purpose: pb.skillTopic,
        status: pb.status,
        totalCost: 0,
        itemSummary: pb.practiceKit ? `ชุดฝึก: ${pb.practiceKit.name}` : pb.skillTopic,
        courseSubGroupId: pb.courseSubGroupId,
        courseSubGroupName: pb.courseSubGroup?.name || UNASSIGNED_SUBGROUP_LABEL,
        sectionLabel: pb.sectionLabel,
      });
    }

    records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json({
      course: {
        id: course.id,
        code: course.code,
        name: course.name,
        semester: course.semester,
        academicYear: course.academicYear,
        instructorName: course.instructorName,
        allocatedBudget: course.allocatedBudget,
        studentCount: course.studentCount,
        totalExpense: Math.round(totalExpense * 100) / 100,
        remainingBudget: Math.round((course.allocatedBudget - totalExpense) * 100) / 100,
        percentUsed:
          course.allocatedBudget > 0
            ? Math.round((totalExpense / course.allocatedBudget) * 1000) / 10
            : 0,
        sections: course.sections || [],
        subGroups: course.subGroups,
      },
      bySubGroup,
      bySection,
      byItem,
      records,
    });
  } catch (error) {
    console.error('Failed to get course breakdown:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการดึงข้อมูลเจาะลึกต้นทุนรายวิชา' },
      { status: 500 }
    );
  }
}
