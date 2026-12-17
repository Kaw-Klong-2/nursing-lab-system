import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import { ensureProcurementSeeded } from '@/lib/procurement-server';
import { DEFAULT_BORROWER_PROFILE, DEFAULT_SIGNERS_CONFIG } from '@/lib/procurement-types';
import { formatUserName } from '@/lib/user-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();
    const [borrowers, signerRow, staffUsers] = await Promise.all([
      prisma.procurementSignerProfile.findMany({
        where: { roleType: 'BORROWER' },
        orderBy: [{ isDefault: 'desc' }, { fullName: 'asc' }],
      }),
      prisma.procurementSignerProfile.findFirst({
        where: { roleType: 'SIGNER_CONFIG' },
      }),
      prisma.user.findMany({
        where: {
          status: 'ACTIVE',
          role: { notIn: ['USER', 'VIEWER'] },
        },
        select: {
          id: true,
          prefix: true,
          name: true,
          role: true,
          department: true,
          executiveRole: true,
          phone: true,
          email: true,
        },
        orderBy: { name: 'asc' },
      }),
    ]);

    const personnel = staffUsers.map((u) => {
      const formatted = formatUserName(u) || `${u.prefix || ''}${u.name}`.trim();
      return {
        userId: u.id,
        fullName: formatted,
        role: u.role,
        department: u.department,
        executiveRole: u.executiveRole,
        phone: u.phone,
        email: u.email,
      };
    });

    return NextResponse.json({
      borrowers,
      personnel,
      signersConfigId: signerRow?.id || null,
      signersConfig: {
        ...DEFAULT_SIGNERS_CONFIG,
        ...((signerRow?.configJson as Record<string, unknown>) || {}),
      },
    });
  } catch (error) {
    console.error('GET /api/admin/procurement/profiles error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดข้อมูลผู้ยืมเงินและผู้ลงนามได้' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();
    const body = await req.json();

    if (body.roleType === 'SIGNER_CONFIG') {
      const existing = await prisma.procurementSignerProfile.findFirst({
        where: { roleType: 'SIGNER_CONFIG' },
      });
      const merged = {
        ...DEFAULT_SIGNERS_CONFIG,
        ...(body.configJson || {}),
      };
      if (existing) {
        const updated = await prisma.procurementSignerProfile.update({
          where: { id: existing.id },
          data: {
            configJson: merged as unknown as Prisma.InputJsonValue,
          },
        });
        return NextResponse.json({ signersConfigId: updated.id, signersConfig: merged });
      }
      const created = await prisma.procurementSignerProfile.create({
        data: {
          roleType: 'SIGNER_CONFIG',
          fullName: 'ตั้งค่าผู้ลงนามส่วนกลาง',
          isDefault: true,
          configJson: merged as unknown as Prisma.InputJsonValue,
        },
      });
      return NextResponse.json({ signersConfigId: created.id, signersConfig: merged });
    }

    const fullName = String(body.fullName || '').trim();
    if (!fullName) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อ-นามสกุลผู้รับผิดชอบจัดซื้อ/ผู้ยืมเงิน' }, { status: 400 });
    }

    const isDefault = Boolean(body.isDefault);
    if (isDefault) {
      await prisma.procurementSignerProfile.updateMany({
        where: { roleType: 'BORROWER' },
        data: { isDefault: false },
      });
    }

    const created = await prisma.procurementSignerProfile.create({
      data: {
        roleType: 'BORROWER',
        fullName,
        positionInCenter: body.positionInCenter ? String(body.positionInCenter).trim() : null,
        officialPosition: body.officialPosition ? String(body.officialPosition).trim() : null,
        affiliation: body.affiliation ? String(body.affiliation).trim() : 'คณะพยาบาลศาสตร์',
        province: body.province ? String(body.province).trim() : 'กรุงเทพมหานคร',
        phone: body.phone ? String(body.phone).trim() : null,
        email: body.email ? String(body.email).trim() : null,
        addressNo: body.addressNo ? String(body.addressNo).trim() : null,
        subdistrict: body.subdistrict ? String(body.subdistrict).trim() : null,
        district: body.district ? String(body.district).trim() : null,
        addressProvince: body.addressProvince ? String(body.addressProvince).trim() : null,
        isDefault,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/procurement/profiles error:', error);
    return NextResponse.json({ error: 'ไม่สามารถบันทึกข้อมูลผู้ยืมเงิน/ผู้ลงนามได้' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const id = String(body.id || '');
    if (!id) {
      return NextResponse.json({ error: 'ไม่พบรหัสโปรไฟล์ที่ต้องการแก้ไข' }, { status: 400 });
    }

    if (body.isDefault) {
      await prisma.procurementSignerProfile.updateMany({
        where: { roleType: 'BORROWER', id: { not: id } },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.procurementSignerProfile.update({
      where: { id },
      data: {
        ...(body.fullName !== undefined ? { fullName: String(body.fullName).trim() } : {}),
        ...(body.positionInCenter !== undefined ? { positionInCenter: body.positionInCenter ? String(body.positionInCenter).trim() : null } : {}),
        ...(body.officialPosition !== undefined ? { officialPosition: body.officialPosition ? String(body.officialPosition).trim() : null } : {}),
        ...(body.affiliation !== undefined ? { affiliation: body.affiliation ? String(body.affiliation).trim() : null } : {}),
        ...(body.province !== undefined ? { province: body.province ? String(body.province).trim() : null } : {}),
        ...(body.phone !== undefined ? { phone: body.phone ? String(body.phone).trim() : null } : {}),
        ...(body.email !== undefined ? { email: body.email ? String(body.email).trim() : null } : {}),
        ...(body.addressNo !== undefined ? { addressNo: body.addressNo ? String(body.addressNo).trim() : null } : {}),
        ...(body.subdistrict !== undefined ? { subdistrict: body.subdistrict ? String(body.subdistrict).trim() : null } : {}),
        ...(body.district !== undefined ? { district: body.district ? String(body.district).trim() : null } : {}),
        ...(body.addressProvince !== undefined ? { addressProvince: body.addressProvince ? String(body.addressProvince).trim() : null } : {}),
        ...(body.isDefault !== undefined ? { isDefault: Boolean(body.isDefault) } : {}),
      },
    });

    // ซิงก์ข้อมูลผู้รับผิดชอบจัดซื้อ/ผู้ยืมเงินล่าสุดไปยังทุกรอบจัดซื้อที่ยังไม่ปิดจบ (คงรอบ COMPLETED ไว้ตามประวัติเดิม)
    if (updated.roleType === 'BORROWER') {
      const syncedSnapshot = {
        fullName: updated.fullName,
        positionInCenter: updated.positionInCenter ?? '',
        centerName: DEFAULT_BORROWER_PROFILE.centerName,
        officialPosition: updated.officialPosition ?? '',
        affiliation: updated.affiliation || 'คณะพยาบาลศาสตร์',
        province: updated.province || 'กรุงเทพมหานคร',
        phone: updated.phone ?? '',
        email: updated.email ?? '',
        addressNo: updated.addressNo ?? '',
        subdistrict: updated.subdistrict ?? '',
        district: updated.district ?? '',
        addressProvince: updated.addressProvince ?? '',
      };

      await prisma.procurementRound.updateMany({
        where: {
          borrowerProfileId: updated.id,
          status: { not: 'COMPLETED' },
        },
        data: {
          borrowerSnapshot: syncedSnapshot as unknown as Prisma.InputJsonValue,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH /api/admin/procurement/profiles error:', error);
    return NextResponse.json({ error: 'ไม่สามารถแก้ไขโปรไฟล์ได้' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ไม่พบรหัสโปรไฟล์' }, { status: 400 });
    }
    const existing = await prisma.procurementSignerProfile.findUnique({ where: { id } });
    if (!existing || existing.roleType === 'SIGNER_CONFIG') {
      return NextResponse.json({ error: 'ไม่สามารถลบการตั้งค่าส่วนกลางได้' }, { status: 400 });
    }
    await prisma.procurementSignerProfile.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/procurement/profiles error:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบโปรไฟล์ผู้ยืมเงินได้' }, { status: 500 });
  }
}
