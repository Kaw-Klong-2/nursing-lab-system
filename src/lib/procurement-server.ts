import { prisma } from '@/lib/prisma';
import {
  DEFAULT_BORROWER_PROFILE,
  DEFAULT_SIGNERS_CONFIG,
  getCurrentThaiFiscalYear,
  ProcurementBorrowerSnapshot,
  ProcurementSignersConfig,
} from '@/lib/procurement-types';
import {
  SEED_PROCUREMENT_TOR_MATERIALS,
  SEED_PROCUREMENT_VENDORS,
} from '@/lib/procurement-seed-data';
import { Prisma } from '@prisma/client';

let seedPromise: Promise<void> | null = null;

/**
 * Idempotently seeds the initial 40 TOR materials, 3 vendors, default borrower profile,
 * and default signers configuration on first access by an Admin.
 */
export async function ensureProcurementSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [torCount, vendorCount, signerConfig, borrowerCount] = await Promise.all([
        prisma.procurementMaterialTor.count(),
        prisma.procurementVendor.count(),
        prisma.procurementSignerProfile.findFirst({
          where: { roleType: 'SIGNER_CONFIG' },
        }),
        prisma.procurementSignerProfile.count({
          where: { roleType: 'BORROWER' },
        }),
      ]);

      // 1. Seed vendors if empty
      const vendorMap = new Map<string, string>();
      if (vendorCount === 0) {
        for (const v of SEED_PROCUREMENT_VENDORS) {
          const created = await prisma.procurementVendor.upsert({
            where: { name: v.name },
            update: {},
            create: {
              name: v.name,
              note: v.note ?? null,
              isActive: true,
            },
          });
          vendorMap.set(created.name, created.id);
        }
      } else {
        const existingVendors = await prisma.procurementVendor.findMany({
          select: { id: true, name: true },
        });
        for (const v of existingVendors) {
          vendorMap.set(v.name, v.id);
        }
      }

      // 2. Seed 40 TOR materials if empty
      if (torCount === 0) {
        for (const item of SEED_PROCUREMENT_TOR_MATERIALS) {
          const vendorId = item.lastVendorName ? vendorMap.get(item.lastVendorName) ?? null : null;
          await prisma.procurementMaterialTor.upsert({
            where: { code: item.code },
            update: {},
            create: {
              code: item.code,
              name: item.name,
              categoryLabel: item.categoryLabel,
              specification: item.specification,
              defaultUnit: item.defaultUnit,
              defaultQty: item.defaultQty,
              subItems: item.subItems
                ? (item.subItems as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
              lastReceiptName: item.lastReceiptName ?? null,
              lastActualUnit: item.lastActualUnit ?? null,
              lastUnitPrice: item.lastUnitPrice ?? null,
              lastVendorId: vendorId,
              usageCount: 1,
              isActive: true,
            },
          });
        }
      }

      // 3. Seed default signers config if missing
      if (!signerConfig) {
        await prisma.procurementSignerProfile.create({
          data: {
            roleType: 'SIGNER_CONFIG',
            fullName: 'ตั้งค่าผู้ลงนามส่วนกลาง',
            isDefault: true,
            configJson: DEFAULT_SIGNERS_CONFIG as unknown as Prisma.InputJsonValue,
          },
        });
      }

      // 4. Seed default borrower profile if missing
      if (borrowerCount === 0) {
        await prisma.procurementSignerProfile.create({
          data: {
            roleType: 'BORROWER',
            fullName: DEFAULT_BORROWER_PROFILE.fullName,
            positionInCenter: DEFAULT_BORROWER_PROFILE.positionInCenter,
            officialPosition: DEFAULT_BORROWER_PROFILE.officialPosition,
            affiliation: DEFAULT_BORROWER_PROFILE.affiliation,
            province: DEFAULT_BORROWER_PROFILE.province,
            phone: DEFAULT_BORROWER_PROFILE.phone,
            email: DEFAULT_BORROWER_PROFILE.email,
            addressNo: DEFAULT_BORROWER_PROFILE.addressNo,
            subdistrict: DEFAULT_BORROWER_PROFILE.subdistrict,
            district: DEFAULT_BORROWER_PROFILE.district,
            addressProvince: DEFAULT_BORROWER_PROFILE.addressProvince,
            isDefault: true,
          },
        });
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }

  return seedPromise;
}

export async function generateNextTorCode(): Promise<string> {
  const existing = await prisma.procurementMaterialTor.findMany({
    where: { code: { startsWith: 'TOR-' } },
    select: { code: true },
  });
  let maxNum = 40;
  for (const row of existing) {
    const match = row.code?.match(/^TOR-(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `TOR-${String(maxNum + 1).padStart(3, '0')}`;
}

export async function generateNextRoundCode(fiscalYear: string): Promise<string> {
  const cleanYear = (fiscalYear || getCurrentThaiFiscalYear()).replace(/\D/g, '').slice(-4) || getCurrentThaiFiscalYear();
  const prefix = `PO-${cleanYear}-`;
  const existing = await prisma.procurementRound.findMany({
    where: { roundCode: { startsWith: prefix } },
    select: { roundCode: true },
  });
  let maxSeq = 0;
  for (const row of existing) {
    const match = row.roundCode.match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

export function buildBorrowerSnapshotFromProfile(profile: {
  fullName: string;
  positionInCenter?: string | null;
  officialPosition?: string | null;
  affiliation?: string | null;
  province?: string | null;
  phone?: string | null;
  email?: string | null;
  addressNo?: string | null;
  subdistrict?: string | null;
  district?: string | null;
  addressProvince?: string | null;
}): ProcurementBorrowerSnapshot {
  return {
    fullName: profile.fullName || DEFAULT_BORROWER_PROFILE.fullName,
    positionInCenter: profile.positionInCenter || DEFAULT_BORROWER_PROFILE.positionInCenter,
    centerName: DEFAULT_BORROWER_PROFILE.centerName,
    officialPosition: profile.officialPosition || DEFAULT_BORROWER_PROFILE.officialPosition,
    affiliation: profile.affiliation || DEFAULT_BORROWER_PROFILE.affiliation,
    province: profile.province || DEFAULT_BORROWER_PROFILE.province,
    phone: profile.phone || '',
    email: profile.email || '',
    addressNo: profile.addressNo || '',
    subdistrict: profile.subdistrict || '',
    district: profile.district || '',
    addressProvince: profile.addressProvince || '',
  };
}

export async function getActiveSignersConfig(): Promise<ProcurementSignersConfig> {
  const row = await prisma.procurementSignerProfile.findFirst({
    where: { roleType: 'SIGNER_CONFIG' },
  });
  if (row?.configJson && typeof row.configJson === 'object') {
    return {
      ...DEFAULT_SIGNERS_CONFIG,
      ...(row.configJson as Partial<ProcurementSignersConfig>),
    };
  }
  return DEFAULT_SIGNERS_CONFIG;
}
