import { MaintenanceAttachment } from './maintenance-attachments';

export type ServiceTypeValue = 'REPAIR' | 'INSPECTION' | 'PART_REPLACEMENT';
export type WarrantyStatusValue = 'IN_WARRANTY' | 'OUT_OF_WARRANTY' | 'FREE_SERVICE';
export type RepairStatusValue = 'UNDER_REPAIR' | 'COMPLETED' | 'CANNOT_REPAIR';

export interface ServicePartItem {
  name: string;
  partNo?: string;
  qty: number;
  cost?: number;
}

export interface MaintenanceLogRecord {
  id: string;
  assetId: string;
  serviceRecordNo?: string | null;
  serviceType?: string | null;
  issue: string;
  diagnosis?: string | null;
  partsUsed?: ServicePartItem[] | null;
  reportedDate?: string | null;
  sentDate: string;
  completedDate?: string | null;
  repairShop?: string | null;
  technicianName?: string | null;
  warrantyStatus?: string | null;
  repairCost: number;
  status: string;
  technicianNote?: string | null;
  recommendation?: string | null;
  attachments?: MaintenanceAttachment[] | null;
  handledById?: string | null;
  handledBy?: { id: string; name: string; role: string } | null;
  asset?: {
    id: string;
    assetCode: string;
    govAssetCode?: string | null;
    serialNumber?: string | null;
    brand?: string | null;
    model?: string | null;
    location?: string | null;
    status?: string | null;
    item?: {
      id: string;
      name: string;
      code?: string | null;
    } | null;
    storageLocation?: {
      id: string;
      name: string;
      roomName?: string | null;
    } | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export const SERVICE_TYPE_LABELS: Record<ServiceTypeValue, string> = {
  REPAIR: 'งานซ่อมแซม',
  INSPECTION: 'ตรวจเช็ค / สอบเทียบ',
  PART_REPLACEMENT: 'เปลี่ยนอะไหล่ / บำรุงรักษา',
};

export const WARRANTY_STATUS_LABELS: Record<WarrantyStatusValue, string> = {
  IN_WARRANTY: 'ในประกัน (ไม่มีค่าใช้จ่าย)',
  FREE_SERVICE: 'บริการฟรี / ซ่อมเอง (฿0)',
  OUT_OF_WARRANTY: 'นอกประกัน (มีค่าใช้จ่าย)',
};

export const REPAIR_STATUS_LABELS: Record<RepairStatusValue, string> = {
  UNDER_REPAIR: 'กำลังส่งซ่อม',
  COMPLETED: 'ซ่อมเสร็จแล้ว',
  CANNOT_REPAIR: 'ซ่อมไม่ได้ / รอจำหน่าย',
};

export function getServiceTypeLabel(val?: string | null): string {
  if (!val) return SERVICE_TYPE_LABELS.REPAIR;
  return (SERVICE_TYPE_LABELS as Record<string, string>)[val] || val;
}

export function getWarrantyStatusLabel(val?: string | null): string {
  if (!val) return '-';
  return (WARRANTY_STATUS_LABELS as Record<string, string>)[val] || val;
}

export function getRepairStatusLabel(val?: string | null): string {
  if (!val) return '-';
  return (REPAIR_STATUS_LABELS as Record<string, string>)[val] || val;
}

export function sanitizeServiceType(raw?: unknown): ServiceTypeValue {
  if (raw === 'INSPECTION' || raw === 'PART_REPLACEMENT' || raw === 'REPAIR') return raw;
  return 'REPAIR';
}

export function sanitizeWarrantyStatus(raw?: unknown): WarrantyStatusValue | null {
  if (raw === 'IN_WARRANTY' || raw === 'OUT_OF_WARRANTY' || raw === 'FREE_SERVICE') return raw;
  return null;
}

export function sanitizeRepairStatus(raw?: unknown): RepairStatusValue {
  if (raw === 'UNDER_REPAIR' || raw === 'COMPLETED' || raw === 'CANNOT_REPAIR') return raw;
  return 'UNDER_REPAIR';
}

export function sanitizePartsUsed(raw: unknown): ServicePartItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ServicePartItem[] = [];
  for (const entry of raw) {
    if (items.length >= 30) break;
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 200) : '';
    if (!name) continue;
    const partNo =
      typeof obj.partNo === 'string' && obj.partNo.trim()
        ? obj.partNo.trim().slice(0, 100)
        : undefined;
    const qtyNum = Number(obj.qty);
    const qty = Number.isFinite(qtyNum) && qtyNum > 0 ? Math.min(9999, Math.round(qtyNum)) : 1;
    const costNum = Number(obj.cost);
    const cost =
      obj.cost !== undefined && obj.cost !== '' && Number.isFinite(costNum) && costNum >= 0
        ? costNum
        : undefined;
    items.push({ name, partNo, qty, cost });
  }
  return items;
}

export function parseOptionalDate(raw: unknown): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Support YYYY-MM-DD cleanly in Bangkok timezone (+07:00)
  const isoDateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateOnly) {
    const d = new Date(`${trimmed}T09:00:00+07:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function toDateInputValue(raw?: string | Date | null): string {
  if (!raw) return '';
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  // Format in Asia/Bangkok timezone
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const y = parts.find((p) => p.type === 'year')?.value || '';
  const m = parts.find((p) => p.type === 'month')?.value || '';
  const day = parts.find((p) => p.type === 'day')?.value || '';
  return y && m && day ? `${y}-${m}-${day}` : '';
}
