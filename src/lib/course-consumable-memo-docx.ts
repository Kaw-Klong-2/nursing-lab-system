import {
  AlignmentType,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  TabStopType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import ExcelJS from 'exceljs';
import {
  cleanAcSingleSpace,
  formatDigits,
  type MemoUrgencyLevel,
} from '@/lib/ac-memo-docx';
import { formatTermName } from '@/lib/academicTerm';
import { escapeHtml } from '@/lib/html-escape';
import { getDocumentProvenanceMeta } from '@/lib/platform-integrity';
import { numberToThaiBahtText } from '@/lib/procurement-types';

export interface CourseConsumableItemRow {
  code: string;
  name: string;
  unit: string;
  totalQuantity: number;
  totalCost: number;
}

export interface CourseConsumableSummaryCourse {
  id: string;
  code: string;
  name: string;
  semester: string;
  academicYear: string;
  instructorName?: string;
  studentCount?: number;
  totalExpense: number;
  itemsUsed: CourseConsumableItemRow[];
}

export interface CourseConsumableMemoConfig {
  departmentLine: string;
  docNumberPrefix: string;
  docNumberSuffix: string;
  urgencyLevel: MemoUrgencyLevel;
  subjectPrefix: string;
  recipient1: string;
  paragraph1Prefix: string;
  paragraph2Prefix: string;
  paragraph2AttachmentNote: string;
  donationNoteText: string;
  paragraph2TotalPrefix: string;
  closingText: string;
  signer1Name: string;
  signer1Title: string;
  signer2Recipient: string;
  signer2Through: string;
  signer2Note: string;
  signer2Name: string;
  signer2Title: string;
  signer3Recipient: string;
  signer3Note: string;
  signer3Name: string;
  signer3Title: string;
  signer4Action: string;
  signer4Name: string;
  signer4Title: string;
  showSignatureBorders: boolean;
  /** ตัวบันทึกข้อความ: ค่าเริ่มต้นเป็นเลขไทยทั้งหมด */
  useThaiDigitsMemo: boolean;
  /** เอกสารแนบตารางรายงานแต่ละรายวิชา: ค่าเริ่มต้นคงเป็นเลขอารบิก (เปลี่ยนเป็นเลขไทยได้) */
  useThaiDigitsAttachment: boolean;
}

export const DEFAULT_COURSE_CONSUMABLE_MEMO_CONFIG: CourseConsumableMemoConfig = {
  departmentLine: 'คณะพยาบาลศาสตร์ สำนักงานเลขานุการ โทร. ๐๒-๙๔๒-๘๒๐๐-๔๕ ต่อ ๖๑๒๐๖๕',
  docNumberPrefix: 'อว ๖๕๐๑.๓๘/',
  docNumberSuffix: '',
  urgencyLevel: '',
  subjectPrefix: 'รายงานสรุปการใช้วัสดุสิ้นเปลือง',
  recipient1: 'ประธานคณะกรรมการศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง',
  paragraph1Prefix:
    'ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง ได้ดำเนินการให้บริการการเรียนการสอน การฝึกปฏิบัติด้วยตนเองของนิสิตพยาบาลศาสตร์ ในรายวิชา',
  paragraph2Prefix:
    'ในการนี้ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง จึงขอส่งรายงานสรุปการใช้วัสดุสิ้นเปลือง ประจำ',
  paragraph2AttachmentNote: 'ดังรายละเอียดตามเอกสารแนบ',
  donationNoteText: 'ทั้งนี้ รายการวัสดุที่ไม่คิดมูลค่าเป็นวัสดุที่ได้รับการสนับสนุนจากการบริจาค',
  paragraph2TotalPrefix: 'โดยมีมูลค่ารวมของวัสดุสิ้นเปลืองที่ใช้ไปทั้งสิ้น',
  closingText: 'จึงเรียนมาเพื่อโปรดทราบ',
  signer1Name: '(นายณัฐกุล บำรุงราษฎร์)',
  signer1Title: 'นักวิทยาศาสตร์ ประจำห้องปฏิบัติการ ฯ',
  signer2Recipient: 'คณบดีคณะพยาบาลศาสตร์',
  signer2Through: 'ผ่านหัวหน้าสำนักงานเลขานุการ ฯ',
  signer2Note: 'เพื่อโปรดทราบตาม ๑.',
  signer2Name: '(ผู้ช่วยศาสตราจารย์ รรฤณ แสงแก้ว)',
  signer2Title: 'ประธานคณะกรรมการ ฯ',
  signer3Recipient: 'คณบดีคณะพยาบาลศาสตร์',
  signer3Note: 'เพื่อโปรดทราบตาม ๑.',
  signer3Name: '(นายปรเมศวร์ หยวกอิ่ม)',
  signer3Title: 'หัวหน้าสำนักงานเลขานุการคณะพยาบาลศาสตร์',
  signer4Action: 'ทราบ',
  signer4Name: '(รองศาสตราจารย์ พลตรีหญิง ดร.สายสมร เฉลยกิตติ)',
  signer4Title: 'คณบดีคณะพยาบาลศาสตร์',
  showSignatureBorders: false,
  useThaiDigitsMemo: true,
  useThaiDigitsAttachment: false,
};

export interface CourseConsumableMemoRenderParams {
  config: CourseConsumableMemoConfig;
  termLabel: string; // เช่น "ภาคต้น"
  academicYear: string; // เช่น "2569"
  docDateText: string; // เช่น "          พฤศจิกายน ๒๕๖๙" หรือ "๑๔ พฤศจิกายน ๒๕๖๙"
  coursesText: string; // เช่น "01980221 การพยาบาลพื้นฐาน II และ 01980222 ปฏิบัติการพยาบาลพื้นฐาน"
  totalAmount: number;
  includeDonationNote: boolean;
  customBahtText?: string;
}

const TH_SARABUN_FONT = {
  ascii: 'TH SarabunPSK',
  hAnsi: 'TH SarabunPSK',
  cs: 'TH SarabunPSK',
};

function makeRun(
  text: string,
  options?: { bold?: boolean; size?: number; color?: string }
): TextRun {
  return new TextRun({
    text,
    bold: options?.bold ?? false,
    size: options?.size ?? 32, // 16pt TH SarabunPSK
    color: options?.color,
    font: TH_SARABUN_FONT,
  });
}

function getBorderConfig(showBorder: boolean) {
  if (!showBorder) {
    return { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  }
  return { style: BorderStyle.SINGLE, size: 4, color: '475569' };
}

function thaiVisualLen(text: string): number {
  let w = 0;
  for (const ch of String(text || '')) {
    const code = ch.charCodeAt(0);
    if (
      code === 0x0e31 ||
      (code >= 0x0e34 && code <= 0x0e3a) ||
      (code >= 0x0e47 && code <= 0x0e4e)
    ) {
      continue;
    }
    w += ch === ' ' ? 0.5 : 1;
  }
  return w;
}

function fitSignerSize(text: string, maxCharsAt16pt = 42): number {
  const len = (text || '').trim().length;
  if (len <= maxCharsAt16pt) return 32; // 16pt
  if (len <= 50) return 30; // 15pt
  return 28; // 14pt
}

export function formatCourseListText(
  courses: Array<{ code: string; name: string }>
): string {
  const items = courses
    .map((c) => `${String(c.code || '').trim()} ${String(c.name || '').trim()}`.trim())
    .filter(Boolean);
  if (items.length === 0) return '................................................';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} และ ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} และ ${items[items.length - 1]}`;
}

export function hasDonatedItemsInCourses(
  courses: CourseConsumableSummaryCourse[]
): boolean {
  return courses.some((course) =>
    (course.itemsUsed || []).some(
      (item) => Number(item.totalQuantity || 0) > 0 && Number(item.totalCost || 0) === 0
    )
  );
}

export function formatCurrencyAmount(amount: number, useThaiDigits: boolean): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatDigits(formatted, useThaiDigits);
}

export function formatIntegerAmount(value: number, useThaiDigits: boolean): string {
  const safe = Number.isFinite(value) ? value : 0;
  return formatDigits(safe.toLocaleString('en-US'), useThaiDigits);
}

function buildTermYearPhrase(termLabel: string, academicYear: string, useThaiDigits: boolean): string {
  const cleanTerm = formatTermName(termLabel);
  const cleanYear = formatDigits(String(academicYear || '').trim(), useThaiDigits);
  return cleanAcSingleSpace(`${cleanTerm} ปีการศึกษา ${cleanYear}`);
}

export async function generateCourseConsumableMemoDocxBlob(
  params: CourseConsumableMemoRenderParams,
  sealBytes?: Uint8Array | null
): Promise<Blob> {
  const {
    config,
    termLabel,
    academicYear,
    docDateText,
    coursesText,
    totalAmount,
    includeDonationNote,
    customBahtText,
  } = params;

  const useThai = config.useThaiDigitsMemo;
  const applyDigits = (val: string) => formatDigits(val, useThai);

  const deptText = cleanAcSingleSpace(applyDigits(config.departmentLine));
  const docNumText = cleanAcSingleSpace(
    applyDigits(`${config.docNumberPrefix}${config.docNumberSuffix || ''}`)
  );
  const formattedDate = applyDigits(docDateText);
  const termYearText = buildTermYearPhrase(termLabel, academicYear, useThai);
  const subjectPrefixClean = cleanAcSingleSpace(applyDigits(config.subjectPrefix));
  const fullSubject = cleanAcSingleSpace(`${subjectPrefixClean}${termYearText.startsWith('ภาค') ? '' : ' '}${termYearText}`);
  const wrapSubject = thaiVisualLen(fullSubject) > 74;

  const recipient1 = cleanAcSingleSpace(applyDigits(config.recipient1));
  const courseListFormatted = cleanAcSingleSpace(applyDigits(coursesText));
  const p1 = cleanAcSingleSpace(
    `${applyDigits(config.paragraph1Prefix).trimEnd()} ${courseListFormatted}`
  );

  const totalStr = formatCurrencyAmount(totalAmount, useThai);
  const bahtWords = cleanAcSingleSpace(
    (customBahtText && customBahtText.trim()) || numberToThaiBahtText(totalAmount)
  );
  const donationSegment = includeDonationNote
    ? ` ${cleanAcSingleSpace(applyDigits(config.donationNoteText))}`
    : '';

  const p2 = cleanAcSingleSpace(
    `${applyDigits(config.paragraph2Prefix).trimEnd()}${termYearText} ${cleanAcSingleSpace(applyDigits(config.paragraph2AttachmentNote))}${donationSegment} ${cleanAcSingleSpace(applyDigits(config.paragraph2TotalPrefix))} ${totalStr} บาท (${bahtWords})`
  );

  const closing = cleanAcSingleSpace(applyDigits(config.closingText));

  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const sigCellBorder = getBorderConfig(config.showSignatureBorders);
  const CONTENT_W = 9354; // 210mm - 25mm (left) - 20mm (right) = 165mm

  const leftHeaderChildren: Paragraph[] =
    sealBytes && sealBytes.byteLength > 0
      ? [
          new Paragraph({
            spacing: { before: 0, after: 0 },
            children: [
              new ImageRun({
                data: sealBytes,
                transformation: { width: 57, height: 57 },
                type: 'png',
              }),
            ],
          }),
        ]
      : [new Paragraph({ text: '' })];

  const rightHeaderChildren: Paragraph[] = config.urgencyLevel
    ? [
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 0, after: 0 },
          children: [
            makeRun(config.urgencyLevel, {
              bold: true,
              size: 36,
              color: 'DC2626',
            }),
          ],
        }),
      ]
    : [new Paragraph({ text: '' })];

  const headerTable = new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [1450, CONTENT_W - 2900, 1450],
    borders: {
      top: noBorder,
      bottom: noBorder,
      left: noBorder,
      right: noBorder,
      insideHorizontal: noBorder,
      insideVertical: noBorder,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 1450, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: leftHeaderChildren,
          }),
          new TableCell({
            width: { size: CONTENT_W - 2900, type: WidthType.DXA },
            verticalAlign: VerticalAlign.BOTTOM,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 0 },
                children: [makeRun('บันทึกข้อความ', { bold: true, size: 58 })], // 29pt Bold
              }),
            ],
          }),
          new TableCell({
            width: { size: 1450, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: rightHeaderChildren,
          }),
        ],
      }),
    ],
  });

  const step2Label = applyDigits('๒. เรียน');
  const step3Label = applyDigits('๓. เรียน');
  const step4Label = applyDigits('๔.');

  const leftColW = 4390;
  const rightColW = CONTENT_W - leftColW;

  const s1Name = cleanAcSingleSpace(applyDigits(config.signer1Name));
  const s1Title = cleanAcSingleSpace(applyDigits(config.signer1Title));
  const s2Name = cleanAcSingleSpace(applyDigits(config.signer2Name));
  const s2Title = cleanAcSingleSpace(applyDigits(config.signer2Title));
  const s3Name = cleanAcSingleSpace(applyDigits(config.signer3Name));
  const s3Title = cleanAcSingleSpace(applyDigits(config.signer3Title));
  const s4Name = cleanAcSingleSpace(applyDigits(config.signer4Name));
  const s4Title = cleanAcSingleSpace(applyDigits(config.signer4Title));

  const signatureTable = new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [leftColW, rightColW],
    borders: {
      top: noBorder,
      bottom: noBorder,
      left: noBorder,
      right: noBorder,
      insideHorizontal: noBorder,
      insideVertical: noBorder,
    },
    rows: [
      // Row 0: Step 1 (Right column)
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: leftColW, type: WidthType.DXA },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [new Paragraph({ text: '' })],
          }),
          new TableCell({
            width: { size: rightColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 420, after: 0, line: 240 },
                children: [makeRun(s1Name, { size: fitSignerSize(s1Name, 44) })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 0, after: 180, line: 240 },
                children: [makeRun(s1Title, { size: fitSignerSize(s1Title, 44) })],
              }),
            ],
          }),
        ],
      }),
      // Row 1: Step 2 (Left) & Step 3 (Right)
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: leftColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            borders: {
              top: sigCellBorder,
              bottom: sigCellBorder,
              left: sigCellBorder,
              right: sigCellBorder,
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0, line: 240 },
                children: [
                  makeRun(`${step2Label}  `, { bold: true }),
                  makeRun(cleanAcSingleSpace(applyDigits(config.signer2Recipient))),
                ],
              }),
              ...(config.signer2Through.trim()
                ? [
                    new Paragraph({
                      indent: { left: 560 },
                      spacing: { before: 0, after: 0, line: 240 },
                      children: [makeRun(cleanAcSingleSpace(applyDigits(config.signer2Through)))],
                    }),
                  ]
                : []),
              new Paragraph({
                indent: { left: 560 },
                spacing: { before: 0, after: 320, line: 240 },
                children: [makeRun(cleanAcSingleSpace(applyDigits(config.signer2Note)))],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 80, after: 0, line: 240 },
                children: [makeRun(s2Name, { size: fitSignerSize(s2Name, 38) })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 0, after: 30, line: 240 },
                children: [makeRun(s2Title, { size: fitSignerSize(s2Title, 38) })],
              }),
            ],
          }),
          new TableCell({
            width: { size: rightColW, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            borders: {
              top: sigCellBorder,
              bottom: sigCellBorder,
              left: sigCellBorder,
              right: sigCellBorder,
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0, line: 240 },
                children: [
                  makeRun(`${step3Label}  `, { bold: true }),
                  makeRun(cleanAcSingleSpace(applyDigits(config.signer3Recipient))),
                ],
              }),
              new Paragraph({
                indent: { left: 560 },
                spacing: { before: 0, after: 540, line: 240 },
                children: [makeRun(cleanAcSingleSpace(applyDigits(config.signer3Note)))],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 80, after: 0, line: 240 },
                children: [makeRun(s3Name, { size: fitSignerSize(s3Name, 44) })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                spacing: { before: 0, after: 30, line: 240 },
                children: [makeRun(s3Title, { size: fitSignerSize(s3Title, 44) })],
              }),
            ],
          }),
        ],
      }),
      // Row 2: Step 4 spanning 2 columns (Dean signature positioned neatly beneath Step 2)
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: CONTENT_W, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 60, bottom: 60, left: 80, right: 80 },
            borders: {
              top: sigCellBorder,
              bottom: sigCellBorder,
              left: sigCellBorder,
              right: sigCellBorder,
            },
            children: [
              new Paragraph({
                spacing: { before: 20, after: 280, line: 240 },
                children: [
                  makeRun(`${step4Label} ${cleanAcSingleSpace(applyDigits(config.signer4Action))}`, {
                    bold: true,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                indent: { right: 3400 },
                spacing: { before: 60, after: 0, line: 240 },
                children: [makeRun(s4Name, { size: fitSignerSize(s4Name, 48) })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                keepLines: true,
                indent: { right: 3400 },
                spacing: { before: 0, after: 20, line: 240 },
                children: [makeRun(s4Title, { size: fitSignerSize(s4Title, 48) })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const subjectParagraph = wrapSubject
    ? new Paragraph({
        indent: { left: 720, hanging: 720 },
        tabStops: [{ type: TabStopType.LEFT, position: 720 }],
        spacing: { before: 0, after: 140, line: 240 },
        children: [
          makeRun('เรื่อง', { bold: true, size: 40 }),
          new TextRun({ text: '\t', font: TH_SARABUN_FONT, size: 32 }),
          makeRun(subjectPrefixClean, { size: 32 }),
          new TextRun({ text: termYearText, break: 1, font: TH_SARABUN_FONT, size: 32 }),
        ],
      })
    : new Paragraph({
        spacing: { before: 0, after: 140, line: 240 },
        children: [
          makeRun('เรื่อง  ', { bold: true, size: 40 }),
          makeRun(fullSubject, { size: 32 }),
        ],
      });

  const provenance = getDocumentProvenanceMeta('Consumable Usage Summary Memo');
  const doc = new Document({
    creator: provenance.creator,
    lastModifiedBy: provenance.lastModifiedBy,
    subject: provenance.subject,
    description: provenance.description,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: 568, // 1.0 cm
              right: 1134, // 2.0 cm
              bottom: 340, // 0.6 cm
              left: 1418, // 2.5 cm
              header: 400,
              footer: 0,
            },
          },
        },
        children: [
          headerTable,
          new Paragraph({
            spacing: { before: 60, after: 20, line: 240 },
            children: [
              makeRun('ส่วนงาน  ', { bold: true, size: 40 }), // 20pt Bold
              makeRun(deptText, { size: 32 }),
            ],
          }),
          new Paragraph({
            spacing: { before: 0, after: 20, line: 240 },
            tabStops: [
              {
                type: TabStopType.LEFT,
                position: 4677, // กึ่งกลางหน้ากระดาษเนื้อหา (9354 / 2)
              },
            ],
            children: [
              makeRun('ที่  ', { bold: true, size: 40 }),
              makeRun(docNumText, { size: 32 }),
              new TextRun({ text: '\t', font: TH_SARABUN_FONT, size: 32 }),
              makeRun('วันที่  ', { bold: true, size: 40 }),
              makeRun(formattedDate, { size: 32 }),
            ],
          }),
          subjectParagraph,
          new Paragraph({
            spacing: { before: 60, after: 80, line: 240 },
            children: [
              makeRun(applyDigits('๑. เรียน  '), { bold: true, size: 32 }),
              makeRun(recipient1, { size: 32 }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.THAI_DISTRIBUTE,
            indent: { firstLine: 1417 }, // ย่อหน้า 2.5 ซม.
            spacing: { before: 0, after: 60, line: 240 },
            children: [makeRun(p1, { size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.THAI_DISTRIBUTE,
            indent: { firstLine: 1417 }, // ย่อหน้า 2.5 ซม.
            spacing: { before: 0, after: 60, line: 240 },
            children: [makeRun(p2, { size: 32 })],
          }),
          new Paragraph({
            indent: { firstLine: 1417 }, // ย่อหน้า 2.5 ซม.
            spacing: { before: 120, after: 80, line: 240 },
            children: [makeRun(closing, { size: 32 })],
          }),
          signatureTable,
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function downloadCourseConsumableMemoDocx(
  params: CourseConsumableMemoRenderParams
): Promise<void> {
  let sealBytes: Uint8Array | null = null;
  try {
    const imgRes = await fetch('/images/ku-seal.png');
    if (imgRes.ok) {
      sealBytes = new Uint8Array(await imgRes.arrayBuffer());
    }
  } catch {
    sealBytes = null;
  }

  const blob = await generateCourseConsumableMemoDocxBlob(params, sealBytes);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const termName = formatTermName(params.termLabel).replace(/[\\/:*?"<>|\s]+/g, '_');
  const safeYear = String(params.academicYear || '').replace(/[\\/:*?"<>|\s]+/g, '');
  a.download = `บันทึกข้อความสรุปการใช้วัสดุสิ้นเปลือง_${termName}_${safeYear}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface CourseConsumableMemoHtmlOptions {
  highlightDynamic?: boolean;
  autoPrint?: boolean;
}

export function buildCourseConsumableMemoPrintHtml(
  params: CourseConsumableMemoRenderParams,
  sealSrc = '/images/ku-seal.png',
  options?: CourseConsumableMemoHtmlOptions
): string {
  const {
    config,
    termLabel,
    academicYear,
    docDateText,
    coursesText,
    totalAmount,
    includeDonationNote,
    customBahtText,
  } = params;

  const highlightDynamic = options?.highlightDynamic ?? false;
  const autoPrint = options?.autoPrint !== false;
  const useThai = config.useThaiDigitsMemo;

  const d = (val: string) => escapeHtml(cleanAcSingleSpace(formatDigits(val, useThai)));
  const dyn = (html: string) => `<span class="dyn-val">${html}</span>`;

  const formattedDate = escapeHtml(formatDigits(docDateText, useThai));
  const termYearClean = buildTermYearPhrase(termLabel, academicYear, useThai);
  const subjectPrefixClean = cleanAcSingleSpace(formatDigits(config.subjectPrefix, useThai));
  const fullSubjectPlain = cleanAcSingleSpace(
    `${subjectPrefixClean}${termYearClean.startsWith('ภาค') ? '' : ' '}${termYearClean}`
  );
  const wrapSubject = thaiVisualLen(fullSubjectPlain) > 74;

  const docNum = d(`${config.docNumberPrefix}${config.docNumberSuffix || ''}`);
  const courseListHtml = d(coursesText);
  const totalStrHtml = escapeHtml(formatCurrencyAmount(totalAmount, useThai));
  const bahtWordsHtml = escapeHtml(
    cleanAcSingleSpace((customBahtText && customBahtText.trim()) || numberToThaiBahtText(totalAmount))
  );
  const donationHtml = includeDonationNote
    ? ` ${dyn(d(config.donationNoteText))}`
    : '';

  const step1Label = escapeHtml(formatDigits('๑. เรียน', useThai));
  const step2Label = escapeHtml(formatDigits('๒. เรียน', useThai));
  const step3Label = escapeHtml(formatDigits('๓. เรียน', useThai));
  const step4Label = escapeHtml(formatDigits('๔.', useThai));
  const borderCss = config.showSignatureBorders ? '1px solid #475569' : 'none';

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>บันทึกข้อความสรุปการใช้วัสดุสิ้นเปลือง - ${escapeHtml(termYearClean)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 20mm 6mm 25mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: ${autoPrint ? '0' : '14px'};
      background: ${autoPrint ? '#fff' : '#e2e8f0'};
      color: #000;
      font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif;
      font-size: 16pt;
      line-height: 1.38;
    }
    .page {
      width: ${autoPrint ? '100%' : '210mm'};
      min-height: ${autoPrint ? 'auto' : '297mm'};
      margin: 0 auto;
      background: #fff;
      padding: ${autoPrint ? '0' : '10mm 20mm 6mm 25mm'};
      box-shadow: ${autoPrint ? 'none' : '0 4px 18px rgba(15, 23, 42, 0.16)'};
      position: relative;
    }
    @media screen and (max-width: 840px) {
      .page { zoom: 0.84; }
    }
    @media screen and (max-width: 720px) {
      .page { zoom: 0.74; }
    }
    @media screen and (max-width: 620px) {
      .page { zoom: 0.62; }
    }
    .memo-top {
      display: grid;
      grid-template-columns: 76px 1fr 76px;
      align-items: end;
      margin-bottom: 4px;
    }
    .memo-seal {
      width: 57px;
      height: 57px;
      object-fit: contain;
    }
    .memo-title {
      text-align: center;
      font-size: 29pt;
      font-weight: 700;
      line-height: 1.02;
    }
    .memo-urgency {
      text-align: right;
      font-size: 18pt;
      font-weight: 700;
      color: #dc2626;
      align-self: start;
    }
    .meta-row {
      margin-bottom: 1px;
      line-height: 1.32;
    }
    .meta-split {
      display: grid;
      grid-template-columns: 50% 50%;
      gap: 0;
      margin-bottom: 1px;
      line-height: 1.32;
    }
    .meta-label {
      font-weight: 700;
      font-size: 20pt;
      line-height: 1.15;
    }
    .step-label {
      font-weight: 700;
      font-size: 16pt;
    }
    .meta-subject {
      display: flex;
      align-items: baseline;
      margin-bottom: 10px;
      line-height: 1.32;
    }
    .meta-subject-label {
      flex-shrink: 0;
      white-space: pre;
    }
    .meta-subject-body {
      flex: 1;
      min-width: 0;
    }
    .memo-recipient {
      margin-bottom: 6px;
    }
    .memo-paragraph {
      text-align: justify;
      text-justify: inter-character;
      word-break: normal;
      overflow-wrap: break-word;
      text-indent: 2.5cm;
      margin: 0 0 5px 0;
    }
    .memo-closing {
      text-indent: 2.5cm;
      margin: 10px 0 8px 0;
    }
    .sig-grid {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .sig-grid td {
      vertical-align: top;
      padding: 5px 6px;
    }
    .sig-step1-cell {
      border: none;
      padding-top: 24px !important;
      padding-bottom: 10px !important;
    }
    .sig-box-cell {
      border: ${borderCss};
    }
    .sig-name-block {
      text-align: center;
      margin-top: 32px;
      line-height: 1.28;
    }
    .sig-nowrap {
      white-space: nowrap;
      font-size: 15pt;
    }
    .sig-step4-block {
      width: 56%;
      text-align: center;
      margin-top: 30px;
      line-height: 1.28;
    }
    .sig-indent {
      padding-left: 28px;
    }
    body.proof-mode .dyn-val {
      color: #7c3aed;
    }
    @media print {
      html, body {
        background: #fff !important;
        padding: 0 !important;
      }
      body.proof-mode .dyn-val {
        color: #000 !important;
      }
      .page {
        width: 100% !important;
        min-height: auto !important;
        padding: 0 !important;
        box-shadow: none !important;
        zoom: 1 !important;
      }
    }
  </style>
</head>
<body class="${highlightDynamic ? 'proof-mode' : ''}">
  <div class="page">
    <div class="memo-top">
      <div><img class="memo-seal" src="${escapeHtml(sealSrc)}" alt="ตรา มก." /></div>
      <div class="memo-title">บันทึกข้อความ</div>
      <div class="memo-urgency">${config.urgencyLevel ? d(config.urgencyLevel) : ''}</div>
    </div>

    <div class="meta-row">
      <span class="meta-label">ส่วนงาน</span>&nbsp;&nbsp;${d(config.departmentLine)}
    </div>
    <div class="meta-split">
      <div><span class="meta-label">ที่</span>&nbsp;&nbsp;${dyn(docNum)}</div>
      <div><span class="meta-label">วันที่</span>&nbsp;&nbsp;<span style="white-space: pre;">${dyn(formattedDate)}</span></div>
    </div>
    <div class="meta-subject">
      <span class="meta-subject-label"><span class="meta-label">เรื่อง</span>&nbsp;&nbsp;</span>
      <div class="meta-subject-body">${
        wrapSubject
          ? `<div>${escapeHtml(subjectPrefixClean)}</div><div>${dyn(escapeHtml(termYearClean))}</div>`
          : `${escapeHtml(subjectPrefixClean)}${termYearClean.startsWith('ภาค') ? '' : ' '}${dyn(escapeHtml(termYearClean))}`
      }</div>
    </div>

    <div class="memo-recipient">
      <span class="step-label">${step1Label}</span>&nbsp;&nbsp;${d(config.recipient1)}
    </div>
    <p class="memo-paragraph">${d(config.paragraph1Prefix)} ${dyn(courseListHtml)}</p>
    <p class="memo-paragraph">${d(config.paragraph2Prefix)}${dyn(escapeHtml(termYearClean))} ${d(config.paragraph2AttachmentNote)}${donationHtml} ${d(config.paragraph2TotalPrefix)} ${dyn(`${totalStrHtml} บาท (${bahtWordsHtml})`)}</p>
    <p class="memo-closing">${d(config.closingText)}</p>

    <table class="sig-grid">
      <colgroup>
        <col style="width: 47.6%;" />
        <col style="width: 52.4%;" />
      </colgroup>
      <tbody>
        <tr>
          <td style="border: none;"></td>
          <td class="sig-step1-cell">
            <div style="text-align: center; line-height: 1.28;">
              <div class="sig-nowrap">${dyn(d(config.signer1Name))}</div>
              <div class="sig-nowrap">${dyn(d(config.signer1Title))}</div>
            </div>
          </td>
        </tr>
        <tr>
          <td class="sig-box-cell">
            <div><span class="step-label">${step2Label}</span>&nbsp;&nbsp;${d(config.signer2Recipient)}</div>
            ${config.signer2Through.trim() ? `<div class="sig-indent">${d(config.signer2Through)}</div>` : ''}
            <div class="sig-indent">${d(config.signer2Note)}</div>
            <div class="sig-name-block">
              <div class="sig-nowrap">${dyn(d(config.signer2Name))}</div>
              <div class="sig-nowrap">${dyn(d(config.signer2Title))}</div>
            </div>
          </td>
          <td class="sig-box-cell">
            <div><span class="step-label">${step3Label}</span>&nbsp;&nbsp;${d(config.signer3Recipient)}</div>
            <div class="sig-indent">${d(config.signer3Note)}</div>
            <div class="sig-name-block" style="margin-top: 52px;">
              <div class="sig-nowrap">${dyn(d(config.signer3Name))}</div>
              <div class="sig-nowrap">${dyn(d(config.signer3Title))}</div>
            </div>
          </td>
        </tr>
        <tr>
          <td colspan="2" class="sig-box-cell" style="padding-top: 8px;">
            <div><span class="step-label">${step4Label} ${d(config.signer4Action)}</span></div>
            <div class="sig-step4-block">
              <div class="sig-nowrap">${dyn(d(config.signer4Name))}</div>
              <div class="sig-nowrap">${dyn(d(config.signer4Title))}</div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  ${autoPrint ? `<script>window.onload = function() { setTimeout(function() { window.print(); }, 250); };</script>` : ''}
</body>
</html>`;
}

export interface CourseConsumableAttachmentParams {
  termLabel: string;
  academicYear: string;
  courses: CourseConsumableSummaryCourse[];
  grandTotal: number;
  includeDonationNote: boolean;
  donationNoteText: string;
  useThaiDigits: boolean;
  reporterName: string;
  reporterTitle: string;
}

/**
 * สร้างเอกสารแนบสรุปรายการใช้วัสดุสิ้นเปลืองแยกตามแต่ละรายวิชา (A4 Print / PDF)
 * ค่าเริ่มต้นคงเป็นเลขอารบิก และรองรับการสลับเป็นเลขไทยได้แยกต่างหาก
 */
export function buildCourseConsumableAttachmentPrintHtml(
  params: CourseConsumableAttachmentParams
): string {
  const {
    termLabel,
    academicYear,
    courses,
    grandTotal,
    includeDonationNote,
    donationNoteText,
    useThaiDigits,
    reporterName,
    reporterTitle,
  } = params;

  const fmt = (v: string | number) => escapeHtml(formatDigits(String(v), useThaiDigits));
  const fmtMoney = (n: number) => escapeHtml(formatCurrencyAmount(n, useThaiDigits));
  const fmtInt = (n: number) => escapeHtml(formatIntegerAmount(n, useThaiDigits));
  const termYearText = buildTermYearPhrase(termLabel, academicYear, useThaiDigits);
  const totalBahtWords = escapeHtml(numberToThaiBahtText(grandTotal));

  const overviewRows = courses
    .map((c, idx) => {
      const itemCount = (c.itemsUsed || []).length;
      const courseCost = Number(c.totalExpense || 0);
      return `
        <tr>
          <td class="text-center">${fmt(idx + 1)}</td>
          <td class="text-center">${fmt(c.code)}</td>
          <td>${fmt(c.name)}</td>
          <td class="text-center">${fmtInt(Number(c.studentCount || 0))}</td>
          <td class="text-center">${fmtInt(itemCount)}</td>
          <td class="text-right font-bold">${fmtMoney(courseCost)}</td>
        </tr>
      `;
    })
    .join('');

  const courseSections = courses
    .map((c, cIdx) => {
      const items = c.itemsUsed || [];
      const courseTotal = Number(c.totalExpense || 0);
      const itemRows =
        items.length > 0
          ? items
              .map((it, idx) => {
                const cost = Number(it.totalCost || 0);
                const isDonated = cost === 0;
                return `
                  <tr>
                    <td class="text-center">${fmt(idx + 1)}</td>
                    <td class="text-center mono">${fmt(it.code)}</td>
                    <td>${fmt(it.name)}</td>
                    <td class="text-center">${fmtInt(Number(it.totalQuantity || 0))}</td>
                    <td class="text-center">${fmt(it.unit)}</td>
                    <td class="text-right">
                      ${fmtMoney(cost)}${isDonated ? '<div class="donated-note">(ไม่คิดมูลค่า)</div>' : ''}
                    </td>
                  </tr>
                `;
              })
              .join('')
          : `<tr><td colspan="6" class="text-center muted">ไม่มีรายการเบิกใช้วัสดุสิ้นเปลืองในรายวิชานี้</td></tr>`;

      return `
        <div class="course-section">
          <div class="course-title">
            ${fmt(cIdx + 1)}. รายวิชา ${fmt(c.code)} ${fmt(c.name)}
            ${c.instructorName ? `<span class="course-sub"> (ผู้ประสานงานรายวิชา: ${fmt(c.instructorName)} | นิสิต ${fmtInt(Number(c.studentCount || 0))} คน)</span>` : ''}
          </div>
          <table class="data-table">
            <colgroup>
              <col style="width: 38px;" />
              <col style="width: 92px;" />
              <col style="width: auto;" />
              <col style="width: 68px;" />
              <col style="width: 66px;" />
              <col style="width: 100px;" />
            </colgroup>
            <thead>
              <tr>
                <th class="text-center">ลำดับ</th>
                <th class="text-center">รหัสวัสดุ</th>
                <th class="text-left">รายการวัสดุสิ้นเปลือง</th>
                <th class="text-center">จำนวนที่ใช้</th>
                <th class="text-center">หน่วยนับ</th>
                <th class="text-right">รวม (บาท)</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="5" class="text-right font-bold">รวมมูลค่าวัสดุสิ้นเปลืองรายวิชา ${fmt(c.code)}</td>
                <td class="text-right font-bold">${fmtMoney(courseTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      `;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>เอกสารแนบ รายงานสรุปการใช้วัสดุสิ้นเปลือง - ${escapeHtml(termYearText)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 14mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif;
      font-size: 14.5pt;
      line-height: 1.32;
    }
    .doc-header {
      text-align: center;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1.5px solid #000;
    }
    .doc-header h1 {
      font-size: 18pt;
      font-weight: 700;
      margin: 0 0 2px 0;
    }
    .doc-header p {
      font-size: 15pt;
      margin: 0;
    }
    .section-heading {
      font-size: 15.5pt;
      font-weight: 700;
      margin: 10px 0 6px 0;
    }
    .course-section {
      margin-top: 14px;
      page-break-inside: auto;
    }
    .course-title {
      font-size: 15pt;
      font-weight: 700;
      margin-bottom: 5px;
      page-break-after: avoid;
    }
    .course-sub {
      font-weight: 400;
      font-size: 13.5pt;
      color: #334155;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      margin-bottom: 8px;
      font-size: 14pt;
    }
    table.data-table th,
    table.data-table td {
      border: 1px solid #000;
      padding: 4px 6px;
      vertical-align: top;
      word-break: break-word;
      overflow-wrap: break-word;
    }
    table.data-table th {
      background: #fff;
      font-weight: 700;
    }
    table.data-table tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .text-center { text-align: center; }
    .text-left { text-align: left; }
    .text-right { text-align: right; }
    .font-bold { font-weight: 700; }
    .mono { font-size: 13pt; }
    .muted { color: #475569; padding: 10px !important; }
    .donated-note {
      font-size: 12pt;
      color: #334155;
      line-height: 1.1;
    }
    .grand-box {
      margin-top: 12px;
      border: 1px solid #000;
      padding: 8px 12px;
      font-size: 15pt;
      page-break-inside: avoid;
    }
    .footnote {
      margin-top: 6px;
      font-size: 13.5pt;
    }
    .sig-row {
      margin-top: 26px;
      display: flex;
      justify-content: flex-end;
      page-break-inside: avoid;
    }
    .sig-box {
      width: 260px;
      text-align: center;
      line-height: 1.3;
    }
    .sig-space {
      margin-top: 34px;
    }
  </style>
</head>
<body>
  <div class="doc-header">
    <h1>เอกสารแนบ รายงานสรุปการใช้วัสดุสิ้นเปลือง ประจำ${escapeHtml(termYearText)}</h1>
    <p>ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง คณะพยาบาลศาสตร์</p>
  </div>

  <div class="section-heading">ตารางสรุปมูลค่าการใช้วัสดุสิ้นเปลืองแยกตามรายวิชา</div>
  <table class="data-table">
    <colgroup>
      <col style="width: 42px;" />
      <col style="width: 90px;" />
      <col style="width: auto;" />
      <col style="width: 72px;" />
      <col style="width: 82px;" />
      <col style="width: 110px;" />
    </colgroup>
    <thead>
      <tr>
        <th class="text-center">ลำดับ</th>
        <th class="text-center">รหัสวิชา</th>
        <th class="text-left">ชื่อรายวิชา</th>
        <th class="text-center">จำนวนนิสิต</th>
        <th class="text-center">รายการวัสดุ</th>
        <th class="text-right">มูลค่ารวม (บาท)</th>
      </tr>
    </thead>
    <tbody>
      ${overviewRows}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="5" class="text-right font-bold">รวมมูลค่าวัสดุสิ้นเปลืองที่ใช้ไปทั้งสิ้น (${totalBahtWords})</td>
        <td class="text-right font-bold">${fmtMoney(grandTotal)}</td>
      </tr>
    </tfoot>
  </table>

  <div class="section-heading">รายละเอียดรายการวัสดุสิ้นเปลืองจำแนกตามรายวิชา</div>
  ${courseSections}

  <div class="grand-box">
    <strong>สรุปมูลค่ารวมของวัสดุสิ้นเปลืองที่ใช้ไปทั้งสิ้น:</strong>
    ${fmtMoney(grandTotal)} บาท (${totalBahtWords})
    ${includeDonationNote ? `<div class="footnote">หมายเหตุ: ${fmt(donationNoteText)}</div>` : ''}
  </div>

  <div class="sig-row">
    <div class="sig-box">
      <div class="font-bold">ผู้รายงาน</div>
      <div class="sig-space">${fmt(reporterName)}</div>
      <div>${fmt(reporterTitle)}</div>
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;
}

function sanitizeSheetName(raw: string, usedNames: Set<string>): string {
  const cleaned = raw.replace(/[\\/*?:[\]]/g, '').trim() || 'รายวิชา';
  let candidate = cleaned.slice(0, 31);
  let counter = 2;
  while (usedNames.has(candidate)) {
    const suffix = `_${counter}`;
    candidate = `${cleaned.slice(0, 31 - suffix.length)}${suffix}`;
    counter += 1;
  }
  usedNames.add(candidate);
  return candidate;
}

/**
 * ดาวน์โหลด Excel (.xlsx) เอกสารแนบสรุปรายการใช้วัสดุสิ้นเปลืองหลายรายวิชา
 * - ชีตที่ 1: สรุปรวมทุกวิชา (ยอดตรงกับบันทึกข้อความ)
 * - ชีตถัดไป: รายละเอียดรายการวัสดุแยกทีละรายวิชา พร้อมจัดหน้าพิมพ์ A4
 * - ค่าเริ่มต้นคงเป็นเลขอารบิก (Number cell คำนวณได้จริงใน Excel) และสลับเป็นเลขไทยได้
 */
export async function downloadCourseConsumableAttachmentExcel(
  params: CourseConsumableAttachmentParams
): Promise<void> {
  const {
    termLabel,
    academicYear,
    courses,
    grandTotal,
    includeDonationNote,
    donationNoteText,
    useThaiDigits,
    reporterName,
    reporterTitle,
  } = params;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Nursing Lab System';
  wb.created = new Date();

  const fontName = 'TH SarabunPSK';
  const thinBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FF334155' } },
    left: { style: 'thin', color: { argb: 'FF334155' } },
    bottom: { style: 'thin', color: { argb: 'FF334155' } },
    right: { style: 'thin', color: { argb: 'FF334155' } },
  };

  const fmtText = (v: string | number) => formatDigits(String(v), useThaiDigits);
  const termYearText = buildTermYearPhrase(termLabel, academicYear, useThaiDigits);
  const usedSheetNames = new Set<string>();

  // ── Sheet 1: สรุปรวมทุกวิชา ──────────────────────────────────────────────────
  const overviewWs = wb.addWorksheet(sanitizeSheetName('สรุปรวมทุกวิชา', usedSheetNames));
  overviewWs.pageSetup = {
    paperSize: 9,
    orientation: 'portrait',
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.5, right: 0.5, top: 0.5, bottom: 0.5, header: 0.25, footer: 0.25 },
  };
  overviewWs.columns = [
    { width: 8 },
    { width: 15 },
    { width: 46 },
    { width: 14 },
    { width: 14 },
    { width: 18 },
  ];

  const title1 = overviewWs.addRow([
    `เอกสารแนบ รายงานสรุปการใช้วัสดุสิ้นเปลือง ประจำ${termYearText}`,
  ]);
  overviewWs.mergeCells('A1:F1');
  title1.getCell(1).font = { name: fontName, size: 18, bold: true };
  title1.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
  title1.height = 28;

  const sub1 = overviewWs.addRow(['ศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง คณะพยาบาลศาสตร์']);
  overviewWs.mergeCells('A2:F2');
  sub1.getCell(1).font = { name: fontName, size: 15 };
  sub1.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
  sub1.height = 22;

  overviewWs.addRow([]);

  const header1 = overviewWs.addRow([
    'ลำดับ',
    'รหัสวิชา',
    'ชื่อรายวิชา',
    'จำนวนนิสิต',
    'จำนวนรายการ',
    'มูลค่ารวม (บาท)',
  ]);
  header1.height = 24;
  header1.eachCell((cell, col) => {
    cell.font = { name: fontName, size: 15, bold: true };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: col === 3 ? 'left' : col === 6 ? 'right' : 'center',
      vertical: 'middle',
    };
  });

  courses.forEach((c, idx) => {
    const cost = Number((c.totalExpense || 0).toFixed(2));
    const students = Number(c.studentCount || 0);
    const itemCount = (c.itemsUsed || []).length;
    const row = overviewWs.addRow([
      useThaiDigits ? fmtText(idx + 1) : idx + 1,
      fmtText(c.code),
      fmtText(c.name),
      useThaiDigits ? formatIntegerAmount(students, true) : students,
      useThaiDigits ? formatIntegerAmount(itemCount, true) : itemCount,
      useThaiDigits ? formatCurrencyAmount(cost, true) : cost,
    ]);
    row.height = 22;
    row.eachCell((cell, col) => {
      cell.font = { name: fontName, size: 15 };
      cell.border = thinBorder;
      cell.alignment = {
        horizontal: col === 3 ? 'left' : col === 6 ? 'right' : 'center',
        vertical: 'middle',
        wrapText: col === 3,
      };
      if (!useThaiDigits && col === 6) {
        cell.numFmt = '#,##0.00';
      }
      if (!useThaiDigits && (col === 4 || col === 5)) {
        cell.numFmt = '#,##0';
      }
    });
  });

  const grandTotalRounded = Number((grandTotal || 0).toFixed(2));
  const totalWords = numberToThaiBahtText(grandTotalRounded);
  const totalRow1 = overviewWs.addRow([
    `รวมมูลค่าวัสดุสิ้นเปลืองที่ใช้ไปทั้งสิ้น (${totalWords})`,
    '',
    '',
    '',
    '',
    useThaiDigits ? formatCurrencyAmount(grandTotalRounded, true) : grandTotalRounded,
  ]);
  overviewWs.mergeCells(`A${totalRow1.number}:E${totalRow1.number}`);
  totalRow1.height = 25;
  totalRow1.eachCell((cell, col) => {
    cell.font = { name: fontName, size: 15, bold: true };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: col === 6 ? 'right' : 'right',
      vertical: 'middle',
    };
    if (!useThaiDigits && col === 6) {
      cell.numFmt = '#,##0.00';
    }
  });

  if (includeDonationNote) {
    overviewWs.addRow([]);
    const noteRow = overviewWs.addRow([`หมายเหตุ: ${fmtText(donationNoteText)}`]);
    overviewWs.mergeCells(`A${noteRow.number}:F${noteRow.number}`);
    noteRow.getCell(1).font = { name: fontName, size: 14 };
  }

  overviewWs.addRow([]);
  const sigRowA = overviewWs.addRow(['', '', '', '', 'ผู้รายงาน', '']);
  overviewWs.mergeCells(`E${sigRowA.number}:F${sigRowA.number}`);
  sigRowA.getCell(5).font = { name: fontName, size: 15, bold: true };
  sigRowA.getCell(5).alignment = { horizontal: 'center' };
  overviewWs.addRow([]);
  const sigRowB = overviewWs.addRow(['', '', '', '', fmtText(reporterName), '']);
  overviewWs.mergeCells(`E${sigRowB.number}:F${sigRowB.number}`);
  sigRowB.getCell(5).font = { name: fontName, size: 15 };
  sigRowB.getCell(5).alignment = { horizontal: 'center' };
  const sigRowC = overviewWs.addRow(['', '', '', '', fmtText(reporterTitle), '']);
  overviewWs.mergeCells(`E${sigRowC.number}:F${sigRowC.number}`);
  sigRowC.getCell(5).font = { name: fontName, size: 14 };
  sigRowC.getCell(5).alignment = { horizontal: 'center' };

  // ── Per-course sheets ────────────────────────────────────────────────────────
  courses.forEach((course) => {
    const ws = wb.addWorksheet(
      sanitizeSheetName(`${course.code}_${course.name}`, usedSheetNames)
    );
    ws.pageSetup = {
      paperSize: 9,
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.5, right: 0.5, top: 0.5, bottom: 0.5, header: 0.25, footer: 0.25 },
    };
    ws.columns = [
      { width: 8 },
      { width: 16 },
      { width: 48 },
      { width: 14 },
      { width: 12 },
      { width: 18 },
    ];

    const cTitle = ws.addRow([
      `รายงานสรุปการใช้วัสดุสิ้นเปลืองรายวิชา ${fmtText(course.code)} ${fmtText(course.name)}`,
    ]);
    ws.mergeCells('A1:F1');
    cTitle.getCell(1).font = { name: fontName, size: 17, bold: true };
    cTitle.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
    cTitle.height = 26;

    const cMeta = ws.addRow([
      `ประจำ${termYearText} | จำนวนนิสิต ${formatIntegerAmount(Number(course.studentCount || 0), useThaiDigits)} คน`,
    ]);
    ws.mergeCells('A2:F2');
    cMeta.getCell(1).font = { name: fontName, size: 14 };
    cMeta.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
    cMeta.height = 22;

    ws.addRow([]);

    const cHeader = ws.addRow([
      'ลำดับ',
      'รหัสวัสดุ',
      'รายการวัสดุสิ้นเปลือง',
      'จำนวนที่ใช้',
      'หน่วยนับ',
      'รวม (บาท)',
    ]);
    cHeader.height = 24;
    cHeader.eachCell((cell, col) => {
      cell.font = { name: fontName, size: 15, bold: true };
      cell.border = thinBorder;
      cell.alignment = {
        horizontal: col === 3 ? 'left' : col === 6 ? 'right' : 'center',
        vertical: 'middle',
      };
    });

    const items = course.itemsUsed || [];
    if (items.length === 0) {
      const emptyRow = ws.addRow(['ไม่มีรายการเบิกใช้วัสดุสิ้นเปลืองในรายวิชานี้', '', '', '', '', '']);
      ws.mergeCells(`A${emptyRow.number}:F${emptyRow.number}`);
      emptyRow.getCell(1).font = { name: fontName, size: 14 };
      emptyRow.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
      emptyRow.eachCell((cell) => {
        cell.border = thinBorder;
      });
    } else {
      items.forEach((it, idx) => {
        const qty = Number(it.totalQuantity || 0);
        const cost = Number((it.totalCost || 0).toFixed(2));
        const itemNameLabel =
          cost === 0 ? `${fmtText(it.name)} (ไม่คิดมูลค่า)` : fmtText(it.name);
        const row = ws.addRow([
          useThaiDigits ? fmtText(idx + 1) : idx + 1,
          fmtText(it.code),
          itemNameLabel,
          useThaiDigits ? formatIntegerAmount(qty, true) : qty,
          fmtText(it.unit),
          useThaiDigits ? formatCurrencyAmount(cost, true) : cost,
        ]);
        row.height = 22;
        row.eachCell((cell, col) => {
          cell.font = { name: fontName, size: 15 };
          cell.border = thinBorder;
          cell.alignment = {
            horizontal: col === 3 ? 'left' : col === 6 ? 'right' : 'center',
            vertical: 'middle',
            wrapText: col === 3,
          };
          if (!useThaiDigits && col === 4) cell.numFmt = '#,##0';
          if (!useThaiDigits && col === 6) cell.numFmt = '#,##0.00';
        });
      });
    }

    const cTotalVal = Number((course.totalExpense || 0).toFixed(2));
    const cTotalRow = ws.addRow([
      `รวมมูลค่าวัสดุสิ้นเปลืองรายวิชา ${fmtText(course.code)}`,
      '',
      '',
      '',
      '',
      useThaiDigits ? formatCurrencyAmount(cTotalVal, true) : cTotalVal,
    ]);
    ws.mergeCells(`A${cTotalRow.number}:E${cTotalRow.number}`);
    cTotalRow.height = 24;
    cTotalRow.eachCell((cell, col) => {
      cell.font = { name: fontName, size: 15, bold: true };
      cell.border = thinBorder;
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
      if (!useThaiDigits && col === 6) cell.numFmt = '#,##0.00';
    });
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const termSafe = formatTermName(termLabel).replace(/[\\/:*?"<>|\s]+/g, '_');
  const yearSafe = String(academicYear || '').replace(/[\\/:*?"<>|\s]+/g, '');
  a.download = `เอกสารแนบ_สรุปการใช้วัสดุสิ้นเปลือง_${termSafe}_${yearSafe}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
