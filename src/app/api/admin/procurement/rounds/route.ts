import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireActiveActor } from '@/lib/viewer-guard';
import {
  buildBorrowerSnapshotFromProfile,
  ensureProcurementSeeded,
  generateNextRoundCode,
  getActiveSignersConfig,
} from '@/lib/procurement-server';
import {
  DEFAULT_BORROWER_PROFILE,
  getCurrentThaiFiscalYear,
} from '@/lib/procurement-types';
import { logActivity } from '@/lib/activity-log';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();

    const rounds = await prisma.procurementRound.findMany({
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            sortOrder: true,
            name: true,
            isPurchased: true,
            lineTotal: true,
            stockedIn: true,
            subItems: true,
          },
        },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(rounds);
  } catch (error) {
    console.error('GET /api/admin/procurement/rounds error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดรายการรอบจัดซื้อได้' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { actor, errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    await ensureProcurementSeeded();
    const body = await req.json();

    const currentFiscalYear = getCurrentThaiFiscalYear();
    const currentAcademicYear = String(new Date().getFullYear() + 543);
    const fiscalYear = String(body.fiscalYear || currentFiscalYear).trim();
    const materialCategory = String(body.materialCategory || 'วัสดุการแพทย์และเวชภัณฑ์').trim();
    const academicTermText = String(body.academicTermText || `ภาคปลาย ปีการศึกษา ${currentAcademicYear}`).trim();
    const budgetLimit = Number(body.budgetLimit) > 0 ? Number(body.budgetLimit) : 50000;
    const roundCode = await generateNextRoundCode(fiscalYear);

    const signersConfig = await getActiveSignersConfig();
    const borrowerProfile = body.borrowerProfileId
      ? await prisma.procurementSignerProfile.findUnique({ where: { id: String(body.borrowerProfileId) } })
      : await prisma.procurementSignerProfile.findFirst({
          where: { roleType: 'BORROWER' },
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
        });

    const borrowerSnapshot = borrowerProfile
      ? buildBorrowerSnapshotFromProfile(borrowerProfile)
      : DEFAULT_BORROWER_PROFILE;

    const title = String(
      body.title || `จัดซื้อ${materialCategory} (${academicTermText})`
    ).trim();

    const budgetSource = String(
      body.budgetSource || signersConfig.defaultBudgetSource || `เงินค่า${materialCategory}`
    ).trim();

    const reasonText = String(
      body.reasonText ||
        `ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง มีความจำเป็นต้องดำเนินการจัดเตรียมการเรียนการสอน ซึ่งยังมีวัสดุสำหรับที่ใช้ในการเรียนการสอนใน${academicTermText} ยังมีไม่ครบ เพื่อให้การเรียนการสอนเป็นไปด้วยความเรียบร้อย`
    ).trim();

    // Optional: clone items from a previous round OR initialize from TOR IDs
    let initialItemsData: Prisma.ProcurementRoundItemCreateWithoutRoundInput[] = [];
    let estimatedTotal = 0;

    if (body.cloneFromRoundId) {
      const sourceRound = await prisma.procurementRound.findUnique({
        where: { id: String(body.cloneFromRoundId) },
        include: {
          items: {
            orderBy: { sortOrder: 'asc' },
            include: { torMaterial: { include: { lastVendor: true } } },
          },
        },
      });
      if (sourceRound) {
        initialItemsData = sourceRound.items.map((it, idx) => {
          const estUnitPrice = it.torMaterial?.lastUnitPrice ?? it.unitPrice ?? 0;
          return {
            torMaterial: it.torMaterialId ? { connect: { id: it.torMaterialId } } : undefined,
            linkedItem: it.linkedItemId ? { connect: { id: it.linkedItemId } } : undefined,
            sortOrder: idx + 1,
            name: it.name,
            specification: it.specification,
            requestedQty: 0, // ให้กรอกจำนวนใหม่เองในแต่ละรอบ
            requestedUnit: it.requestedUnit,
            summaryNote: it.summaryNote,
            subItems: Array.isArray(it.subItems)
              ? ((it.subItems as any[]).map((s: any) => ({
                  ...s,
                  requestedQty: 0,
                  actualQty: 0,
                  lineTotal: 0,
                  vendorName: undefined,
                  receiptName: undefined,
                  stockedIn: false,
                })) as unknown as Prisma.InputJsonValue)
              : Prisma.JsonNull,
            isPurchased: true,
            receiptName: null,
            actualQty: 0,
            actualUnit: it.requestedUnit,
            unitPrice: estUnitPrice,
            lineTotal: 0,
            vendorName: null, // ไม่ใส่ชื่อร้านเดิมมาล่วงหน้า เผื่อซื้อร้านอื่น
            stockedIn: false,
          };
        });
      }
    } else if (Array.isArray(body.torMaterialIds) && body.torMaterialIds.length > 0) {
      const tors = await prisma.procurementMaterialTor.findMany({
        where: { id: { in: body.torMaterialIds.map(String) } },
        orderBy: { code: 'asc' },
      });
      initialItemsData = tors.map((tor, idx) => {
        const estPrice = tor.lastUnitPrice || 0;
        return {
          torMaterial: { connect: { id: tor.id } },
          linkedItem: tor.linkedItemId ? { connect: { id: tor.linkedItemId } } : undefined,
          sortOrder: idx + 1,
          name: tor.name,
          specification: tor.specification,
          requestedQty: 0, // ให้กรอกจำนวนใหม่เอง
          requestedUnit: tor.defaultUnit || 'ชิ้น',
          subItems: Array.isArray(tor.subItems)
            ? ((tor.subItems as any[]).map((s: any) => ({
                ...s,
                requestedQty: 0,
                actualQty: 0,
                lineTotal: 0,
                vendorName: undefined,
                receiptName: undefined,
                stockedIn: false,
              })) as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
          isPurchased: true,
          receiptName: null,
          actualQty: 0,
          actualUnit: tor.defaultUnit || 'ชิ้น',
          unitPrice: estPrice,
          lineTotal: 0,
          vendorName: null, // ไม่ใส่ชื่อร้านจำหน่ายล่วงหน้า เก็บเป็นข้อมูลอ้างอิงในคลัง TOR เท่านั้น
          stockedIn: false,
        };
      });
    }

    const created = await prisma.procurementRound.create({
      data: {
        roundCode,
        title,
        materialCategory,
        budgetSource,
        fiscalYear,
        academicTermText,
        reasonText,
        budgetLimit,
        loanAmount: budgetLimit,
        estimatedTotal: Math.round(estimatedTotal * 100) / 100,
        actualTotal: 0,
        status: 'STEP1_DRAFT',
        currentStep: 1,
        step1DocNo: `${signersConfig.docPrefix}`,
        step1DocDate: new Date(),
        step1Urgency: '',
        step2DocNo: `${signersConfig.docPrefix}`,
        step2DocDate: new Date(),
        step2Urgency: '',
        step3DocNo: `${signersConfig.docPrefix}`,
        step3DocDate: new Date(),
        step3Urgency: '',
        borrowerProfileId: borrowerProfile?.id || null,
        borrowerSnapshot: borrowerSnapshot as unknown as Prisma.InputJsonValue,
        signersSnapshot: signersConfig as unknown as Prisma.InputJsonValue,
        useThaiDigitsStep12: true,
        useThaiDigitsStep3: false,
        createdById: actor.id,
        items: initialItemsData.length > 0 ? { create: initialItemsData } : undefined,
      },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    await logActivity({
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action: 'PROCUREMENT_ROUND_CREATE',
      entityType: 'PROCUREMENT_ROUND',
      entityId: created.id,
      entityTitle: `${created.roundCode} ${created.title}`,
      details: `สร้างรอบจัดซื้อวัสดุใหม่ (${created.items.length} รายการ, วงเงิน ${budgetLimit.toLocaleString()} บาท)`,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/procurement/rounds error:', error);
    return NextResponse.json({ error: 'ไม่สามารถสร้างรอบการจัดซื้อใหม่ได้' }, { status: 500 });
  }
}
