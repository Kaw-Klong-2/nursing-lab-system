import type { Prisma, PrismaClient } from '@prisma/client';

type DbClient = PrismaClient | Prisma.TransactionClient;

export const UNASSIGNED_SUBGROUP_KEY = '__GENERAL__';
export const UNASSIGNED_SUBGROUP_LABEL = 'ส่วนกลางรายวิชา (ไม่ระบุกลุ่มย่อย)';
export const UNASSIGNED_SECTION_LABEL = 'ไม่ระบุ Sec';

/**
 * ทำความสะอาดรายการชื่อหมู่เรียน (Sec) ของรายวิชา
 */
export function normalizeCourseSections(input: unknown): string[] {
  if (!Array.isArray(input)) {
    if (typeof input === 'string' && input.trim()) {
      return Array.from(
        new Set(
          input
            .split(/[,;\n]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
    }
    return [];
  }
  return Array.from(
    new Set(
      input
        .map((s) => (typeof s === 'string' ? s.trim() : ''))
        .filter(Boolean)
    )
  );
}

/**
 * ตรวจสอบความสอดคล้องของ courseSubGroupId และ sectionLabel กับ courseId
 * - หากไม่มี courseId จะคืนค่า null ทั้งคู่
 * - หากระบุ courseSubGroupId จะตรวจสอบว่าอยู่ใน courseId เดียวกันจริง
 */
export async function resolveCourseSubGroupTag(
  db: DbClient,
  params: {
    courseId?: string | null;
    courseSubGroupId?: string | null;
    sectionLabel?: string | null;
  }
): Promise<{
  courseSubGroupId: string | null;
  sectionLabel: string | null;
  subGroupName?: string | null;
  subGroupInstructor?: string | null;
}> {
  const courseId = params.courseId ? String(params.courseId).trim() : '';
  if (!courseId) {
    return {
      courseSubGroupId: null,
      sectionLabel: null,
      subGroupName: null,
      subGroupInstructor: null,
    };
  }

  let validSubGroupId: string | null = null;
  let subGroupName: string | null = null;
  let subGroupInstructor: string | null = null;

  const rawSubGroupId = params.courseSubGroupId ? String(params.courseSubGroupId).trim() : '';
  if (rawSubGroupId && rawSubGroupId !== UNASSIGNED_SUBGROUP_KEY) {
    const found = await db.courseSubGroup.findFirst({
      where: { id: rawSubGroupId, courseId },
      select: { id: true, name: true, instructorName: true },
    });
    if (found) {
      validSubGroupId = found.id;
      subGroupName = found.name;
      subGroupInstructor = found.instructorName || null;
    }
  }

  const rawSection = params.sectionLabel ? String(params.sectionLabel).trim() : '';
  const validSection = rawSection && rawSection !== UNASSIGNED_SUBGROUP_KEY ? rawSection : null;

  return {
    courseSubGroupId: validSubGroupId,
    sectionLabel: validSection,
    subGroupName,
    subGroupInstructor,
  };
}

/**
 * แปลง StockTransaction note + quantity เป็นข้อมูลปริมาณการใช้งาน (รองรับแพ็คเต็มและเบิกย่อย)
 */
export function parseStockTxQuantity(tx: {
  quantity: number;
  note?: string | null;
  item: { unit: string; usageUnit?: string | null; conversionRatio?: number | null };
}): {
  wholePacks: number;
  subPieces: number;
  subUnitLabel: string;
} {
  const noteStr = tx.note || '';
  const fallbackSub = tx.item.usageUnit || tx.item.unit;
  const looseMatch = noteStr.match(/(?:จ่ายจากเศษแพ็คเปิด|→\s*จ่าย|ดึงจากเศษซองเปิด)\s+(\d+)\s+([^\s(|)]+)/);
  const optAMatch = noteStr.match(/เบิกย่อย\s+(\d+)\s+([^\s)|]+)/);

  if (looseMatch) {
    return {
      wholePacks: 0,
      subPieces: Number(looseMatch[1]) || 0,
      subUnitLabel: looseMatch[2] || fallbackSub,
    };
  }
  if (optAMatch) {
    return {
      wholePacks: 0,
      subPieces: Number(optAMatch[1]) || 0,
      subUnitLabel: optAMatch[2] || fallbackSub,
    };
  }
  return {
    wholePacks: Math.abs(tx.quantity),
    subPieces: 0,
    subUnitLabel: fallbackSub,
  };
}

export function formatAggregatedItemUsage(acc: {
  mainUnit: string;
  usageUnit: string;
  ratio: number;
  wholePacks: number;
  subPieces: number;
  subUnitLabel: string;
}): { totalQuantity: number; unit: string } {
  if (acc.subPieces > 0 && acc.wholePacks === 0) {
    return { totalQuantity: acc.subPieces, unit: acc.subUnitLabel };
  }
  if (acc.subPieces > 0 && acc.wholePacks > 0 && acc.ratio > 1) {
    return {
      totalQuantity: acc.wholePacks * acc.ratio + acc.subPieces,
      unit: acc.subUnitLabel,
    };
  }
  return { totalQuantity: acc.wholePacks, unit: acc.mainUnit };
}
