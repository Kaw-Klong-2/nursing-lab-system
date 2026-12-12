import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireActiveActor } from '@/lib/viewer-guard';
import { ensureProcurementSeeded } from '@/lib/procurement-server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();
    const vendors = await prisma.procurementVendor.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(vendors);
  } catch (error) {
    console.error('GET /api/admin/procurement/vendors error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดรายชื่อผู้ประกอบการได้' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อบริษัทหรือร้านค้า' }, { status: 400 });
    }

    const vendor = await prisma.procurementVendor.upsert({
      where: { name },
      update: {
        isActive: true,
        ...(body.taxId !== undefined ? { taxId: body.taxId ? String(body.taxId).trim() : null } : {}),
        ...(body.address !== undefined ? { address: body.address ? String(body.address).trim() : null } : {}),
        ...(body.phone !== undefined ? { phone: body.phone ? String(body.phone).trim() : null } : {}),
        ...(body.note !== undefined ? { note: body.note ? String(body.note).trim() : null } : {}),
      },
      create: {
        name,
        taxId: body.taxId ? String(body.taxId).trim() : null,
        address: body.address ? String(body.address).trim() : null,
        phone: body.phone ? String(body.phone).trim() : null,
        note: body.note ? String(body.note).trim() : null,
        isActive: true,
      },
    });
    return NextResponse.json(vendor, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/procurement/vendors error:', error);
    return NextResponse.json({ error: 'ไม่สามารถบันทึกข้อมูลผู้ประกอบการได้' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const id = String(body.id || '');
    if (!id) {
      return NextResponse.json({ error: 'ไม่พบรหัสผู้ประกอบการ' }, { status: 400 });
    }
    const updated = await prisma.procurementVendor.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.taxId !== undefined ? { taxId: body.taxId ? String(body.taxId).trim() : null } : {}),
        ...(body.address !== undefined ? { address: body.address ? String(body.address).trim() : null } : {}),
        ...(body.phone !== undefined ? { phone: body.phone ? String(body.phone).trim() : null } : {}),
        ...(body.note !== undefined ? { note: body.note ? String(body.note).trim() : null } : {}),
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PATCH /api/admin/procurement/vendors error:', error);
    return NextResponse.json({ error: 'ไม่สามารถแก้ไขข้อมูลผู้ประกอบการได้' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ไม่พบรหัสผู้ประกอบการ' }, { status: 400 });
    }
    await prisma.procurementVendor.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/procurement/vendors error:', error);
    return NextResponse.json({ error: 'ไม่สามารถลบผู้ประกอบการได้' }, { status: 500 });
  }
}
