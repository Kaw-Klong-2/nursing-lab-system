import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  UNASSIGNED_SUBGROUP_KEY,
  UNASSIGNED_SUBGROUP_LABEL,
  UNASSIGNED_SECTION_LABEL,
} from '@/lib/course-subgroup-utils';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // 1. Fetch Consumable Items with Active Lots
    const consumableItems = await prisma.item.findMany({
      where: { type: 'CONSUMABLE' },
      include: {
        category: true,
        stockLots: {
          orderBy: { expiryDate: 'asc' },
        },
      },
      orderBy: { code: 'asc' },
    });

    const now = new Date();
    const ninetyDaysFromNow = new Date();
    ninetyDaysFromNow.setDate(now.getDate() + 90);

    let totalConsumableStock = 0;
    let totalConsumableValuation = 0;
    let lowStockConsumableCount = 0;
    let expiringSoonLotsCount = 0;

    const consumableRows = consumableItems.map((item) => {
      const ratio = Number(item.conversionRatio) > 0 ? Number(item.conversionRatio) : 1;
      const remainingQty = item.stockLots.reduce((sum, lot) => sum + lot.quantityRemaining, 0);
      const totalPieces = item.stockLots.reduce((sum, lot) => {
        const pSize = Number(lot.packSize) > 0 ? Number(lot.packSize) : ratio;
        return sum + (lot.quantityRemaining * pSize) + (lot.openPackRemainder || 0);
      }, 0);
      const totalCost = item.stockLots.reduce((sum, lot) => {
        const pSize = Number(lot.packSize) > 0 ? Number(lot.packSize) : ratio;
        const openVal = pSize > 1 && (lot.openPackRemainder || 0) > 0
          ? ((lot.openPackRemainder || 0) / pSize) * lot.unitCost
          : 0;
        return sum + lot.quantityRemaining * lot.unitCost + openVal;
      }, 0);
      const isAlertInSubUnit = ratio > 1 && item.minStockAlert >= ratio;
      const isLowStock = isAlertInSubUnit
        ? totalPieces <= item.minStockAlert
        : remainingQty <= item.minStockAlert;
      if (isLowStock) lowStockConsumableCount++;

      totalConsumableStock += remainingQty;
      totalConsumableValuation += totalCost;

      const activeLots = item.stockLots
        .filter((l) => l.quantityRemaining > 0 || (l.openPackRemainder || 0) > 0)
        .map((l) => {
          const isExpiringSoon = l.expiryDate && new Date(l.expiryDate) <= ninetyDaysFromNow;
          const isExpired = l.expiryDate && new Date(l.expiryDate) < now;
          if (isExpiringSoon && !isExpired) expiringSoonLotsCount++;
          return {
            ...l,
            isExpiringSoon,
            isExpired,
          };
        });

      return {
        id: item.id,
        code: item.code,
        name: item.name,
        category: item.category?.name || 'ทั่วไป',
        unit: item.unit,
        usageUnit: item.usageUnit,
        conversionRatio: ratio,
        minAlertUnit: isAlertInSubUnit ? (item.usageUnit || item.unit) : item.unit,
        location: item.location || 'ห้องปฏิบัติการพยาบาล',
        minStockAlert: item.minStockAlert,
        currentStock: remainingQty,
        totalPieces,
        totalValuation: totalCost,
        isLowStock,
        lots: activeLots,
      };
    });

    // 2. Fetch Equipment Items with Individual Assets
    const equipmentItems = await prisma.item.findMany({
      where: { type: 'EQUIPMENT' },
      include: {
        category: true,
        assets: {
          include: {
            maintenanceLogs: {
              orderBy: { sentDate: 'desc' },
            },
          },
          orderBy: { sequenceNumber: 'asc' },
        },
      },
      orderBy: { code: 'asc' },
    });

    let totalEquipmentCount = 0;
    let totalEquipmentValuation = 0;
    let availableCount = 0;
    let borrowedCount = 0;
    let maintenanceCount = 0;
    let retiredCount = 0;

    const equipmentAssetRows: any[] = [];

    equipmentItems.forEach((item) => {
      item.assets.forEach((asset) => {
        totalEquipmentCount++;
        totalEquipmentValuation += Number(asset.cost) || 0;

        if (asset.status === 'AVAILABLE') availableCount++;
        else if (asset.status === 'BORROWED') borrowedCount++;
        else if (asset.status === 'MAINTENANCE') maintenanceCount++;
        else if (asset.status === 'RETIRED') retiredCount++;

        equipmentAssetRows.push({
          id: asset.id,
          itemId: item.id,
          itemName: item.name,
          itemCode: item.code,
          category: item.category?.name || 'ทั่วไป',
          unit: item.unit,
          assetCode: asset.assetCode,
          govAssetCode: asset.govAssetCode,
          sequenceNumber: asset.sequenceNumber,
          serialNumber: asset.serialNumber,
          location: asset.location || item.location || 'ห้องปฏิบัติการพยาบาล',
          receivedDate: asset.receivedDate,
          cost: asset.cost,
          status: asset.status,
          condition: asset.condition,
          note: asset.note,
          maintenanceCount: asset.maintenanceLogs.length,
          lastMaintenanceDate: asset.maintenanceLogs[0]?.sentDate || null,
        });
      });
    });

    // 3. Cost-per-Skill & Cost-per-Student Analytics
    const [courses, practiceKits] = await Promise.all([
      prisma.course.findMany({
        include: {
          subGroups: {
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          },
          stockTransactions: {
            where: { type: 'OUT_REQUISITION' },
            select: {
              itemId: true,
              quantity: true,
              totalCost: true,
              referenceNumber: true,
              courseSubGroupId: true,
              sectionLabel: true,
            },
          },
          practiceBookings: {
            where: { status: { in: ['CONFIRMED', 'CHECKED_OUT', 'COMPLETED'] } },
            include: {
              user: true,
              practiceKit: true,
            },
          },
          requisitionRequests: {
            where: { status: 'DISPENSED' },
            include: {
              items: {
                include: { item: { include: { stockLots: true } } },
              },
            },
          },
        },
        orderBy: { code: 'asc' },
      }),
      prisma.practiceKit.findMany({
        include: {
          items: {
            include: {
              item: {
                include: {
                  stockLots: true,
                },
              },
            },
          },
          practiceBookings: {
            where: { status: { in: ['CONFIRMED', 'CHECKED_OUT', 'COMPLETED'] } },
          },
        },
        orderBy: { name: 'asc' },
      }),
    ]);

    // Calculate Practice Kit Unit Costs
    const kitAnalytics = practiceKits.map((kit) => {
      let unitCost = 0;
      const itemBreakdown = kit.items.map((pki) => {
        const lots = pki.item.stockLots || [];
        const avgLotCost = lots.length > 0
          ? lots.reduce((acc, l) => acc + l.unitCost, 0) / lots.length
          : 0;
        const ratio = pki.item.type === 'CONSUMABLE' && Number(pki.item.conversionRatio) > 1
          ? Number(pki.item.conversionRatio)
          : 1;
        const effectiveUnitCost = ratio > 1 ? avgLotCost / ratio : avgLotCost;
        const subtotal = pki.quantity * effectiveUnitCost;
        unitCost += subtotal;
        return {
          itemId: pki.item.id,
          itemName: pki.item.name,
          itemCode: pki.item.code,
          quantity: pki.quantity,
          unit: ratio > 1 ? (pki.item.usageUnit || pki.item.unit) : pki.item.unit,
          avgUnitCost: effectiveUnitCost,
          subtotal,
        };
      });

      const usageCount = kit.practiceBookings.length;
      const totalCostDispensed = unitCost * usageCount;

      return {
        id: kit.id,
        code: kit.code,
        name: kit.name,
        category: kit.category,
        targetCourse: kit.targetCourse,
        unitCost,
        usageCount,
        totalCostDispensed,
        items: itemBreakdown,
      };
    });

    const kitCostMap = new Map(kitAnalytics.map((k) => [k.id, k.unitCost]));

    // Calculate Course Costs
    let totalFacultyAllocatedBudget = 0;
    let totalFacultyConsumableSpent = 0;

    const courseAnalytics = courses.map((course) => {
      totalFacultyAllocatedBudget += course.allocatedBudget || 0;

      // Actual recorded requisition cost from stock transactions, fallback to requisition items
      const txExpense = course.stockTransactions.reduce(
        (sum, tx) => sum + Math.abs(tx.totalCost),
        0
      );
      let requisitionCost = txExpense;
      if (requisitionCost === 0 && course.requisitionRequests.length > 0) {
        course.requisitionRequests.forEach((req) => {
          req.items.forEach((reqItem) => {
            requisitionCost +=
              Number(reqItem.totalCost) ||
              (reqItem.quantityDispensed || reqItem.quantityRequested) * (reqItem.unitCost || 0);
          });
        });
      }

      // Practice kits cost
      let practiceKitsCost = 0;
      const uniqueStudentIds = new Set<string>();
      course.practiceBookings.forEach((b) => {
        if (b.userId) uniqueStudentIds.add(b.userId);
        if (b.practiceKitId && kitCostMap.has(b.practiceKitId)) {
          practiceKitsCost += kitCostMap.get(b.practiceKitId)!;
        }
      });

      const totalCost = requisitionCost + practiceKitsCost;
      totalFacultyConsumableSpent += totalCost;

      // Effective student count: priority to course.studentCount entered in system, fallback to unique student bookings
      const studentCount =
        course.studentCount && course.studentCount > 0
          ? course.studentCount
          : uniqueStudentIds.size;

      const costPerStudent =
        studentCount > 0 ? Number((totalCost / studentCount).toFixed(2)) : 0;
      const budgetUtilization =
        course.allocatedBudget > 0
          ? (totalCost / course.allocatedBudget) * 100
          : 0;

      // Build SubGroup + Section breakdown for detailed reporting mode
      const subGroupMap = new Map(course.subGroups.map((sg) => [sg.id, sg]));
      const reqByRef = new Map(course.requisitionRequests.map((r) => [r.requestNumber, r]));
      const breakdownMap = new Map<
        string,
        {
          subGroupId: string | null;
          subGroupName: string;
          sectionLabel: string;
          requisitionCost: number;
          practiceKitsCost: number;
          totalCost: number;
          docCount: number;
        }
      >();

      const addToBreakdown = (
        sgId: string | null | undefined,
        sec: string | null | undefined,
        reqCostDelta: number,
        kitCostDelta: number,
        docDelta: number
      ) => {
        const sg = sgId && subGroupMap.has(sgId) ? subGroupMap.get(sgId)! : null;
        const resolvedSgId = sg ? sg.id : null;
        const resolvedSgName = sg ? sg.name : UNASSIGNED_SUBGROUP_LABEL;
        const resolvedSec = sec && sec.trim() ? sec.trim() : UNASSIGNED_SECTION_LABEL;
        const key = `${resolvedSgId || UNASSIGNED_SUBGROUP_KEY}::${resolvedSec}`;
        const cur = breakdownMap.get(key) || {
          subGroupId: resolvedSgId,
          subGroupName: resolvedSgName,
          sectionLabel: resolvedSec,
          requisitionCost: 0,
          practiceKitsCost: 0,
          totalCost: 0,
          docCount: 0,
        };
        cur.requisitionCost += reqCostDelta;
        cur.practiceKitsCost += kitCostDelta;
        cur.totalCost += reqCostDelta + kitCostDelta;
        cur.docCount += docDelta;
        breakdownMap.set(key, cur);
      };

      if (txExpense > 0) {
        const seenRefs = new Set<string>();
        course.stockTransactions.forEach((tx) => {
          const linkedReq = tx.referenceNumber ? reqByRef.get(tx.referenceNumber) : undefined;
          const sgId = tx.courseSubGroupId ?? linkedReq?.courseSubGroupId ?? null;
          const sec = tx.sectionLabel ?? linkedReq?.sectionLabel ?? null;
          const refKey = `${sgId || UNASSIGNED_SUBGROUP_KEY}::${sec || ''}::${tx.referenceNumber || tx.itemId}`;
          const isNewDoc = !seenRefs.has(refKey);
          if (isNewDoc) seenRefs.add(refKey);
          addToBreakdown(sgId, sec, Math.abs(tx.totalCost), 0, isNewDoc ? 1 : 0);
        });
      } else if (course.requisitionRequests.length > 0) {
        course.requisitionRequests.forEach((req) => {
          let rCost = 0;
          req.items.forEach((reqItem) => {
            rCost +=
              Number(reqItem.totalCost) ||
              (reqItem.quantityDispensed || reqItem.quantityRequested) * (reqItem.unitCost || 0);
          });
          addToBreakdown(req.courseSubGroupId, req.sectionLabel, rCost, 0, 1);
        });
      }

      course.practiceBookings.forEach((b) => {
        const kCost = b.practiceKitId && kitCostMap.has(b.practiceKitId) ? kitCostMap.get(b.practiceKitId)! : 0;
        addToBreakdown(b.courseSubGroupId, b.sectionLabel, 0, kCost, 1);
      });

      const subGroupBreakdown = Array.from(breakdownMap.values())
        .map((row) => ({
          ...row,
          requisitionCost: Math.round(row.requisitionCost * 100) / 100,
          practiceKitsCost: Math.round(row.practiceKitsCost * 100) / 100,
          totalCost: Math.round(row.totalCost * 100) / 100,
          percentOfSpent:
            totalCost > 0 ? Math.round((row.totalCost / totalCost) * 1000) / 10 : 0,
        }))
        .sort((a, b) => {
          if (!a.subGroupId && b.subGroupId) return 1;
          if (a.subGroupId && !b.subGroupId) return -1;
          return b.totalCost - a.totalCost || b.docCount - a.docCount;
        });

      return {
        id: course.id,
        code: course.code,
        name: course.name,
        semester: course.semester,
        academicYear: course.academicYear,
        instructorName: course.instructorName,
        allocatedBudget: course.allocatedBudget,
        requisitionCost,
        practiceKitsCost,
        totalCost,
        totalBookings: course.practiceBookings.length,
        studentCount,
        studentTrainedCount: uniqueStudentIds.size,
        costPerStudent,
        budgetUtilization,
        sections: course.sections || [],
        subGroupsCount: course.subGroups.filter((sg) => sg.isActive !== false).length,
        subGroupBreakdown,
      };
    });

    return NextResponse.json({
      success: true,
      generatedAt: new Date().toISOString(),
      consumables: {
        totalItems: consumableItems.length,
        totalStock: totalConsumableStock,
        totalValuation: totalConsumableValuation,
        lowStockCount: lowStockConsumableCount,
        expiringSoonCount: expiringSoonLotsCount,
        rows: consumableRows,
      },
      equipment: {
        totalItems: equipmentItems.length,
        totalAssets: totalEquipmentCount,
        totalValuation: totalEquipmentValuation,
        availableCount,
        borrowedCount,
        maintenanceCount,
        retiredCount,
        rows: equipmentAssetRows,
      },
      costAnalytics: {
        totalAllocatedBudget: totalFacultyAllocatedBudget,
        totalConsumableSpent: totalFacultyConsumableSpent,
        courses: courseAnalytics,
        kits: kitAnalytics,
      },
    });
  } catch (error: any) {
    console.error('Reports API error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการสร้างข้อมูลรายงาน' },
      { status: 500 }
    );
  }
}
