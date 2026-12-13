export interface ProcurementSubItem {
  subNo: string; // e.g., "4.1", "4.2"
  label: string; // e.g., "ขนาด เบอร์ 12"
  specDetail?: string; // optional per-sub-item specification note
  requestedQty: number;
  requestedUnit: string;
  isPurchased?: boolean;
  receiptName?: string; // e.g., "สาย SUCTION SK MAX 12FR (1 แพ๊ค มี 50 เส้น)"
  actualQty?: number;
  actualUnit?: string;
  unitPrice?: number;
  lineTotal?: number;
  vendorName?: string;
  linkedItemId?: string | null;
  stockedIn?: boolean;
  stockLotId?: string | null;
}

export interface ProcurementBorrowerSnapshot {
  fullName: string; // นางสาวจิฬาวัจน์ เลิกนอก
  positionInCenter: string; // รองประธานคณะกรรมการบริหาร
  centerName: string; // ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง
  officialPosition: string; // อาจารย์ภาควิชาการพยาบาลอนามัยชุมชนและสิ่งแวดล้อม
  affiliation: string; // คณะพยาบาลศาสตร์
  province: string; // กรุงเทพมหานคร
  phone: string; // 0860600397
  email: string; // chilawat.l@ku.th
  addressNo: string; // 242/205
  subdistrict: string; // สนามบิน
  district: string; // ดอนเมือง
  addressProvince: string; // กทม
}

export interface ProcurementSignersConfig {
  departmentLine: string;
  docPrefix: string;
  w804RefText: string;
  w804ShortRefText: string;
  chairName: string;
  chairTitleLine1: string;
  chairTitleLine2: string;
  supplyOfficerName: string;
  supplyOfficerTitle: string;
  secretaryHeadName: string;
  secretaryHeadTitle: string;
  deanName: string;
  deanTitle: string;
  defaultBudgetSource: string;
  defaultLoanSourceTemplate: string;
  defaultBudgetLimit: number;
}

export interface ProcurementVendorInvoice {
  vendorId?: string | null;
  vendorName: string;
  invoiceNo: string;
  invoiceDate?: string | null;
}

export interface ProcurementVendorDTO {
  id: string;
  name: string;
  taxId?: string | null;
  address?: string | null;
  phone?: string | null;
  note?: string | null;
  isActive: boolean;
}

export interface ProcurementLinkedItemSummary {
  id: string;
  code: string;
  name: string;
  unit: string;
  usageUnit?: string | null;
  conversionRatio?: number | null;
  minStockAlert?: number;
  currentStock?: number;
}

export interface ProcurementMaterialTorDTO {
  id: string;
  code?: string | null;
  name: string;
  categoryLabel: string;
  specification: string;
  defaultUnit: string;
  defaultQty: number;
  subItems?: ProcurementSubItem[] | null;
  linkedItemId?: string | null;
  linkedItem?: ProcurementLinkedItemSummary | null;
  lastReceiptName?: string | null;
  lastUnitPrice?: number | null;
  lastActualUnit?: string | null;
  lastVendorId?: string | null;
  lastVendor?: { id: string; name: string } | null;
  lastPurchasedAt?: string | null;
  usageCount: number;
  isActive: boolean;
  note?: string | null;
}

export interface ProcurementRoundItemDTO {
  id?: string;
  roundId?: string;
  torMaterialId?: string | null;
  linkedItemId?: string | null;
  linkedItem?: ProcurementLinkedItemSummary | null;
  sortOrder: number;
  name: string;
  specification: string;
  requestedQty: number;
  requestedUnit: string;
  summaryNote?: string | null;
  subItems?: ProcurementSubItem[] | null;
  isPurchased: boolean;
  receiptName?: string | null;
  actualQty?: number | null;
  actualUnit?: string | null;
  unitPrice: number;
  lineTotal: number;
  vendorName?: string | null;
  stockedIn: boolean;
  stockLotId?: string | null;
  stockedInAt?: string | null;
}

export interface ProcurementRoundDTO {
  id: string;
  roundCode: string;
  title: string;
  materialCategory: string;
  budgetSource: string;
  fiscalYear: string;
  academicTermText: string;
  reasonText: string;
  budgetLimit: number;
  estimatedTotal: number;
  actualTotal: number;
  status: 'STEP1_DRAFT' | 'STEP1_APPROVED' | 'STEP2_LOAN_SUBMITTED' | 'STEP3_SETTLED' | 'COMPLETED';
  currentStep: number;
  step1DocNo?: string | null;
  step1DocDate?: string | null;
  step1Urgency: string;
  approvalDocNo?: string | null;
  approvalDocDate?: string | null;
  step2DocNo?: string | null;
  step2DocDate?: string | null;
  step2Urgency: string;
  loanAmount?: number | null;
  loanContractNo?: string | null;
  loanContractDate?: string | null;
  loanDueDate?: string | null;
  step3DocNo?: string | null;
  step3DocDate?: string | null;
  step3Urgency: string;
  purchaseDate?: string | null;
  deliveryDate?: string | null;
  vendorInvoices?: ProcurementVendorInvoice[] | null;
  cashReturnReceiptBook?: string | null;
  cashReturnReceiptNo?: string | null;
  cashReturnAmount?: number | null;
  borrowerProfileId?: string | null;
  borrowerSnapshot?: ProcurementBorrowerSnapshot | null;
  signersSnapshot?: ProcurementSignersConfig | null;
  useThaiDigitsStep12: boolean;
  useThaiDigitsStep3: boolean;
  createdAt: string;
  updatedAt: string;
  items: ProcurementRoundItemDTO[];
}

export interface ProcurementSignerProfileDTO {
  id: string;
  roleType: 'BORROWER' | 'SIGNER_CONFIG';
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
  isDefault: boolean;
  configJson?: ProcurementSignersConfig | null;
}

export const PROCUREMENT_TOR_CATEGORIES = [
  'สารน้ำและชุดให้สารน้ำ',
  'สายสวนและท่อระบาย',
  'เข็มและกระบอกฉีดยา',
  'ถุงมือและอุปกรณ์ป้องกัน',
  'วัสดุทำแผลและฆ่าเชื้อ',
  'อุปกรณ์จัดเตรียมยาและหัตถการ',
  'วัสดุทั่วไปและห้องปฏิบัติการ',
  'แก๊สทางการแพทย์และอุปกรณ์เฉพาะทาง',
  'วัสดุการแพทย์และเวชภัณฑ์',
] as const;

export const PROCUREMENT_MATERIAL_GROUPS = [
  'วัสดุการแพทย์และเวชภัณฑ์',
  'วัสดุวิทยาศาสตร์และการแพทย์',
  'วัสดุฝึกปฏิบัติการทางการพยาบาล',
  'วัสดุสำนักงานและวัสดุสิ้นเปลือง',
] as const;

export const DEFAULT_SIGNERS_CONFIG: ProcurementSignersConfig = {
  departmentLine: 'คณะพยาบาลศาสตร์ สำนักงานเลขานุการ โทร. 02-942-8200-45 ต่อ 612065',
  docPrefix: 'อว 6501.38/',
  w804RefText:
    'หนังสือคณะกรรมการวินิจฉัยปัญหาการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ ด่วนที่สุด ที่ กค (กวจ) 0405.2/ว 804 ลงวันที่ 12 พฤศจิกายน 2568 เรื่อง การอนุมัติยกเว้นและกำหนดวงเงินการจัดซื้อจัดจ้างพัสดุฯ (วงเงินเล็กน้อยไม่เกิน 50,000 บาท)',
  w804ShortRefText:
    'หนังสือกรมบัญชีกลาง ด่วนที่สุด กค(กวจ) 0405.2/ ว804 ลงวันที่ 12 พฤศจิกายน 2568 เรื่องแนวทางปฏิบัติสำหรับการจัดซื้อวงเงินไม่เกิน 50,000 บาท',
  chairName: 'ผู้ช่วยศาสตราจารย์ รรฤณ แสงแก้ว',
  chairTitleLine1: 'ประธานคณะกรรมการบริหาร',
  chairTitleLine2: 'ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง',
  supplyOfficerName: 'นายวราชัย ถาวรานนท์',
  supplyOfficerTitle: 'นักวิชาการพัสดุ',
  secretaryHeadName: 'นายปรเมศวร์ หยวกอิ่ม',
  secretaryHeadTitle: 'หัวหน้าสำนักงานเลขานุการ',
  deanName: 'รองศาสตราจารย์ พลตรีหญิง ดร.สายสมร เฉลยกิตติ',
  deanTitle: 'คณบดีคณะพยาบาลศาสตร์',
  defaultBudgetSource: 'เงินค่าวัสดุทางการแพทย์และเวชภัณฑ์',
  defaultLoanSourceTemplate: 'เงินรายได้คณะพยาบาลศาสตร์ ประจำปีงบประมาณ พ.ศ.',
  defaultBudgetLimit: 50000,
};

export const DEFAULT_BORROWER_PROFILE: ProcurementBorrowerSnapshot = {
  fullName: 'นางสาวจิฬาวัจน์ เลิกนอก',
  positionInCenter: 'รองประธานคณะกรรมการบริหาร',
  centerName: 'ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง',
  officialPosition: 'อาจารย์ภาควิชาการพยาบาลอนามัยชุมชนและสิ่งแวดล้อม',
  affiliation: 'คณะพยาบาลศาสตร์',
  province: 'กรุงเทพมหานคร',
  phone: '0860600397',
  email: 'chilawat.l@ku.th',
  addressNo: '242/205',
  subdistrict: 'สนามบิน',
  district: 'ดอนเมือง',
  addressProvince: 'กทม',
};

export interface ProcurementPersonnelOption {
  userId: string;
  fullName: string;
  role: string;
  department?: string | null;
  executiveRole?: string | null;
  phone?: string | null;
  email?: string | null;
}

/**
 * คำนวณปีงบประมาณราชการไทย (พ.ศ.) โดยตัดรอบวันที่ 30 กันยายน
 * - 1 ม.ค. – 30 ก.ย. => ปี พ.ศ. ปัจจุบัน
 * - 1 ต.ค. – 31 ธ.ค. => ปี พ.ศ. ถัดไป
 */
export function getCurrentThaiFiscalYear(date: Date = new Date()): string {
  const yearCE = date.getFullYear();
  const month = date.getMonth() + 1; // 1..12
  const thaiYear = yearCE + 543;
  return String(month >= 10 ? thaiYear + 1 : thaiYear);
}

/**
 * รวมชื่อรายการหลักกับชื่อข้อย่อยอย่างสวยงามเมื่อเลือกข้อย่อยเพียง 1 รายการ (ยุบเป็นข้อใหญ่เดี่ยว)
 */
export function mergeParentAndSingleSubName(parentName: string, subLabel: string): string {
  const p = (parentName || '').trim();
  const s = (subLabel || '').trim();
  if (!s) return p;
  if (!p) return s;
  if (p.toLowerCase().includes(s.toLowerCase())) return p;
  // หากข้อย่อยขึ้นต้นด้วย "เบอร์" และชื่อหลักไม่ได้ลงท้ายด้วยช่องว่าง เช่น "สายสวนปัสสาวะ" + "เบอร์ 14" => "สายสวนปัสสาวะเบอร์ 14"
  if (s.startsWith('เบอร์')) {
    return `${p}${s}`;
  }
  return `${p} ${s}`;
}

export function numberToThaiBahtText(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return 'ศูนย์บาทถ้วน';
  const rounded = Math.round(amount * 100);
  const baht = Math.floor(rounded / 100);
  const satang = rounded % 100;

  const digits = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const places = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  function readInt(n: number): string {
    if (n === 0) return 'ศูนย์';
    const str = String(n);
    const len = str.length;
    if (len > 7) {
      const high = Math.floor(n / 1000000);
      const low = n % 1000000;
      return `${readInt(high)}ล้าน${low > 0 ? readInt(low) : ''}`;
    }
    let out = '';
    for (let i = 0; i < len; i++) {
      const d = Number(str[i]);
      const pos = len - 1 - i;
      if (d === 0) continue;
      if (pos === 1 && d === 1) {
        out += 'สิบ';
      } else if (pos === 1 && d === 2) {
        out += 'ยี่สิบ';
      } else if (pos === 0 && d === 1 && len > 1) {
        out += 'เอ็ด';
      } else {
        out += `${digits[d]}${places[pos]}`;
      }
    }
    return out;
  }

  const bahtPart = `${readInt(baht)}บาท`;
  if (satang === 0) {
    return `${bahtPart}ถ้วน`;
  }
  return `${bahtPart}${readInt(satang)}สตางค์`;
}

export function formatMoney(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatNumberClean(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (Number.isInteger(val)) return val.toLocaleString('en-US');
  return val.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function computeRoundItemTotals(item: ProcurementRoundItemDTO): {
  purchased: boolean;
  total: number;
} {
  if (!item.isPurchased) return { purchased: false, total: 0 };
  if (Array.isArray(item.subItems) && item.subItems.length > 0) {
    let sum = 0;
    let anyPurchased = false;
    for (const sub of item.subItems) {
      if (sub.isPurchased === false) continue;
      anyPurchased = true;
      const qty = Number(sub.actualQty ?? sub.requestedQty) || 0;
      const price = Number(sub.unitPrice) || 0;
      const line = sub.lineTotal !== undefined && sub.lineTotal !== null && Number(sub.lineTotal) > 0
        ? Number(sub.lineTotal)
        : Math.round(qty * price * 100) / 100;
      sum += line;
    }
    return { purchased: anyPurchased, total: Math.round(sum * 100) / 100 };
  }
  const qty = Number(item.actualQty ?? item.requestedQty) || 0;
  const price = Number(item.unitPrice) || 0;
  const total = Math.round(qty * price * 100) / 100;
  return { purchased: true, total };
}

export function countPurchasedItems(items: ProcurementRoundItemDTO[]): number {
  return items.filter((item) => {
    if (!item.isPurchased) return false;
    if (Array.isArray(item.subItems) && item.subItems.length > 0) {
      return item.subItems.some((s) => s.isPurchased !== false);
    }
    return true;
  }).length;
}

/**
 * จัดรูปแบบชื่อบนใบเสร็จให้มีวงเล็บครอบ (...) เสมอในเอกสารรายงานผลการจัดซื้อ
 * หากผู้ใช้พิมพ์วงเล็บครอบทั้งข้อความมาอยู่แล้ว จะไม่ครอบซ้ำ
 */
export function formatReceiptNameWithParens(raw?: string | null): string {
  const clean = String(raw || '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  if (!clean) return '';
  if (clean.startsWith('(') && clean.endsWith(')')) {
    let depth = 0;
    let wrappedWhole = true;
    for (let i = 0; i < clean.length; i++) {
      if (clean[i] === '(') depth++;
      else if (clean[i] === ')') depth--;
      if (depth === 0 && i < clean.length - 1) {
        wrappedWhole = false;
        break;
      }
    }
    if (wrappedWhole && depth === 0) return clean;
  }
  return `(${clean})`;
}
