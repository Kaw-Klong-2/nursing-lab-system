import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { invalidateCache } from '@/lib/cache';
import { getSessionFromRequest } from '@/lib/session';
import { formatTeacherName } from '@/lib/user-utils';
import { normalizeCourseSections } from '@/lib/course-subgroup-utils';

async function requireStaff(req: Request) {
  const session = await getSessionFromRequest(req);
  if (!session?.uid) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.uid },
    select: { id: true, role: true },
  });
  if (!user || !['ADMIN', 'OFFICER'].includes(user.role)) return null;
  return user;
}

// GET: List subGroups and sections for a course
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const course = await prisma.course.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        name: true,
        sections: true,
        subGroups: {
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          include: {
            _count: {
              select: {
                requisitionRequests: true,
                borrowRequests: true,
                stockTransactions: true,
                practiceBookings: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลรายวิชา' }, { status: 404 });
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error('Failed to fetch course subgroups:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลกลุ่มย่อย' }, { status: 500 });
  }
}

// POST: Create a new CourseSubGroup under a course (ADMIN / OFFICER only)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireStaff(req);
    if (!actor) {
      return NextResponse.json(
        { error: 'เฉพาะแอดมินหรือเจ้าหน้าที่เท่านั้นที่สามารถจัดการกลุ่มย่อย/หัวข้อแล็บได้' },
        { status: 403 }
      );
    }

    const { id: courseId } = await params;
    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อหัวข้อแล็บ / กลุ่มย่อย' }, { status: 400 });
    }

    const existing = await prisma.courseSubGroup.findFirst({
      where: { courseId, name },
    });
    if (existing) {
      return NextResponse.json(
        { error: `มีกลุ่มย่อยชื่อ "${name}" อยู่ในรายวิชานี้แล้ว` },
        { status: 400 }
      );
    }

    const count = await prisma.courseSubGroup.count({ where: { courseId } });

    const created = await prisma.courseSubGroup.create({
      data: {
        courseId,
        name,
        code: body.code ? String(body.code).trim() : null,
        groupType: ['LAB_TOPIC', 'SECTION', 'CUSTOM'].includes(body.groupType)
          ? body.groupType
          : 'LAB_TOPIC',
        instructorName: body.instructorName
          ? formatTeacherName(String(body.instructorName).trim())
          : null,
        description: body.description ? String(body.description).trim() : null,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : count,
        isActive: body.isActive !== false,
      },
    });

    invalidateCache('courses_');
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Failed to create course subgroup:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างกลุ่มย่อย' }, { status: 500 });
  }
}

// PUT: Update a CourseSubGroup or update course sections (ADMIN / OFFICER only)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireStaff(req);
    if (!actor) {
      return NextResponse.json(
        { error: 'เฉพาะแอดมินหรือเจ้าหน้าที่เท่านั้นที่สามารถแก้ไขกลุ่มย่อย/Sec ได้' },
        { status: 403 }
      );
    }

    const { id: courseId } = await params;
    const body = await req.json();

    // Case 1: Update course sections list
    if (body.sections !== undefined && !body.subGroupId) {
      const cleanedSections = normalizeCourseSections(body.sections);
      const updatedCourse = await prisma.course.update({
        where: { id: courseId },
        data: { sections: cleanedSections },
        select: { id: true, sections: true },
      });
      invalidateCache('courses_');
      return NextResponse.json({ success: true, sections: updatedCourse.sections });
    }

    // Case 2: Update a specific CourseSubGroup
    const subGroupId = String(body.subGroupId || '').trim();
    if (!subGroupId) {
      return NextResponse.json({ error: 'กรุณาระบุรหัสกลุ่มย่อยที่ต้องการแก้ไข' }, { status: 400 });
    }

    const target = await prisma.courseSubGroup.findFirst({
      where: { id: subGroupId, courseId },
    });
    if (!target) {
      return NextResponse.json({ error: 'ไม่พบกลุ่มย่อยในรายวิชานี้' }, { status: 404 });
    }

    const nextName = body.name !== undefined ? String(body.name).trim() : target.name;
    if (!nextName) {
      return NextResponse.json({ error: 'ชื่อกลุ่มย่อยห้ามเว้นว่าง' }, { status: 400 });
    }

    if (nextName !== target.name) {
      const dup = await prisma.courseSubGroup.findFirst({
        where: { courseId, name: nextName, NOT: { id: subGroupId } },
      });
      if (dup) {
        return NextResponse.json(
          { error: `มีกลุ่มย่อยชื่อ "${nextName}" อยู่ในรายวิชานี้แล้ว` },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.courseSubGroup.update({
      where: { id: subGroupId },
      data: {
        name: nextName,
        code: body.code !== undefined ? (body.code ? String(body.code).trim() : null) : target.code,
        groupType: ['LAB_TOPIC', 'SECTION', 'CUSTOM'].includes(body.groupType)
          ? body.groupType
          : target.groupType,
        instructorName:
          body.instructorName !== undefined
            ? body.instructorName
              ? formatTeacherName(String(body.instructorName).trim())
              : null
            : target.instructorName,
        description:
          body.description !== undefined
            ? body.description
              ? String(body.description).trim()
              : null
            : target.description,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : target.sortOrder,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : target.isActive,
      },
    });

    invalidateCache('courses_');
    return NextResponse.json({ success: true, subGroup: updated });
  } catch (error) {
    console.error('Failed to update course subgroup:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการแก้ไขกลุ่มย่อย' }, { status: 500 });
  }
}

// DELETE: Delete or soft-deactivate a CourseSubGroup (ADMIN / OFFICER only)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireStaff(req);
    if (!actor) {
      return NextResponse.json(
        { error: 'เฉพาะแอดมินหรือเจ้าหน้าที่เท่านั้นที่สามารถลบกลุ่มย่อยได้' },
        { status: 403 }
      );
    }

    const { id: courseId } = await params;
    const { searchParams } = new URL(req.url);
    const subGroupId = searchParams.get('subGroupId');
    if (!subGroupId) {
      return NextResponse.json({ error: 'กรุณาระบุ subGroupId' }, { status: 400 });
    }

    const target = await prisma.courseSubGroup.findFirst({
      where: { id: subGroupId, courseId },
      include: {
        _count: {
          select: {
            requisitionRequests: true,
            borrowRequests: true,
            stockTransactions: true,
            practiceBookings: true,
          },
        },
      },
    });

    if (!target) {
      return NextResponse.json({ error: 'ไม่พบกลุ่มย่อยในรายวิชานี้' }, { status: 404 });
    }

    const totalUsed =
      target._count.requisitionRequests +
      target._count.borrowRequests +
      target._count.stockTransactions +
      target._count.practiceBookings;

    if (totalUsed > 0) {
      await prisma.courseSubGroup.update({
        where: { id: subGroupId },
        data: { isActive: false },
      });
      invalidateCache('courses_');
      return NextResponse.json({
        success: true,
        softDeleted: true,
        message: `กลุ่มย่อย "${target.name}" มีประวัติการใช้งาน ${totalUsed} รายการ ระบบจึงปิดการใช้งาน (ซ่อนจาก Dropdown) เพื่อรักษาประวัติต้นทุนเดิม`,
      });
    }

    await prisma.courseSubGroup.delete({ where: { id: subGroupId } });
    invalidateCache('courses_');
    return NextResponse.json({
      success: true,
      message: `ลบกลุ่มย่อย "${target.name}" เรียบร้อยแล้ว`,
    });
  } catch (error) {
    console.error('Failed to delete course subgroup:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการลบกลุ่มย่อย' }, { status: 500 });
  }
}
