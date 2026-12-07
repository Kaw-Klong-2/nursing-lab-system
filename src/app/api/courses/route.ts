import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCached, setCached, invalidateCache } from '@/lib/cache';
import { formatTeacherName } from '@/lib/user-utils';
import { getSessionFromRequest } from '@/lib/session';
import { isStudentUser } from '@/lib/course-enrollment';
import { normalizeCourseSections } from '@/lib/course-subgroup-utils';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const compact = searchParams.get('compact') === 'true';
    const status = searchParams.get('status'); // 'ACTIVE', 'INACTIVE', or 'all'
    const includeInactive = searchParams.get('includeInactive') === 'true' || status === 'all';

    // ตรวจสอบผู้ใช้งานจากเซสชัน: หากเป็นนิสิต ให้กรองเฉพาะรายวิชาที่ลงทะเบียนเรียน (Strict)
    let studentUserId: string | null = null;
    const session = await getSessionFromRequest(req);
    if (session?.uid) {
      const actor = await prisma.user.findUnique({
        where: { id: session.uid },
        select: {
          id: true,
          role: true,
          email: true,
          prefix: true,
          name: true,
          department: true,
        },
      });
      if (actor && isStudentUser(actor)) {
        studentUserId = actor.id;
      }
    }

    const whereCondition: any = {};
    if (!includeInactive && status !== 'all') {
      whereCondition.status = status || 'ACTIVE';
    } else if (status && status !== 'all') {
      whereCondition.status = status;
    }

    if (studentUserId) {
      whereCondition.enrollments = {
        some: { userId: studentUserId },
      };
    }

    const cacheKey = `courses_${compact ? 'compact' : 'detailed'}_${status || (includeInactive ? 'all' : 'ACTIVE')}${studentUserId ? `_u:${studentUserId}` : ''}`;
    const cached = getCached<any[]>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    if (compact) {
      // Fast path: Only fetch fields needed for dropdowns and selectors
      const courses = await prisma.course.findMany({
        where: whereCondition,
        select: {
          id: true,
          code: true,
          name: true,
          targetYear: true,
          semester: true,
          academicYear: true,
          instructorName: true,
          allocatedBudget: true,
          studentCount: true,
          sections: true,
          status: true,
          subGroups: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              code: true,
              groupType: true,
              instructorName: true,
              sortOrder: true,
            },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          },
          _count: {
            select: { enrollments: true },
          },
        },
        orderBy: { code: 'asc' },
      });
      const compactResult = courses.map(({ _count, ...rest }) => ({
        ...rest,
        enrolledCount: _count.enrollments,
      }));
      setCached(cacheKey, compactResult, studentUserId ? 20 : 60); // shorter TTL for per-student cache
      return NextResponse.json(compactResult);
    }

    // Detailed analytics path
    const courses = await prisma.course.findMany({
      where: whereCondition,
      include: {
        subGroups: {
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        },
        _count: {
          select: { enrollments: true },
        },
        requisitionRequests: {
          include: {
            user: { select: { id: true, name: true, prefix: true } },
            courseSubGroup: { select: { id: true, name: true, groupType: true } },
            items: {
              include: { item: { select: { id: true, code: true, name: true, unit: true, usageUnit: true, conversionRatio: true } } },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        stockTransactions: {
          where: { type: 'OUT_REQUISITION' },
          select: {
            itemId: true,
            quantity: true,
            totalCost: true,
            note: true,
            courseSubGroupId: true,
            sectionLabel: true,
            item: { select: { code: true, name: true, unit: true, usageUnit: true, conversionRatio: true } },
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    const detailedCourses = courses.map((course) => {
      // Aggregate items used (supporting both whole-pack and sub-unit dispenses)
      const itemUsageAccumulator: Record<
        string,
        {
          code: string;
          name: string;
          mainUnit: string;
          usageUnit: string;
          ratio: number;
          wholePacks: number;
          subPieces: number;
          subUnitLabel: string;
          totalCost: number;
        }
      > = {};

      course.stockTransactions.forEach((tx) => {
        const key = tx.itemId;
        const cost = Math.abs(tx.totalCost);
        const ratio = Number(tx.item.conversionRatio) > 1 ? Number(tx.item.conversionRatio) : 1;

        if (!itemUsageAccumulator[key]) {
          itemUsageAccumulator[key] = {
            code: tx.item.code,
            name: tx.item.name,
            mainUnit: tx.item.unit,
            usageUnit: tx.item.usageUnit || tx.item.unit,
            ratio,
            wholePacks: 0,
            subPieces: 0,
            subUnitLabel: tx.item.usageUnit || tx.item.unit,
            totalCost: 0,
          };
        }

        const noteStr = tx.note || '';
        const looseMatch = noteStr.match(/(?:จ่ายจากเศษแพ็คเปิด|→\s*จ่าย|ดึงจากเศษซองเปิด)\s+(\d+)\s+([^\s(|)]+)/);
        const optAMatch = noteStr.match(/เบิกย่อย\s+(\d+)\s+([^\s)|]+)/);

        if (looseMatch) {
          itemUsageAccumulator[key].subPieces += Number(looseMatch[1]) || 0;
          itemUsageAccumulator[key].subUnitLabel = looseMatch[2] || itemUsageAccumulator[key].usageUnit;
        } else if (optAMatch) {
          itemUsageAccumulator[key].subPieces += Number(optAMatch[1]) || 0;
          itemUsageAccumulator[key].subUnitLabel = optAMatch[2] || itemUsageAccumulator[key].usageUnit;
        } else {
          itemUsageAccumulator[key].wholePacks += Math.abs(tx.quantity);
        }

        itemUsageAccumulator[key].totalCost += cost;
      });

      const itemsUsed = Object.values(itemUsageAccumulator)
        .map((acc) => {
          if (acc.subPieces > 0 && acc.wholePacks === 0) {
            return {
              code: acc.code,
              name: acc.name,
              unit: acc.subUnitLabel,
              totalQuantity: acc.subPieces,
              totalCost: acc.totalCost,
            };
          }
          if (acc.subPieces > 0 && acc.wholePacks > 0 && acc.ratio > 1) {
            return {
              code: acc.code,
              name: acc.name,
              unit: acc.subUnitLabel,
              totalQuantity: acc.wholePacks * acc.ratio + acc.subPieces,
              totalCost: acc.totalCost,
            };
          }
          return {
            code: acc.code,
            name: acc.name,
            unit: acc.mainUnit,
            totalQuantity: acc.wholePacks,
            totalCost: acc.totalCost,
          };
        })
        .sort((a, b) => b.totalCost - a.totalCost);
      const totalExpense = itemsUsed.reduce((sum, it) => sum + it.totalCost, 0);
      const remainingBudget = course.allocatedBudget - totalExpense;

      return {
        id: course.id,
        code: course.code,
        name: course.name,
        targetYear: course.targetYear,
        semester: course.semester,
        academicYear: course.academicYear,
        instructorName: course.instructorName,
        description: course.description,
        allocatedBudget: course.allocatedBudget,
        studentCount: course.studentCount || 0,
        enrolledCount: course._count?.enrollments || 0,
        costPerStudent:
          (course.studentCount || 0) > 0
            ? Math.round((totalExpense / course.studentCount) * 100) / 100
            : 0,
        budgetPerStudent:
          (course.studentCount || 0) > 0
            ? Math.round((course.allocatedBudget / course.studentCount) * 100) / 100
            : 0,
        status: course.status || 'ACTIVE',
        sections: course.sections || [],
        subGroups: course.subGroups || [],
        totalExpense,
        remainingBudget,
        percentUsed:
          course.allocatedBudget > 0
            ? Math.round((totalExpense / course.allocatedBudget) * 1000) / 10
            : 0,
        itemsUsed,
        recentRequisitions: course.requisitionRequests,
      };
    });

    setCached(cacheKey, detailedCourses, 30); // 30s cache
    return NextResponse.json(detailedCourses);
  } catch (error) {
    console.error('Failed to get courses analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cleanedSections = normalizeCourseSections(body.sections);
    const rawSubGroups = Array.isArray(body.subGroups) ? body.subGroups : [];
    const seenNames = new Set<string>();
    const validSubGroups = rawSubGroups
      .map((sg: any, idx: number) => ({
        name: String(sg?.name || '').trim(),
        code: sg?.code ? String(sg.code).trim() : null,
        groupType: ['LAB_TOPIC', 'SECTION', 'CUSTOM'].includes(sg?.groupType)
          ? sg.groupType
          : 'LAB_TOPIC',
        instructorName: sg?.instructorName ? formatTeacherName(String(sg.instructorName).trim()) : null,
        description: sg?.description ? String(sg.description).trim() : null,
        sortOrder: idx,
        isActive: sg?.isActive !== false,
      }))
      .filter((sg: any) => {
        if (!sg.name || seenNames.has(sg.name)) return false;
        seenNames.add(sg.name);
        return true;
      });

    const course = await prisma.course.create({
      data: {
        code: body.code,
        name: body.name,
        targetYear:
          body.targetYear !== undefined && body.targetYear !== null && body.targetYear !== ''
            ? Number(body.targetYear)
            : null,
        semester: body.semester || '1',
        academicYear: body.academicYear || '2569',
        instructorName: body.instructorName ? formatTeacherName(body.instructorName) : '',
        description: body.description,
        allocatedBudget: Number(body.allocatedBudget) || 0,
        studentCount: Number(body.studentCount) >= 0 ? Math.round(Number(body.studentCount)) : 0,
        sections: cleanedSections,
        status: body.status || 'ACTIVE',
        ...(validSubGroups.length > 0
          ? {
              subGroups: {
                create: validSubGroups,
              },
            }
          : {}),
      },
      include: {
        subGroups: {
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        },
      },
    });

    invalidateCache('courses_');
    invalidateCache('dashboard:');
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error('Failed to create course:', error);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}
