import JSZip from 'jszip';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { formatDigits, THAI_MONTHS } from '@/lib/ac-memo-docx';
import {
  computeRoundItemTotals,
  countPurchasedItems,
  DEFAULT_BORROWER_PROFILE,
  DEFAULT_SIGNERS_CONFIG,
  formatMoney,
  formatNumberClean,
  formatReceiptNameWithParens,
  mergeParentAndSingleSubName,
  numberToThaiBahtText,
  ProcurementBorrowerSnapshot,
  ProcurementRoundDTO,
  ProcurementRoundItemDTO,
  ProcurementSignersConfig,
  ProcurementSubItem,
  ProcurementVendorInvoice,
} from '@/lib/procurement-types';

const FONT = {
  ascii: 'TH SarabunPSK',
  hAnsi: 'TH SarabunPSK',
  cs: 'TH SarabunPSK',
};

// A4 = 11907 x 16839 DXA; Left 1360 (~2.4cm), Right 960 (~1.7cm) => Usable width = 9587 DXA
const CONTENT_WIDTH = 9587;
const LINE_SPACING = 240; // Single spacing ตามแบบฟอร์มต้นฉบับ TH SarabunPSK เพื่อจบพอดี 1 หน้า A4

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const THIN_BORDER = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const CELL_BORDERS = {
  top: THIN_BORDER,
  bottom: THIN_BORDER,
  left: THIN_BORDER,
  right: THIN_BORDER,
};
const NO_CELL_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
};

function run(
  text: string,
  opts?: { bold?: boolean; size?: number; color?: string; underline?: boolean }
): TextRun {
  return new TextRun({
    text,
    bold: opts?.bold ?? false,
    size: opts?.size ?? 32, // 16pt TH SarabunPSK
    color: opts?.color,
    underline: opts?.underline ? {} : undefined,
    font: FONT,
  });
}

/**
 * ปรับขนาดฟอนต์อัตโนมัติสำหรับชื่อผู้ลงนามที่ยาวมาก เพื่อรับประกันว่าไม่ตกบรรทัด 100%
 */
function fitSignerSize(text: string, maxCharsAt16pt = 48): number {
  const len = (text || '').trim().length;
  if (len <= maxCharsAt16pt) return 32; // 16pt
  if (len <= 56) return 30; // 15pt
  return 28; // 14pt
}

/**
 * ยุบการเว้นวรรคซ้ำ (2 เคาะขึ้นไป) ให้เหลือเคาะเดียว (1 space) ในเนื้อหาและตาราง TOR
 * โดยรักษารูปแบบการขึ้นบรรทัดใหม่ (\n) ไว้ครบถ้วน
 */
export function cleanSingleSpace(text: string): string {
  return String(text || '')
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
    .join('\n');
}

/**
 * วันที่หัวบันทึกข้อความ: เว้นช่องเลขวันที่ไว้ ใส่เฉพาะ เดือน และ พ.ศ. (เว้น 1 เคาะระหว่างเดือนกับ พ.ศ.)
 * เช่น "          ธันวาคม ๒๕๖๙"
 */
export function formatThaiBlankDayMonthYear(
  iso?: string | Date | null,
  useThaiDigits = true
): string {
  const d = iso ? (typeof iso === 'string' ? new Date(iso) : iso) : new Date();
  const valid = !Number.isNaN(d.getTime()) ? d : new Date();
  const month = THAI_MONTHS[valid.getMonth()];
  const year = formatDigits(valid.getFullYear() + 543, useThaiDigits);
  return `\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0${month} ${year}`;
}

/**
 * วันที่อ้างอิงในเนื้อความ (เช่น ลว. 7 สิงหาคม 2569): หากมีวันที่ระบุจะแสดงเต็ม หากไม่มีจะเว้นเลขวันไว้
 */
export function formatThaiFullDate(
  iso?: string | Date | null,
  useThaiDigits = true,
  fallbackBlank?: string
): string {
  if (!iso) return fallbackBlank ?? formatThaiBlankDayMonthYear(null, useThaiDigits);
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return fallbackBlank ?? formatThaiBlankDayMonthYear(null, useThaiDigits);
  const day = formatDigits(d.getDate(), useThaiDigits);
  const month = THAI_MONTHS[d.getMonth()];
  const year = formatDigits(d.getFullYear() + 543, useThaiDigits);
  return `${day} ${month} ${year}`;
}

/**
 * หากรายการใดมีข้อย่อยเพียง 1 รายการ ให้ยุบรวมเป็นข้อใหญ่เดี่ยวโดยอัตโนมัติ
 */
export function normalizeItemForDocument(item: ProcurementRoundItemDTO): ProcurementRoundItemDTO {
  if (Array.isArray(item.subItems) && item.subItems.length === 1) {
    const s: ProcurementSubItem = item.subItems[0];
    const mergedSpec =
      s.specDetail?.trim() && !item.specification.includes(s.specDetail.trim())
        ? `${s.specDetail.trim()}\n${item.specification}`.trim()
        : item.specification;
    const reqQty = Number(s.requestedQty) || Number(item.requestedQty) || 0;
    const reqUnit = s.requestedUnit || item.requestedUnit;
    const actQty = Number(s.actualQty ?? reqQty) || 0;
    const uPrice = Number(s.unitPrice ?? item.unitPrice) || 0;
    return {
      ...item,
      name: mergeParentAndSingleSubName(item.name, s.label),
      specification: mergedSpec,
      requestedQty: reqQty,
      requestedUnit: reqUnit,
      subItems: null,
      isPurchased: item.isPurchased && s.isPurchased !== false,
      receiptName: s.receiptName || item.receiptName || null,
      actualQty: actQty,
      actualUnit: s.actualUnit || reqUnit,
      unitPrice: uPrice,
      lineTotal: Math.round(actQty * uPrice * 100) / 100,
      vendorName: s.vendorName || item.vendorName || null,
    };
  }
  return item;
}

export function getRoundSigners(round: ProcurementRoundDTO): ProcurementSignersConfig {
  return {
    ...DEFAULT_SIGNERS_CONFIG,
    ...(round.signersSnapshot || {}),
  };
}

export function getRoundBorrower(round: ProcurementRoundDTO): ProcurementBorrowerSnapshot {
  const snap = round.borrowerSnapshot;
  if (!snap || !snap.fullName?.trim()) {
    return {
      fullName: '........................................',
      positionInCenter: '........................................',
      centerName: DEFAULT_BORROWER_PROFILE.centerName,
      officialPosition: '........................................',
      affiliation: 'คณะพยาบาลศาสตร์',
      province: 'กรุงเทพมหานคร',
      phone: '....................',
      email: '............................',
      addressNo: '..............',
      subdistrict: '..................',
      district: '..................',
      addressProvince: '..................',
    };
  }
  return {
    fullName: snap.fullName ?? '',
    positionInCenter: snap.positionInCenter ?? '',
    centerName: snap.centerName || DEFAULT_BORROWER_PROFILE.centerName,
    officialPosition: snap.officialPosition ?? '',
    affiliation: snap.affiliation || 'คณะพยาบาลศาสตร์',
    province: snap.province || 'กรุงเทพมหานคร',
    phone: snap.phone ?? '',
    email: snap.email ?? '',
    addressNo: snap.addressNo ?? '',
    subdistrict: snap.subdistrict ?? '',
    district: snap.district ?? '',
    addressProvince: snap.addressProvince ?? '',
  };
}

export function getEffectiveVendorInvoices(round: ProcurementRoundDTO): ProcurementVendorInvoice[] {
  const fromField = Array.isArray(round.vendorInvoices)
    ? round.vendorInvoices.filter((v) => v.vendorName?.trim() || v.invoiceNo?.trim())
    : [];
  const seen = new Set(fromField.map((v) => v.vendorName.trim()).filter(Boolean));
  const merged = [...fromField];

  for (const rawItem of round.items) {
    const item = normalizeItemForDocument(rawItem);
    if (!item.isPurchased) continue;
    if (Array.isArray(item.subItems) && item.subItems.length > 0) {
      for (const sub of item.subItems) {
        if (sub.isPurchased === false) continue;
        const vn = (sub.vendorName || item.vendorName || '').trim();
        if (vn && !seen.has(vn)) {
          seen.add(vn);
          merged.push({ vendorName: vn, invoiceNo: '', invoiceDate: round.purchaseDate || null });
        }
      }
    } else {
      const vn = (item.vendorName || '').trim();
      if (vn && !seen.has(vn)) {
        seen.add(vn);
        merged.push({ vendorName: vn, invoiceNo: '', invoiceDate: round.purchaseDate || null });
      }
    }
  }
  return merged;
}

/**
 * รายชื่อผู้ประกอบการแบบไม่ซ้ำสำหรับหัวข้อ "1. ชื่อผู้ประกอบการ" (1.1, 1.2, ...)
 */
export function getUniqueVendorNames(invoices: ProcurementVendorInvoice[]): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const inv of invoices) {
    const name = cleanSingleSpace(inv.vendorName || '');
    if (name && !seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }
  return names;
}

/**
 * วิเคราะห์วันที่ในใบกำกับภาษีแต่ละร้าน เพื่อตัดสินใจว่าจะรวบ "ลงวันที่ ..." ครั้งเดียว (กรณีซื้อวันเดียวกัน)
 * หรือระบุ "เลขที่ ... (บริษัท ...) ลงวันที่ ..." แยกต่อท้ายแต่ละใบ (กรณีซื้อคนละวัน)
 */
export function analyzeVendorInvoiceDates(
  invoices: ProcurementVendorInvoice[],
  fallbackPurchaseDate?: string | null
): {
  hasMultipleDates: boolean;
  commonDateIso: string | null;
  entries: Array<{
    vendorName: string;
    invoiceNo: string;
    effectiveDateIso: string | null;
  }>;
} {
  const entries = invoices.map((v) => {
    const rawDate = (v.invoiceDate || fallbackPurchaseDate || '').trim();
    return {
      vendorName: cleanSingleSpace(v.vendorName || ''),
      invoiceNo: cleanSingleSpace(v.invoiceNo || ''),
      effectiveDateIso: rawDate || null,
    };
  });
  const uniqueDayKeys = Array.from(
    new Set(entries.map((e) => (e.effectiveDateIso ? e.effectiveDateIso.slice(0, 10) : '')).filter(Boolean))
  );
  return {
    hasMultipleDates: uniqueDayKeys.length > 1,
    commonDateIso: uniqueDayKeys[0] || (fallbackPurchaseDate ? String(fallbackPurchaseDate).slice(0, 10) : null),
    entries,
  };
}

function buildMemoHeaderBlocks(opts: {
  sealBytes?: Uint8Array | null;
  urgency?: string;
  departmentLine: string;
  docNo: string;
  docDateText: string;
  subject: string;
  useThaiDigits: boolean;
}): (Paragraph | Table)[] {
  const f = (s: string | number) => formatDigits(s, opts.useThaiDigits);
  const cleanUrgency = (opts.urgency || '').trim();

  const leftCellChildren: Paragraph[] =
    opts.sealBytes && opts.sealBytes.byteLength > 0
      ? [
          new Paragraph({
            spacing: { before: 0, after: 0 },
            children: [
              new ImageRun({
                data: opts.sealBytes,
                transformation: { width: 62, height: 62 },
                type: 'png',
              }),
            ],
          }),
        ]
      : [new Paragraph({ text: '' })];

  const rightCellChildren: Paragraph[] = cleanUrgency
    ? [
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 0, after: 0 },
          children: [run(cleanUrgency, { bold: true, size: 36, color: 'DC2626' })],
        }),
      ]
    : [new Paragraph({ text: '' })];

  const topTable = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [1450, CONTENT_WIDTH - 2900, 1450],
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 1450, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            children: leftCellChildren,
          }),
          new TableCell({
            width: { size: CONTENT_WIDTH - 2900, type: WidthType.DXA },
            verticalAlign: VerticalAlign.BOTTOM,
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 20 },
                children: [run('บันทึกข้อความ', { bold: true, size: 58 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 1450, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            children: rightCellChildren,
          }),
        ],
      }),
    ],
  });

  const docDateRow = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [4800, CONTENT_WIDTH - 4800],
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 4800, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                spacing: { before: 20, after: 20, line: LINE_SPACING },
                children: [run('ที่  ', { bold: true, size: 36 }), run(f(opts.docNo || ''), { size: 32 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: CONTENT_WIDTH - 4800, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                spacing: { before: 20, after: 20, line: LINE_SPACING },
                children: [run('วันที่  ', { bold: true, size: 36 }), run(f(opts.docDateText), { size: 32 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return [
    topTable,
    new Paragraph({
      spacing: { before: 40, after: 10, line: LINE_SPACING },
      children: [run('ส่วนงาน  ', { bold: true, size: 36 }), run(f(opts.departmentLine), { size: 32 })],
    }),
    docDateRow,
    new Paragraph({
      spacing: { before: 10, after: 60, line: LINE_SPACING },
      children: [run('เรื่อง  ', { bold: true, size: 36 }), run(f(opts.subject), { size: 32 })],
    }),
  ];
}

/**
 * กล่องผู้ลงนามลำดับที่ 1 ฝั่งขวา (ไม่ตกบรรทัด 100%)
 */
function buildRightSignerTable(lines: string[]): Table {
  const leftW = 3987;
  const rightW = CONTENT_WIDTH - leftW; // 5600 DXA (~9.88 cm)
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [leftW, rightW],
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: leftW, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [new Paragraph({ text: '' })],
          }),
          new TableCell({
            width: { size: rightW, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            margins: { top: 20, bottom: 40, left: 20, right: 20 },
            children: lines.map((txt, idx) =>
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: {
                  before: idx === 0 ? 280 : 0,
                  after: idx === lines.length - 1 ? 60 : 0,
                  line: LINE_SPACING,
                },
                children: [run(txt, { size: fitSignerSize(txt, 50) })],
              })
            ),
          }),
        ],
      }),
    ],
  });
}

/**
 * ตารางผู้ลงนาม 2 คอลัมน์แบบปรับสัดส่วนคอลัมน์ซ้าย-ขวา (ซ้าย 4187 / ขวา 5400 DXA)
 * เพื่อให้ชื่อและยศยาวของคณบดีอยู่ครบใน 1 บรรทัดเสมอ ไม่ตกบรรทัด
 */
function buildTwoColSignatureTable(
  leftLines: Array<{
    text: string;
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    indentLeft?: number;
    isSignerName?: boolean;
  }>,
  rightLines: Array<{
    text: string;
    bold?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    indentLeft?: number;
    isSignerName?: boolean;
  }>
): Table {
  const leftW = 4550;
  const rightW = CONTENT_WIDTH - leftW; // 5037 DXA (~8.89 cm — พอดีทั้งข้อความฝั่งซ้ายไม่ตกบรรทัด และชื่อคณบดีฝั่งขวา 1 บรรทัด)

  const makeParagraphs = (lines: typeof leftLines, maxChars: number) =>
    lines.map(
      (l) =>
        new Paragraph({
          alignment: l.align ?? AlignmentType.LEFT,
          keepLines: true,
          indent: l.indentLeft ? { left: l.indentLeft } : undefined,
          spacing: { before: l.spaceBefore ?? 0, after: 0, line: LINE_SPACING },
          children: [
            run(l.text, {
              bold: l.bold,
              size: l.isSignerName ? fitSignerSize(l.text, maxChars) : 32,
            }),
          ],
        })
    );

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [leftW, rightW],
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: leftW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            margins: { top: 40, bottom: 20, left: 20, right: 30 },
            children: makeParagraphs(leftLines, 42),
          }),
          new TableCell({
            width: { size: rightW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            margins: { top: 40, bottom: 20, left: 30, right: 20 },
            children: makeParagraphs(rightLines, 44),
          }),
        ],
      }),
    ],
  });
}

function formatQtyOrBlank(qty: number, useThaiDigits: boolean): string {
  if (!qty || qty <= 0) return '......';
  return formatDigits(formatNumberClean(qty), useThaiDigits);
}

function buildTorSummaryParagraphs(round: ProcurementRoundDTO, useThaiDigits: boolean): Paragraph[] {
  const f = (s: string | number) => formatDigits(s, useThaiDigits);
  const normalizedItems = round.items.map(normalizeItemForDocument);

  const paragraphs: Paragraph[] = [
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 20, line: LINE_SPACING },
      children: [run('รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน', { bold: true, size: 34 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 180, line: LINE_SPACING },
      children: [
        run(
          f(`การจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`),
          { bold: true, size: 34 }
        ),
      ],
    }),
  ];

  normalizedItems.forEach((item, idx) => {
    const no = f(idx + 1);
    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
    let qtySummary = `จำนวน ${formatQtyOrBlank(item.requestedQty, useThaiDigits)} ${item.requestedUnit}`;
    if (hasSubs) {
      const subText = item.subItems!
        .map((s) => `${f(s.label)} จำนวน ${formatQtyOrBlank(s.requestedQty, useThaiDigits)} ${s.requestedUnit}`)
        .join(', ');
      qtySummary = `(${subText})`;
    }
    paragraphs.push(
      new Paragraph({
        spacing: { before: 30, after: 30, line: LINE_SPACING },
        indent: { left: 420, hanging: 420 },
        children: [run(cleanSingleSpace(`${no}. ${f(item.name)} ${qtySummary}`), { size: 32 })],
      })
    );
  });

  return paragraphs;
}

function buildTorDetailTableBlocks(round: ProcurementRoundDTO, useThaiDigits: boolean): (Paragraph | Table)[] {
  const f = (s: string | number) => formatDigits(s, useThaiDigits);
  const normalizedItems = round.items.map(normalizeItemForDocument);
  const colWidths = [960, 2240, 4587, 820, 980]; // sum = 9587 (ลำดับที่/หน่วยนับอยู่บรรทัดเดียวไม่ตก)

  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: ['ลำดับที่', 'รายการ', 'คุณลักษณะเฉพาะของวัสดุ', 'จำนวน', 'หน่วยนับ'].map(
      (label, i) =>
        new TableCell({
          width: { size: colWidths[i], type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 60, right: 60 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run(label, { bold: true, size: 32 })],
            }),
          ],
        })
    ),
  });

  const dataRows = normalizedItems.map((item, idx) => {
    const num = idx + 1;
    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;

    const specParagraphs: Paragraph[] = [];
    if (hasSubs) {
      item.subItems!.forEach((sub, sIdx) => {
        const subPrefix = f(`${num}.${sIdx + 1}`);
        const subText = cleanSingleSpace(
          sub.specDetail ? `${subPrefix} ${f(sub.label)} ${f(sub.specDetail)}` : `${subPrefix} ${f(sub.label)}`
        );
        specParagraphs.push(
          new Paragraph({
            alignment: AlignmentType.THAI_DISTRIBUTE,
            spacing: { before: 20, after: 20, line: LINE_SPACING },
            children: [run(subText, { size: 32 })],
          })
        );
      });
    }
    if (item.specification?.trim()) {
      cleanSingleSpace(item.specification)
        .split('\n')
        .forEach((line) => {
          if (line.trim()) {
            specParagraphs.push(
              new Paragraph({
                alignment: AlignmentType.THAI_DISTRIBUTE,
                spacing: { before: 20, after: 20, line: LINE_SPACING },
                children: [run(f(line.trim()), { size: 32 })],
              })
            );
          }
        });
    }
    if (specParagraphs.length === 0) {
      specParagraphs.push(new Paragraph({ children: [run('-', { size: 32 })] }));
    }

    const qtyParagraphs: Paragraph[] = hasSubs
      ? item.subItems!.map(
          (sub) =>
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 20, after: 20, line: LINE_SPACING },
              children: [run(formatQtyOrBlank(sub.requestedQty, useThaiDigits), { size: 32 })],
            })
        )
      : [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: LINE_SPACING },
            children: [run(formatQtyOrBlank(item.requestedQty, useThaiDigits), { size: 32 })],
          }),
        ];

    const unitParagraphs: Paragraph[] = hasSubs
      ? item.subItems!.map(
          (sub) =>
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 20, after: 20, line: LINE_SPACING },
              children: [run(f(sub.requestedUnit || item.requestedUnit), { size: 32 })],
            })
        )
      : [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { line: LINE_SPACING },
            children: [run(f(item.requestedUnit), { size: 32 })],
          }),
        ];

    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: colWidths[0], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 60, right: 60 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { line: LINE_SPACING },
              children: [run(f(num), { size: 32 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: colWidths[1], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: [
            new Paragraph({
              spacing: { line: LINE_SPACING },
              children: [run(cleanSingleSpace(f(item.name)), { size: 32 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: colWidths[2], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          children: specParagraphs,
        }),
        new TableCell({
          width: { size: colWidths[3], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 60, right: 60 },
          children: qtyParagraphs,
        }),
        new TableCell({
          width: { size: colWidths[4], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 60, right: 60 },
          children: unitParagraphs,
        }),
      ],
    });
  });

  const table = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows],
  });

  return [
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true,
      spacing: { before: 40, after: 20, line: LINE_SPACING },
      children: [run('รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน', { bold: true, size: 34 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true,
      spacing: { before: 0, after: 140, line: LINE_SPACING },
      children: [
        run(
          f(`การจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`),
          { bold: true, size: 34 }
        ),
      ],
    }),
    table,
  ];
}

// ============================================================================
// FILE 1: ขออนุมัติหลักการจัดซื้อ (ว 804) + เอกสารแนบสรุปรายการ + ตาราง TOR
// ============================================================================
export async function generateStep1PrincipleAndTorDocxBlob(
  round: ProcurementRoundDTO,
  sealBytes?: Uint8Array | null
): Promise<Blob> {
  const useThai = round.useThaiDigitsStep12;
  const f = (s: string | number) => formatDigits(s, useThai);
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const budgetText = f(formatNumberClean(round.budgetLimit));
  const budgetBahtText = numberToThaiBahtText(round.budgetLimit);

  const headerBlocks = buildMemoHeaderBlocks({
    sealBytes,
    urgency: round.step1Urgency || '',
    departmentLine: signers.departmentLine,
    docNo: round.step1DocNo || signers.docPrefix,
    docDateText: formatThaiBlankDayMonthYear(round.step1DocDate, useThai),
    subject: `ขออนุมัติหลักการจัดซื้อ${round.materialCategory} (วงเงินเล็กน้อยตาม ว 804)`,
    useThaiDigits: useThai,
  });

  const bodyChildren: (Paragraph | Table)[] = [
    ...headerBlocks,
    new Paragraph({
      spacing: { before: 40, after: 40, line: LINE_SPACING },
      children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { firstLine: 720 },
      spacing: { before: 20, after: 40, line: LINE_SPACING },
      children: [
        run(
          cleanSingleSpace(
            f(
              `${round.reasonText} จึงจำเป็นต้องจัดซื้อ${round.materialCategory}สำหรับใช้ในการเรียนการสอน จำนวน ${round.items.length} รายการ วงเงินงบประมาณ ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) รายละเอียดดังต่อไปนี้`
            )
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { left: 720 },
      spacing: { before: 10, after: 10, line: LINE_SPACING },
      children: [run(cleanSingleSpace(f('1. รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน (ตามเอกสารแนบท้าย)')), { size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { left: 720 },
      spacing: { before: 10, after: 10, line: LINE_SPACING },
      children: [
        run(
          cleanSingleSpace(
            f(
              `2. วงเงินงบประมาณหรือวงเงินที่ประมาณว่าจะซื้อ ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) เบิกจ่ายจาก${round.budgetSource} ประจำปีงบประมาณ พ.ศ. ${round.fiscalYear}`
            )
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { left: 720 },
      spacing: { before: 10, after: 40, line: LINE_SPACING },
      children: [
        run(
          cleanSingleSpace(
            f(
              `3. ราคากลางของพัสดุที่จะซื้อจำนวน ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) (โดยถือว่าวงเงินข้อ 2 เป็นราคากลาง)`
            )
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      indent: { firstLine: 720 },
      spacing: { before: 20, after: 10, line: LINE_SPACING },
      children: [run(cleanSingleSpace(f(`ทั้งนี้ ขอให้ ${borrower.fullName} ${borrower.positionInCenter}`)), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 0, after: 0, line: LINE_SPACING },
      children: [run(f('1) เป็นผู้รับผิดชอบเพื่อให้เป็นผู้ดำเนินการจัดซื้อ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 0, after: 0, line: LINE_SPACING },
      children: [run(f('2) เป็นผู้ยืมเงินสำหรับการจัดซื้อ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 0, after: 40, line: LINE_SPACING },
      children: [run(f('3) เป็นผู้ตรวจรับพัสดุ'), { size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { firstLine: 720 },
      spacing: { before: 10, after: 40, line: LINE_SPACING },
      children: [
        run(
          cleanSingleSpace(
            f(
              `เพื่อให้การบริหารงานพัสดุมีความคล่องตัวและรวดเร็ว เหมาะสมกับวงเงินการจัดซื้อจัดจ้างที่มีมูลค่าเล็กน้อย จึงเห็นควรดำเนินการตาม ${signers.w804RefText}`
            )
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.THAI_DISTRIBUTE,
      indent: { firstLine: 720 },
      spacing: { before: 10, after: 60, line: LINE_SPACING },
      children: [
        run(
          cleanSingleSpace(
            f(
              `จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติหลักการ ให้จัดซื้อ${round.materialCategory}ตามรายการแนบท้าย ภายในวงเงิน ${budgetText} บาท (${budgetBahtText}) และมอบหมายงานคลังและพัสดุ ดำเนินการจัดซื้อตามระเบียบกฎหมายที่เกี่ยวข้องต่อไป`
            )
          ),
          { size: 32 }
        ),
      ],
    }),
    buildRightSignerTable([
      `(${signers.chairName})`,
      signers.chairTitleLine1,
      signers.chairTitleLine2,
    ]),
    buildTwoColSignatureTable(
      [
        { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
        { text: 'เพื่อโปรดพิจารณาอนุมัติและมอบงานคลังและพัสดุ', indentLeft: 240 },
        { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
        { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
      ],
      [
        { text: f('3. อนุมัติ/มอบงานคลังและพัสดุ') },
        { text: ' ' },
        { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
        { text: signers.deanTitle, align: AlignmentType.CENTER },
      ]
    ),
    ...buildTorSummaryParagraphs(round, useThai),
    ...buildTorDetailTableBlocks(round, useThai),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11907, height: 16839 },
            margin: { top: 568, right: 960, bottom: 340, left: 1360 }, // บน 1.0 ซม. / ล่าง 0.6 ซม. ตามต้นฉบับคณะฯ
          },
        },
        children: bodyChildren,
      },
    ],
  });

  return Packer.toBlob(doc);
}

// ============================================================================
// FILE 2: บันทึกข้อความขออนุมัติยืมเงินเพื่อใช้ในการจัดซื้อวัสดุ
// ============================================================================
export async function generateStep2LoanMemoDocxBlob(
  round: ProcurementRoundDTO,
  sealBytes?: Uint8Array | null
): Promise<Blob> {
  const useThai = round.useThaiDigitsStep12;
  const f = (s: string | number) => formatDigits(s, useThai);
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const loanAmount = round.loanAmount ?? round.budgetLimit;
  const loanMoney = f(formatMoney(loanAmount));
  const loanText = numberToThaiBahtText(loanAmount);

  const headerBlocks = buildMemoHeaderBlocks({
    sealBytes,
    urgency: round.step2Urgency || '',
    departmentLine: signers.departmentLine,
    docNo: round.step2DocNo || signers.docPrefix,
    docDateText: formatThaiBlankDayMonthYear(round.step2DocDate, useThai),
    subject: `ขออนุมัติยืมเงินเพื่อใช้ในการจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ`,
    useThaiDigits: useThai,
  });

  const approvalNo = f(round.approvalDocNo || `${signers.docPrefix}........`);
  const approvalDate = formatThaiFullDate(round.approvalDocDate, useThai);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11907, height: 16839 },
            margin: { top: 568, right: 960, bottom: 340, left: 1360 }, // บน 1.0 ซม. / ล่าง 0.6 ซม. ตามต้นฉบับคณะฯ
          },
        },
        children: [
          ...headerBlocks,
          new Paragraph({
            spacing: { before: 80, after: 80, line: LINE_SPACING },
            children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ'), { size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.THAI_DISTRIBUTE,
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 100, line: LINE_SPACING },
            children: [
              run(
                cleanSingleSpace(
                  f(
                    `ตามบันทึกที่ ${approvalNo} ลว. ${approvalDate} คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ ได้อนุมัติให้ดำเนินการจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ โดยมอบหมายให้${borrower.fullName} ${borrower.positionInCenter} ${borrower.centerName} เป็นผู้มีหน้าที่ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพขายพัสดุโดยตรง พร้อมทั้งตรวจรับพัสดุในครั้งนี้ และจัดทำรายงานสรุปผลการจัดซื้อภายใน 3 วันทำการ นับถัดจากวันที่ได้ดำเนินการจัดซื้อ และรวบรวมเอกสารหลักฐานการรับเงิน นั้น`
                  )
                ),
                { size: 32 }
              ),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.THAI_DISTRIBUTE,
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 120, line: LINE_SPACING },
            children: [
              run(
                cleanSingleSpace(
                  f(
                    `เพื่อให้การปฏิบัติตามภารกิจต่างๆ ที่มหาวิทยาลัย หรือคณะพยาบาลศาสตร์มอบหมาย บรรลุตามวัตถุประสงค์ ข้าพเจ้าใคร่ขอยืมเงินรายได้ งบดำเนินงาน เพื่อเป็นค่าใช้จ่ายค่า${round.materialCategory} จำนวน ${round.items.length} รายการ เป็นจำนวนเงิน ${loanMoney} บาท (${loanText}) โดยได้แนบสัญญายืมเงินมาพร้อมนี้แล้ว`
                  )
                ),
                { size: 32 }
              ),
            ],
          }),
          new Paragraph({
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 120, line: LINE_SPACING },
            children: [run('จึงเรียนมาเพื่อโปรดพิจารณา', { size: 32 })],
          }),
          buildRightSignerTable([
            `(${borrower.fullName})`,
            borrower.positionInCenter,
            borrower.centerName,
          ]),
          buildTwoColSignatureTable(
            [
              { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
              { text: '    เพื่อโปรดพิจารณาอนุมัติ' },
              { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 360, isSignerName: true },
              { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
            ],
            [
              { text: f('3. อนุมัติ') },
              { text: ' ' },
              { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 360, isSignerName: true },
              { text: signers.deanTitle, align: AlignmentType.CENTER },
            ]
          ),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

// ============================================================================
// FILE 3: สัญญาการยืมเงิน (แบบ กง.๐๐๖ ด้านหน้า - ด้านหลัง) — จากไฟล์แม่แบบต้นฉบับการเงิน 100%
// ============================================================================

function escapeXmlText(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * คำนวณความกว้างตัวอักษรภาษาไทยเชิงสายตา (ไม่นับสระลอย/วรรณยุกต์ด้านบน-ล่าง)
 * เพื่อปรับความยาวเส้นไข่ปลา (…) ให้พอดีบรรทัดต้นฉบับ ไม่ล้นไปหน้า 2
 */
function thaiVisualWidth(text: string): number {
  let w = 0;
  for (const ch of String(text || '')) {
    const code = ch.charCodeAt(0);
    // Thai combining marks: ั, ิ-ฺ, ็-๎
    if (
      code === 0x0e31 ||
      (code >= 0x0e34 && code <= 0x0e3a) ||
      (code >= 0x0e47 && code <= 0x0e4e)
    ) {
      continue;
    }
    if (ch === '…') w += 1.5;
    else if (ch === '.' || ch === ' ') w += 0.5;
    else w += 1.0;
  }
  return w;
}

function padEllipsisAround(
  value: string,
  targetSlotWidth: number,
  leftRatio = 0.35,
  minSide = 2
): string {
  const clean = cleanSingleSpace(value);
  const valW = thaiVisualWidth(clean);
  const remaining = Math.max(0, targetSlotWidth - valW);
  const totalDots = Math.max(minSide * 2, Math.round(remaining / 1.5));
  const leftDots = Math.max(minSide, Math.round(totalDots * leftRatio));
  const rightDots = Math.max(minSide, totalDots - leftDots);
  return `${'…'.repeat(leftDots)}${clean}${'…'.repeat(rightDots)}`;
}

export interface Kong006TemplateFields {
  FORM_CODE: string;
  PAGE_1: string;
  PAGE_2: string;
  LINE_SUBMIT_TO: string;
  LINE_BORROWER_NAME_POS: string;
  LINE_BORROWER_AFFIL: string;
  LINE_CONTACT_INFO: string;
  LINE_LOAN_SOURCE: string;
  LINE_LOAN_PURPOSE: string;
  LINE_ITEM_DESC: string;
  LINE_ITEM_WORDS: string;
  LOAN_MONEY: string;
  LINE_VERIFY_AMOUNT: string;
  LINE_WORDS_PAREN: string;
  LINE_APPROVE_AMOUNT: string;
  LINE_RECEIPT_AMOUNT: string;
  NOTE_1_BODY: string;
  NOTE_2: string;
  NOTE_3: string;
  NOTE_4: string;
  PRINT_COPIES: string;
}

/**
 * สร้างข้อความแต่ละบรรทัดของแบบ กง.006 ให้ตรงแพตเทิร์นต้นฉบับการเงิน 100%
 * - คงเส้นไข่ปลา (…) และปรับความยาวอัตโนมัติให้อยู่ครบ 1 หน้าเสมอ
 * - ช่อง "เลขที่" และ "วันครบกำหนด" มุมขวาบน และใต้ "ลงชื่อ...ผู้ยืม" คงว่างตามต้นฉบับเสมอ
 * - แปลงเลขไทย/อารบิกตามสวิตช์รอบจัดซื้อ (ยกเว้นเบอร์โทรศัพท์คงอารบิกตามต้นฉบับ)
 */
export function buildKong006Fields(round: ProcurementRoundDTO): Kong006TemplateFields {
  const useThai = round.useThaiDigitsStep12;
  const f = (s: string | number) => formatDigits(s, useThai);
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const normalizedCount = round.items.length;
  const loanAmount = round.loanAmount ?? round.budgetLimit;
  const loanMoney = f(formatMoney(loanAmount));
  const loanText = numberToThaiBahtText(loanAmount);

  const hasBorrower = Boolean(round.borrowerSnapshot?.fullName?.trim());
  const nameVal = hasBorrower ? cleanSingleSpace(borrower.fullName) : '…………………';
  const posVal = hasBorrower
    ? cleanSingleSpace(borrower.officialPosition || borrower.positionInCenter || '')
    : '……………………………';
  const affVal = cleanSingleSpace(borrower.affiliation || 'คณะพยาบาลศาสตร์');
  const provVal = cleanSingleSpace(borrower.province || 'กรุงเทพมหานคร');
  // เบอร์โทรศัพท์คงเป็นเลขอารบิกตามต้นฉบับ
  const phoneVal = cleanSingleSpace(borrower.phone || '') || '………………';
  const emailVal = cleanSingleSpace(borrower.email || '') || '……………………';

  // บรรทัดที่ 1 (ย่อหน้า): ข้าพเจ้า…[ชื่อ]…ตำแหน่ง…[ตำแหน่ง]… (ปรับไข่ปลาให้จบใน 1 บรรทัด)
  const nameW = thaiVisualWidth(nameVal);
  const posW = thaiVisualWidth(posVal);
  const line1FixedW = 11; // ข้าพเจ้า (6) + ตำแหน่ง (5)
  const line1FreeW = Math.max(0, 75 - line1FixedW - nameW - posW);
  const line1TotalDots = Math.max(4, Math.round(line1FreeW / 1.5));
  const nameLeftDots = Math.max(1, Math.min(3, Math.round(line1TotalDots * 0.18)));
  const nameRightDots = Math.max(1, Math.min(3, Math.round(line1TotalDots * 0.18)));
  const posLeftDots = Math.max(1, Math.min(3, Math.round(line1TotalDots * 0.18)));
  const posRightDots = Math.max(1, line1TotalDots - nameLeftDots - nameRightDots - posLeftDots);
  const lineBorrowerNamePos = `ข้าพเจ้า${'…'.repeat(nameLeftDots)}${nameVal}${'…'.repeat(nameRightDots)}ตำแหน่ง${'…'.repeat(posLeftDots)}${posVal}${'…'.repeat(posRightDots)}`;

  // บรรทัดที่ 2 (ชิดซ้าย ขึ้นบรรทัดใหม่เสมอ): สังกัด……[สังกัด]……จังหวัด……[จังหวัด]……
  const affSlot = padEllipsisAround(affVal, 38, 0.2, 2);
  const provSlot = padEllipsisAround(provVal, 33, 0.25, 2);
  const lineBorrowerAffil = `สังกัด${affSlot}จังหวัด${provSlot}`;

  const sourceYearText = cleanSingleSpace(f(`${signers.defaultLoanSourceTemplate} ${round.fiscalYear}`));
  const purposeText = cleanSingleSpace(f(`จัดซื้อ${round.materialCategory} จำนวน ${normalizedCount} รายการ`));

  return {
    FORM_CODE: f('แบบ กง.006'),
    PAGE_1: f('1'),
    PAGE_2: f('2'),
    LINE_SUBMIT_TO: `ยื่นต่อ${padEllipsisAround(affVal, 52, 0.35, 3)}`,
    LINE_BORROWER_NAME_POS: lineBorrowerNamePos,
    LINE_BORROWER_AFFIL: lineBorrowerAffil,
    LINE_CONTACT_INFO: `เบอร์โทรศัพท์ (ที่ติดต่อได้) ${padEllipsisAround(phoneVal, 22, 0.25, 2)}E-mail${padEllipsisAround(emailVal, 26, 0.25, 2)}`,
    LINE_LOAN_SOURCE: `มีความประสงค์ขอยืมเงินจาก${padEllipsisAround(sourceYearText, 62, 0.15, 2)}`,
    LINE_LOAN_PURPOSE: `เพื่อเป็นค่าใช้จ่ายในการ${padEllipsisAround(purposeText, 48, 0.28, 2)}ดังรายละเอียดต่อไปนี้`,
    LINE_ITEM_DESC: cleanSingleSpace(
      f(`ค่าใช้จ่ายในการจัดซื้อ${round.materialCategory} จำนวน ${normalizedCount} รายการ`)
    ),
    LINE_ITEM_WORDS: `(ตัวอักษร)${padEllipsisAround(loanText, 41, 0.45, 2)}รวมเงิน (บาท)`,
    LOAN_MONEY: loanMoney,
    LINE_VERIFY_AMOUNT: `ได้ตรวจสอบแล้วเห็นสมควรอนุมัติให้ยืมตามใบยืมฉบับนี้ได้ จำนวน${padEllipsisAround(loanMoney, 26, 0.45, 2)}บาท`,
    LINE_WORDS_PAREN: `(${padEllipsisAround(loanText, 37, 0.35, 3)})`,
    LINE_APPROVE_AMOUNT: `อนุมัติให้ยืมตามเงื่อนไขข้างต้นได้ เป็นเงิน${padEllipsisAround(loanMoney, 40, 0.4, 2)}บาท`,
    LINE_RECEIPT_AMOUNT: `ได้รับเงินยืมจำนวน${padEllipsisAround(loanMoney, 20, 0.45, 2)}บาท (${padEllipsisAround(loanText, 35, 0.4, 2)})`,
    NOTE_1_BODY: f('(1) ยื่นต่อ ผู้อำนวยการกองคลัง หัวหน้างานคลัง หัวหน้าแผนกคลัง หรือตำแหน่งอื่นใดที่ปฏิบัติงานเช่นเดียวกันแล้วแต่กรณี'),
    NOTE_2: f('(2) ให้ระบุชื่อส่วนงานหรือหน่วยงานที่จ่ายเงินยืม'),
    NOTE_3: f('(3) ระบุวัตถุประสงค์ที่จะนำเงินยืมไปใช้จ่าย'),
    NOTE_4: f('(4) เสนอต่อผู้มีอำนาจอนุมัติ'),
    PRINT_COPIES: f('พิมพ์ 3 ชุด'),
  };
}

export async function generateStep2Kong006DocxBlob(round: ProcurementRoundDTO): Promise<Blob> {
  const fields = buildKong006Fields(round);
  const res = await fetch('/templates/kong006-template.docx');
  if (!res.ok) {
    throw new Error('ไม่สามารถโหลดไฟล์แม่แบบสัญญาการยืมเงิน (แบบ กง.006) ได้');
  }
  const templateBuffer = await res.arrayBuffer();
  const zip = await JSZip.loadAsync(templateBuffer);

  const patchXmlFile = async (xmlPath: string) => {
    const file = zip.file(xmlPath);
    if (!file) return;
    let xml = await file.async('string');
    for (const [key, val] of Object.entries(fields)) {
      const token = `{{${key}}}`;
      if (xml.includes(token)) {
        xml = xml.split(token).join(escapeXmlText(val));
      }
    }
    zip.file(xmlPath, xml);
  };

  await Promise.all([
    patchXmlFile('word/document.xml'),
    patchXmlFile('word/header1.xml'),
    patchXmlFile('word/header2.xml'),
  ]);

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
  });
}

// ============================================================================
// FILE 4: รายงานสรุปผลการซื้อ + บันทึกขอเบิกส่งใช้คืนเงินยืม + ใบสำคัญรับเงิน
// ============================================================================
export type Step3DocPart = 'ALL' | 'SUMMARY' | 'SETTLEMENT' | 'RECEIPT';

export async function generateStep3SettlementBundleDocxBlob(
  round: ProcurementRoundDTO,
  sealBytes?: Uint8Array | null,
  partMode: Step3DocPart = 'ALL'
): Promise<Blob> {
  const useThai = round.useThaiDigitsStep3;
  const f = (s: string | number) => formatDigits(s, useThai);
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);

  const normalizedAll = round.items.map(normalizeItemForDocument);
  const purchasedItems = normalizedAll.filter((it) => it.isPurchased);
  const purchasedCount = countPurchasedItems(normalizedAll);
  const totalActual = Math.round(
    purchasedItems.reduce((sum, it) => sum + computeRoundItemTotals(it).total, 0) * 100
  ) / 100;
  const loanAmount = round.loanAmount ?? round.budgetLimit;
  const cashReturn =
    round.cashReturnAmount !== undefined && round.cashReturnAmount !== null
      ? round.cashReturnAmount
      : Math.max(0, Math.round((loanAmount - totalActual) * 100) / 100);

  const vendors = getEffectiveVendorInvoices(round);
  const uniqueVendorNames = getUniqueVendorNames(vendors);
  const invoiceAnalysis = analyzeVendorInvoiceDates(vendors, round.purchaseDate);
  const approvalNo = f(round.approvalDocNo || `${signers.docPrefix}........`);
  const approvalDate = formatThaiFullDate(round.approvalDocDate, useThai);
  const contractNo = f(round.loanContractNo || '........................');
  const contractDate = formatThaiFullDate(round.loanContractDate, useThai);
  const deliveryDateStr = formatThaiFullDate(
    round.deliveryDate || invoiceAnalysis.commonDateIso || round.purchaseDate,
    useThai
  );
  const step3DateBlankDay = formatThaiBlankDayMonthYear(round.step3DocDate, useThai);

  const children: (Paragraph | Table)[] = [];

  if (partMode === 'ALL' || partMode === 'SUMMARY') {
    children.push(
      ...buildMemoHeaderBlocks({
        sealBytes,
        urgency: round.step3Urgency || '',
        departmentLine: signers.departmentLine,
        docNo: round.step3DocNo || signers.docPrefix,
        docDateText: step3DateBlankDay,
        subject: `รายงานสรุปผลการซื้อวัสดุ จำนวน ${purchasedCount} รายการ โดยวิธีเฉพาะเจาะจง`,
        useThaiDigits: useThai,
      }),
      new Paragraph({
        spacing: { before: 100, after: 80, line: LINE_SPACING },
        children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.THAI_DISTRIBUTE,
        indent: { firstLine: 720 },
        spacing: { before: 30, after: 80, line: LINE_SPACING },
        children: [
          run(
            cleanSingleSpace(
              f(
                `ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง ได้รับอนุมัติให้ดำเนินการซื้อ${round.materialCategory} จำนวน ${normalizedAll.length} รายการ ตามบันทึกที่ ${approvalNo} ลงวันที่ ${approvalDate} โดยวิธีเฉพาะเจาะจง ตาม${signers.w804ShortRefText} นั้น`
              )
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.THAI_DISTRIBUTE,
        indent: { firstLine: 720 },
        spacing: { before: 20, after: 80, line: LINE_SPACING },
        children: [
          run(
            cleanSingleSpace(
              'ผู้รับผิดชอบได้ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพโดยตรง เรียบร้อยแล้ว จึงขอรายงานสรุปผลการจัดซื้อวัสดุตามรายละเอียดดังต่อไปนี้'
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { left: 720 },
        spacing: { before: 30, after: 20, line: LINE_SPACING },
        children: [run(f('1. ชื่อผู้ประกอบการ'), { bold: true, size: 32 })],
      })
    );

    if (uniqueVendorNames.length > 0) {
      uniqueVendorNames.forEach((vName, idx) => {
        children.push(
          new Paragraph({
            indent: { left: 1080 },
            spacing: { before: 10, after: 10, line: LINE_SPACING },
            children: [run(f(`1.${idx + 1} ${vName}`), { size: 32 })],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          indent: { left: 1080 },
          spacing: { line: LINE_SPACING },
          children: [run(f('1.1 ..........................................................'), { size: 32 })],
        })
      );
    }

    children.push(
      new Paragraph({
        indent: { left: 720 },
        keepNext: true,
        spacing: { before: 60, after: 80, line: LINE_SPACING },
        children: [run(f('2. รายการ จำนวน และจำนวนเงินที่ได้จัดซื้อ'), { bold: true, size: 32 })],
      })
    );

    const pCols = [880, 3107, 700, 750, 1050, 1250, 1850]; // sum = 9587
    const pHeader = new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: ['ลำดับที่', 'รายการจัดซื้อ', 'จำนวน', 'หน่วย', 'ราคาต่อหน่วย', 'จำนวนเงิน (บาท)', 'หมายเหตุ'].map(
        (h, i) =>
          new TableCell({
            width: { size: pCols[i], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            borders: CELL_BORDERS,
            margins: { top: 60, bottom: 60, left: 50, right: 50 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run(h, { bold: true, size: 30 })],
              }),
            ],
          })
      ),
    });

    const pRows = purchasedItems.map((item, pIdx) => {
      const displayNo = pIdx + 1;
      const activeSubs =
        Array.isArray(item.subItems) && item.subItems.filter((s) => s.isPurchased !== false).length > 1
          ? item.subItems.filter((s) => s.isPurchased !== false)
          : [];
      const hasSubs = activeSubs.length > 1;

      const nameParas: Paragraph[] = [
        new Paragraph({ spacing: { line: LINE_SPACING }, children: [run(cleanSingleSpace(f(item.name)), { size: 30 })] }),
      ];
      if (hasSubs) {
        activeSubs.forEach((s, sIdx) => {
          const rawSubReceipt = (s.receiptName || '').trim();
          const subReceipt =
            rawSubReceipt && rawSubReceipt !== (s.label || '').trim()
              ? formatReceiptNameWithParens(rawSubReceipt)
              : '';
          const subLine = subReceipt
            ? `${displayNo}.${sIdx + 1} ${s.label} ${subReceipt}`
            : `${displayNo}.${sIdx + 1} ${s.label}`;
          nameParas.push(
            new Paragraph({
              spacing: { before: 15, line: LINE_SPACING },
              children: [run(cleanSingleSpace(f(subLine)), { size: 30 })],
            })
          );
        });
      } else if (item.receiptName?.trim()) {
        nameParas.push(
          new Paragraph({
            spacing: { before: 10, line: LINE_SPACING },
            children: [run(cleanSingleSpace(f(formatReceiptNameWithParens(item.receiptName))), { size: 30 })],
          })
        );
      }

      const qtyParas = hasSubs
        ? [
            new Paragraph({ children: [run(' ', { size: 30 })] }),
            ...activeSubs.map(
              (s) =>
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run(f(formatNumberClean(Number(s.actualQty ?? s.requestedQty) || 0)), { size: 30 })],
                })
            ),
          ]
        : [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run(f(formatNumberClean(Number(item.actualQty ?? item.requestedQty) || 0)), { size: 30 })],
            }),
          ];

      const unitParas = hasSubs
        ? [
            new Paragraph({ children: [run(' ', { size: 30 })] }),
            ...activeSubs.map(
              (s) =>
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run(f(s.actualUnit || s.requestedUnit || item.requestedUnit), { size: 30 })],
                })
            ),
          ]
        : [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run(f(item.actualUnit || item.requestedUnit), { size: 30 })],
            }),
          ];

      const priceParas = hasSubs
        ? [
            new Paragraph({ children: [run(' ', { size: 30 })] }),
            ...activeSubs.map(
              (s) =>
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run(f(formatMoney(Number(s.unitPrice) || 0)), { size: 30 })],
                })
            ),
          ]
        : [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [run(f(formatMoney(Number(item.unitPrice) || 0)), { size: 30 })],
            }),
          ];

      const totalParas = hasSubs
        ? [
            new Paragraph({ children: [run(' ', { size: 30 })] }),
            ...activeSubs.map((s) => {
              const q = Number(s.actualQty ?? s.requestedQty) || 0;
              const p = Number(s.unitPrice) || 0;
              const lt = s.lineTotal && s.lineTotal > 0 ? s.lineTotal : Math.round(q * p * 100) / 100;
              return new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [run(f(formatMoney(lt)), { size: 30 })],
              });
            }),
          ]
        : [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [run(f(formatMoney(computeRoundItemTotals(item).total)), { size: 30 })],
            }),
          ];

      const vendorLabel = hasSubs
        ? activeSubs[0]?.vendorName || item.vendorName || ''
        : item.vendorName || '';

      return new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: pCols[0], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run(f(displayNo), { size: 30 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: pCols[1], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 60, right: 60 },
            children: nameParas,
          }),
          new TableCell({
            width: { size: pCols[2], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
            children: qtyParas,
          }),
          new TableCell({
            width: { size: pCols[3], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
            children: unitParas,
          }),
          new TableCell({
            width: { size: pCols[4], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 50 },
            children: priceParas,
          }),
          new TableCell({
            width: { size: pCols[5], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 50 },
            children: totalParas,
          }),
          new TableCell({
            width: { size: pCols[6], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 50, right: 50 },
            children: [
              new Paragraph({
                children: [run(f(vendorLabel), { size: 28 })],
              }),
            ],
          }),
        ],
      });
    });

    const totalRow = new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: pCols[0], type: WidthType.DXA },
          borders: CELL_BORDERS,
          children: [new Paragraph({ children: [run('', { size: 30 })] })],
        }),
        new TableCell({
          columnSpan: 4,
          width: { size: pCols[1] + pCols[2] + pCols[3] + pCols[4], type: WidthType.DXA },
          borders: CELL_BORDERS,
          margins: { top: 60, bottom: 60, left: 80, right: 80 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                run(`รวมเป็นเงิน (${numberToThaiBahtText(totalActual)})`, { bold: true, size: 30 }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run('ได้รวมภาษีมูลค่าเพิ่มและค่าใช้จ่ายทั้งปวงไว้ด้วยแล้ว', { size: 28 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: pCols[5], type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          borders: CELL_BORDERS,
          margins: { top: 60, bottom: 60, left: 40, right: 50 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [run(f(formatMoney(totalActual)), { bold: true, size: 32 })],
            }),
          ],
        }),
        new TableCell({
          width: { size: pCols[6], type: WidthType.DXA },
          borders: CELL_BORDERS,
          children: [new Paragraph({ children: [run('', { size: 30 })] })],
        }),
      ],
    });

    const invoiceReferenceClause = (() => {
      if (invoiceAnalysis.entries.length === 0) {
        return `เลขที่ ........................ ลงวันที่ ${formatThaiFullDate(round.purchaseDate, useThai)}`;
      }
      if (invoiceAnalysis.hasMultipleDates) {
        return invoiceAnalysis.entries
          .map((e) => {
            const no = e.invoiceNo ? f(e.invoiceNo) : '....................';
            const dt = formatThaiFullDate(e.effectiveDateIso, useThai);
            return e.vendorName ? `เลขที่ ${no} (${e.vendorName}) ลงวันที่ ${dt}` : `เลขที่ ${no} ลงวันที่ ${dt}`;
          })
          .join(', ');
      }
      const list = invoiceAnalysis.entries
        .map((e) => {
          const no = e.invoiceNo ? f(e.invoiceNo) : '....................';
          return e.vendorName ? `${no} (${e.vendorName})` : no;
        })
        .join(', ');
      return `เลขที่ ${list} ลงวันที่ ${formatThaiFullDate(invoiceAnalysis.commonDateIso, useThai)}`;
    })();

    children.push(
      new Table({
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: pCols,
        rows: [pHeader, ...pRows, totalRow],
      }),
      new Paragraph({
        alignment: AlignmentType.THAI_DISTRIBUTE,
        indent: { firstLine: 720 },
        spacing: { before: 140, after: 100, line: LINE_SPACING },
        children: [
          run(
            cleanSingleSpace(
              f(
                `การจัดซื้อครั้งนี้ ไม่เกินวงเงินที่ประมาณไว้และเห็นว่าเป็นราคาที่เหมาะสม และได้ใช้เงินยืมตามสัญญาเลขที่ ${contractNo} ลงวันที่ ${contractDate} ชำระให้แก่ผู้ขายเรียบร้อยแล้ว หลักฐานการชำระเงิน/ใบกำกับภาษี ${invoiceReferenceClause} และได้ส่งมอบพัสดุไว้ครบถ้วน ถูกต้องแล้ว เมื่อวันที่ ${deliveryDateStr}`
              )
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 30, after: 100, line: LINE_SPACING },
        children: [run('จึงเรียนมาเพื่อโปรดทราบ', { size: 32 })],
      }),
      buildRightSignerTable([
        `(${borrower.fullName})`,
        borrower.positionInCenter,
        borrower.centerName,
      ]),
      buildTwoColSignatureTable(
        [
          { text: f('2. เรียน งานคลังและพัสดุ') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.chairName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
          { text: signers.chairTitleLine1, align: AlignmentType.CENTER },
          { text: signers.chairTitleLine2, align: AlignmentType.CENTER },
        ],
        [
          { text: f('3. เรียน หัวหน้าสำนักงานเลขานุการ ฯ') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.supplyOfficerName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
          { text: signers.supplyOfficerTitle, align: AlignmentType.CENTER },
        ]
      ),
      buildTwoColSignatureTable(
        [
          { text: f('4. เรียน คณบดีคณะพยาบาลศาสตร์') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
          { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
        ],
        [
          { text: f('5. ทราบตาม 1.') },
          { text: ' ' },
          { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 320, isSignerName: true },
          { text: signers.deanTitle, align: AlignmentType.CENTER },
        ]
      )
    );
  }

  if (partMode === 'ALL' || partMode === 'SETTLEMENT') {
    if (children.length > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const cashReturnClause =
      cashReturn > 0
        ? ` และคืนเงินสดตามใบเสร็จเล่มที่ ${f(round.cashReturnReceiptBook || '........')} เลขที่ ${f(round.cashReturnReceiptNo || '........')} จำนวน ${f(formatMoney(cashReturn))} บาท (${numberToThaiBahtText(cashReturn)})`
        : '';

    children.push(
      ...buildMemoHeaderBlocks({
        sealBytes,
        urgency: round.step3Urgency || '',
        departmentLine: signers.departmentLine,
        docNo: round.step3DocNo || signers.docPrefix,
        docDateText: step3DateBlankDay,
        subject: `ขออนุมัติเบิกเงินเพื่อส่งใช้คืนเงินยืม ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท (แบบ กง.006 (พิเศษ)) เลขที่ ${contractNo}`,
        useThaiDigits: useThai,
      }),
      new Paragraph({
        spacing: { before: 100, after: 100, line: LINE_SPACING },
        children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.THAI_DISTRIBUTE,
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 100, line: LINE_SPACING },
        children: [
          run(
            cleanSingleSpace(
              f(
                `ตามที่ข้าพเจ้าได้ขออนุมัติยืมเงินตามสัญญาการยืมเงิน เพื่อใช้เป็นค่าวัสดุจำนวน ${normalizedAll.length} รายการ จำนวน ${formatMoney(loanAmount)} บาท (${numberToThaiBahtText(loanAmount)}) ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท เลขที่ ${contractNo} ลงวันที่ ${contractDate} โดยใช้เงินสำรองจ่ายจากเงินรายได้ส่วนงาน นั้น`
              )
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.THAI_DISTRIBUTE,
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 120, line: LINE_SPACING },
        children: [
          run(
            cleanSingleSpace(
              f(
                `บัดนี้ ได้มีการจัดซื้อวัสดุ จำนวน ${purchasedCount} รายการ แล้ว จึงขอส่งใช้คืนเงินยืม จำนวน ${formatMoney(totalActual)} บาท (${numberToThaiBahtText(totalActual)}) ตามใบสำคัญรับเงินดังแนบ${cashReturnClause}`
              )
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 120, line: LINE_SPACING },
        children: [run('จึงเรียนมาเพื่อโปรดพิจารณา', { size: 32 })],
      }),
      buildRightSignerTable([
        `(${borrower.fullName})`,
        borrower.positionInCenter,
        borrower.centerName,
      ]),
      buildTwoColSignatureTable(
        [
          { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบ/อนุมัติ ตาม 1.') },
          { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 360, isSignerName: true },
          { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
        ],
        [
          { text: f('3. ทราบ/อนุมัติ ตาม 1.') },
          { text: ' ' },
          { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 360, isSignerName: true },
          { text: signers.deanTitle, align: AlignmentType.CENTER },
        ]
      )
    );
  }

  if (partMode === 'ALL' || partMode === 'RECEIPT') {
    if (children.length > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const padUnderline = (text: string, targetChars: number, leftRatio = 0.25): string => {
      const clean = cleanSingleSpace(text);
      const w = thaiVisualWidth(clean);
      const padTotal = Math.max(4, Math.round((targetChars - w) * 1.6));
      const leftPad = Math.max(2, Math.round(padTotal * leftRatio));
      const rightPad = Math.max(2, padTotal - leftPad);
      return `${'\u00A0'.repeat(leftPad)}${clean}${'\u00A0'.repeat(rightPad)}`;
    };

    const rCol0 = 7369;
    const rCol1 = 1982;
    const rTableWidth = rCol0 + rCol1; // 9351 DXA ตามแบบฟอร์มต้นฉบับการเงิน

    const receiptTable = new Table({
      width: { size: rTableWidth, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [rCol0, rCol1],
      rows: [
        new TableRow({
          tableHeader: true,
          cantSplit: true,
          height: { value: 710, rule: 'atLeast' },
          children: [
            new TableCell({
              width: { size: rCol0, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run('รายการ', { bold: true, size: 32 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: rCol1, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0, line: LINE_SPACING },
                  children: [run('จำนวนเงิน', { bold: true, size: 32 })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0, line: LINE_SPACING },
                  children: [run('(บาท)', { bold: true, size: 32 })],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: rCol0, type: WidthType.DXA },
              verticalAlign: VerticalAlign.TOP,
              borders: CELL_BORDERS,
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0, line: 276 },
                  children: [run(cleanSingleSpace(round.materialCategory), { size: 32 })],
                }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
                new Paragraph({
                  spacing: { before: 0, after: 0, line: 276 },
                  children: [run(cleanSingleSpace(f(`สัญญายืมเงินเลขที่ ${contractNo}`)), { size: 32 })],
                }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
                new Paragraph({ spacing: { before: 0, after: 0, line: 276 }, children: [run('', { size: 32 })] }),
              ],
            }),
            new TableCell({
              width: { size: rCol1, type: WidthType.DXA },
              verticalAlign: VerticalAlign.TOP,
              borders: CELL_BORDERS,
              margins: { top: 120, bottom: 120, left: 80, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { before: 0, after: 0, line: 276 },
                  children: [run(f(formatMoney(totalActual)), { size: 32 })],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          height: { value: 585, rule: 'atLeast' },
          children: [
            new TableCell({
              width: { size: rCol0, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run('รวมเป็นเงิน', { size: 32 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: rCol1, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 80, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run(f(formatMoney(totalActual)), { size: 32 })],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    const receiptSignerTable = new Table({
      width: { size: rTableWidth, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [4351, 5000],
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 4351, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [new Paragraph({ text: '' })],
            }),
            new TableCell({
              width: { size: 5000, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [
                new Paragraph({
                  spacing: { before: 360, after: 0, line: 276 },
                  children: [
                    run('(ลงชื่อ) ', { size: 32 }),
                    run('\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0ส่งใช้คืนเงินยืม\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0', { size: 32, underline: true }),
                    run(' ผู้รับเงิน', { size: 32 }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 560, after: 40, line: 276 },
                  children: [
                    run('(ลงชื่อ) ', { size: 32 }),
                    run('\u00A0'.repeat(28), { size: 32, underline: true }),
                    run(' ผู้จ่ายเงิน', { size: 32 }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0, line: 276 },
                  children: [run(`(${cleanSingleSpace(borrower.fullName)})`, { size: fitSignerSize(`(${borrower.fullName})`, 46) })],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    const bAddrNo = cleanSingleSpace(borrower.addressNo || '');
    const bSubdist = cleanSingleSpace(borrower.subdistrict || '');
    const bDist = cleanSingleSpace(borrower.district || '');
    const bProv = cleanSingleSpace(borrower.addressProvince || '');
    const totalWords = numberToThaiBahtText(totalActual);

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 80, after: 220 },
        children: [run('ใบสำคัญรับเงิน', { bold: true, size: 36 })],
      }),
      new Paragraph({
        indent: { left: 4536 },
        spacing: { before: 20, after: 80, line: 276 },
        children: [
          run('วันที่', { size: 32 }),
          run('\u00A0'.repeat(11), { size: 32, underline: true }),
          run('เดือน', { size: 32 }),
          run('\u00A0'.repeat(22), { size: 32, underline: true }),
          run('พ.ศ.', { size: 32 }),
          run('\u00A0'.repeat(10), { size: 32, underline: true }),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 1134 },
        spacing: { before: 20, after: 40, line: 276 },
        children: [
          run('ข้าพเจ้า', { size: 32 }),
          run(padUnderline(borrower.fullName, 36, 0.35), { size: 32, underline: true }),
          run('อยู่บ้านเลขที่', { size: 32 }),
          run(bAddrNo ? padUnderline(f(bAddrNo), 16, 0.3) : '\u00A0'.repeat(22), { size: 32, underline: true }),
        ],
      }),
      new Paragraph({
        spacing: { before: 20, after: 40, line: 276 },
        children: [
          run('ตำบล/แขวง', { size: 32 }),
          run(bSubdist ? padUnderline(bSubdist, 20, 0.25) : '\u00A0'.repeat(24), { size: 32, underline: true }),
          run('อำเภอ/เขต', { size: 32 }),
          run(bDist ? padUnderline(bDist, 20, 0.25) : '\u00A0'.repeat(24), { size: 32, underline: true }),
          run('จังหวัด', { size: 32 }),
          run(bProv ? padUnderline(bProv, 16, 0.3) : '\u00A0'.repeat(20), { size: 32, underline: true }),
        ],
      }),
      new Paragraph({
        spacing: { before: 20, after: 200, line: 276 },
        children: [
          run('ได้รับเงินจาก', { size: 32 }),
          run('\u00A0\u00A0\u00A0\u00A0คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0', { size: 32, underline: true }),
          run('ดังรายการต่อไปนี้', { size: 32 }),
        ],
      }),
      receiptTable,
      new Paragraph({
        spacing: { before: 220, after: 120, line: 276 },
        children: [
          run('จำนวนเงิน (ตัวอักษร)\u00A0\u00A0\u00A0\u00A0', { size: 32 }),
          run(padUnderline(totalWords, 54, 0.12), { size: 32, underline: true }),
        ],
      }),
      receiptSignerTable
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11907, height: 16839 },
            margin: { top: 720, right: 960, bottom: 720, left: 1360 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
