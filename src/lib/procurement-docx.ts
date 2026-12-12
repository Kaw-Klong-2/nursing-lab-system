import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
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
  numberToThaiBahtText,
  ProcurementBorrowerSnapshot,
  ProcurementRoundDTO,
  ProcurementRoundItemDTO,
  ProcurementSignersConfig,
  ProcurementVendorInvoice,
} from '@/lib/procurement-types';

const FONT = {
  ascii: 'TH SarabunPSK',
  hAnsi: 'TH SarabunPSK',
  cs: 'TH SarabunPSK',
};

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

export function formatThaiFullDate(
  iso?: string | Date | null,
  useThaiDigits = true,
  fallbackBlank = '........................... '
): string {
  if (!iso) return fallbackBlank;
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return fallbackBlank;
  const day = formatDigits(d.getDate(), useThaiDigits);
  const month = THAI_MONTHS[d.getMonth()];
  const year = formatDigits(d.getFullYear() + 543, useThaiDigits);
  return `${day} ${month} ${year}`;
}

export function getRoundSigners(round: ProcurementRoundDTO): ProcurementSignersConfig {
  return {
    ...DEFAULT_SIGNERS_CONFIG,
    ...(round.signersSnapshot || {}),
  };
}

export function getRoundBorrower(round: ProcurementRoundDTO): ProcurementBorrowerSnapshot {
  return {
    ...DEFAULT_BORROWER_PROFILE,
    ...(round.borrowerSnapshot || {}),
  };
}

export function getEffectiveVendorInvoices(round: ProcurementRoundDTO): ProcurementVendorInvoice[] {
  const fromField = Array.isArray(round.vendorInvoices)
    ? round.vendorInvoices.filter((v) => v.vendorName?.trim())
    : [];
  const seen = new Set(fromField.map((v) => v.vendorName.trim()));
  const merged = [...fromField];

  for (const item of round.items) {
    if (!item.isPurchased) continue;
    if (Array.isArray(item.subItems) && item.subItems.length > 0) {
      for (const sub of item.subItems) {
        if (sub.isPurchased === false) continue;
        const vn = (sub.vendorName || item.vendorName || '').trim();
        if (vn && !seen.has(vn)) {
          seen.add(vn);
          merged.push({ vendorName: vn, invoiceNo: '' });
        }
      }
    } else {
      const vn = (item.vendorName || '').trim();
      if (vn && !seen.has(vn)) {
        seen.add(vn);
        merged.push({ vendorName: vn, invoiceNo: '' });
      }
    }
  }
  return merged;
}

function buildMemoHeaderBlocks(opts: {
  sealBytes?: Uint8Array | null;
  urgency: string;
  departmentLine: string;
  docNo: string;
  docDateText: string;
  subject: string;
  useThaiDigits: boolean;
}): (Paragraph | Table)[] {
  const f = (s: string | number) => formatDigits(s, opts.useThaiDigits);
  const leftCellChildren: Paragraph[] =
    opts.sealBytes && opts.sealBytes.byteLength > 0
      ? [
          new Paragraph({
            spacing: { before: 0, after: 0 },
            children: [
              new ImageRun({
                data: opts.sealBytes,
                transformation: { width: 64, height: 64 },
                type: 'png',
              }),
            ],
          }),
        ]
      : [new Paragraph({ text: '' })];

  const rightCellChildren: Paragraph[] = opts.urgency
    ? [
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { before: 0, after: 0 },
          children: [run(opts.urgency, { bold: true, size: 36, color: 'DC2626' })],
        }),
      ]
    : [new Paragraph({ text: '' })];

  const topTable = new Table({
    width: { size: 9355, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [1450, 6455, 1450],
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
        children: [
          new TableCell({
            width: { size: 1450, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            children: leftCellChildren,
          }),
          new TableCell({
            width: { size: 6455, type: WidthType.DXA },
            verticalAlign: VerticalAlign.BOTTOM,
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 40 },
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
    width: { size: 9355, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [4800, 4555],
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
        children: [
          new TableCell({
            width: { size: 4800, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                spacing: { before: 20, after: 20 },
                children: [run('ที่  ', { bold: true, size: 36 }), run(f(opts.docNo || ''), { size: 32 })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 4555, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                spacing: { before: 20, after: 20 },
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
      spacing: { before: 60, after: 20 },
      children: [run('ส่วนงาน  ', { bold: true, size: 36 }), run(f(opts.departmentLine), { size: 32 })],
    }),
    docDateRow,
    new Paragraph({
      spacing: { before: 20, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' } },
      children: [run('เรื่อง  ', { bold: true, size: 36 }), run(f(opts.subject), { size: 32 })],
    }),
  ];
}

function buildTwoColSignatureTable(
  leftLines: Array<{ text: string; bold?: boolean; indent?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; spaceBefore?: number }>,
  rightLines: Array<{ text: string; bold?: boolean; indent?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; spaceBefore?: number }>
): Table {
  const makeParagraphs = (lines: typeof leftLines) =>
    lines.map(
      (l) =>
        new Paragraph({
          alignment: l.align ?? AlignmentType.LEFT,
          indent: l.indent ? { left: l.indent } : undefined,
          spacing: { before: l.spaceBefore ?? 20, after: 20 },
          children: [run(l.text, { bold: l.bold, size: 32 })],
        })
    );

  return new Table({
    width: { size: 9355, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [4677, 4678],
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
        children: [
          new TableCell({
            width: { size: 4677, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            margins: { top: 80, bottom: 80, left: 60, right: 120 },
            children: makeParagraphs(leftLines),
          }),
          new TableCell({
            width: { size: 4678, type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: NO_CELL_BORDERS,
            margins: { top: 80, bottom: 80, left: 120, right: 60 },
            children: makeParagraphs(rightLines),
          }),
        ],
      }),
    ],
  });
}

function buildTorSummaryParagraphs(round: ProcurementRoundDTO, useThaiDigits: boolean): Paragraph[] {
  const f = (s: string | number) => formatDigits(s, useThaiDigits);
  const paragraphs: Paragraph[] = [
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 20 },
      children: [run('รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน', { bold: true, size: 34 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 180 },
      children: [
        run(
          f(`การจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ`),
          { bold: true, size: 34 }
        ),
      ],
    }),
  ];

  round.items.forEach((item, idx) => {
    const no = f(idx + 1);
    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 0;
    let qtySummary = `จำนวน ${f(formatNumberClean(item.requestedQty))} ${item.requestedUnit}`;
    if (hasSubs) {
      const subText = item.subItems!
        .map((s) => `${f(s.label)} จำนวน ${f(formatNumberClean(s.requestedQty))} ${s.requestedUnit}`)
        .join(', ');
      qtySummary = `(${subText})`;
    }
    paragraphs.push(
      new Paragraph({
        spacing: { before: 30, after: 30 },
        indent: { left: 420, hanging: 420 },
        children: [run(`${no}.  ${f(item.name)} ${qtySummary}`, { size: 32 })],
      })
    );
  });

  return paragraphs;
}

function buildTorDetailTableBlocks(round: ProcurementRoundDTO, useThaiDigits: boolean): (Paragraph | Table)[] {
  const f = (s: string | number) => formatDigits(s, useThaiDigits);
  const colWidths = [850, 2350, 4455, 850, 850]; // sum = 9355

  const headerRow = new TableRow({
    tableHeader: true,
    children: ['ลำดับที่', 'รายการ', 'คุณลักษณะเฉพาะของวัสดุ', 'จำนวน', 'หน่วยนับ'].map(
      (label, i) =>
        new TableCell({
          width: { size: colWidths[i], type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 80, right: 80 },
          shading: { fill: 'F1F5F9' },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run(label, { bold: true, size: 32 })],
            }),
          ],
        })
    ),
  });

  const dataRows = round.items.map((item: ProcurementRoundItemDTO, idx: number) => {
    const num = idx + 1;
    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 0;

    const specParagraphs: Paragraph[] = [];
    if (hasSubs) {
      item.subItems!.forEach((sub, sIdx) => {
        const subPrefix = f(sub.subNo || `${num}.${sIdx + 1}`);
        const subText = sub.specDetail
          ? `${subPrefix} ${f(sub.label)}  ${f(sub.specDetail)}`
          : `${subPrefix} ${f(sub.label)}`;
        specParagraphs.push(
          new Paragraph({
            spacing: { before: 20, after: 20 },
            children: [run(subText, { size: 32 })],
          })
        );
      });
    }
    if (item.specification?.trim()) {
      item.specification.split('\n').forEach((line) => {
        if (line.trim()) {
          specParagraphs.push(
            new Paragraph({
              spacing: { before: 20, after: 20 },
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
              spacing: { before: 20, after: 20 },
              children: [run(f(formatNumberClean(sub.requestedQty)), { size: 32 })],
            })
        )
      : [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [run(f(formatNumberClean(item.requestedQty)), { size: 32 })],
          }),
        ];

    const unitParagraphs: Paragraph[] = hasSubs
      ? item.subItems!.map(
          (sub) =>
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 20, after: 20 },
              children: [run(f(sub.requestedUnit || item.requestedUnit), { size: 32 })],
            })
        )
      : [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [run(f(item.requestedUnit), { size: 32 })],
          }),
        ];

    return new TableRow({
      cantSplit: false,
      children: [
        new TableCell({
          width: { size: colWidths[0], type: WidthType.DXA },
          verticalAlign: VerticalAlign.TOP,
          borders: CELL_BORDERS,
          margins: { top: 80, bottom: 80, left: 60, right: 60 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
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
              children: [run(f(item.name), { size: 32 })],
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
    width: { size: 9355, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows],
  });

  return [
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 20 },
      children: [run('รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน', { bold: true, size: 34 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 140 },
      children: [
        run(
          f(`การจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ`),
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
  const itemCount = f(round.items.length);

  const headerBlocks = buildMemoHeaderBlocks({
    sealBytes,
    urgency: round.step1Urgency || 'ด่วนที่สุด',
    departmentLine: signers.departmentLine,
    docNo: round.step1DocNo || signers.docPrefix,
    docDateText: formatThaiFullDate(round.step1DocDate, useThai),
    subject: `ขออนุมัติหลักการจัดซื้อ${round.materialCategory} (วงเงินเล็กน้อยตาม ว 804)`,
    useThaiDigits: useThai,
  });

  const bodyChildren: (Paragraph | Table)[] = [
    ...headerBlocks,
    new Paragraph({
      spacing: { before: 120, after: 80 },
      children: [run(f('๑. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { firstLine: 720 },
      spacing: { before: 40, after: 80 },
      children: [
        run(
          f(
            `${round.reasonText} จึงจำเป็นต้องจัดซื้อ${round.materialCategory}สำหรับใช้ในการเรียนการสอน จำนวน ${round.items.length} รายการ วงเงินงบประมาณ ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) รายละเอียดดังต่อไปนี้`
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      indent: { left: 720 },
      spacing: { before: 30, after: 30 },
      children: [run(f('1. รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน (ตามเอกสารแนบท้าย)'), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 720 },
      spacing: { before: 30, after: 30 },
      children: [
        run(
          f(
            `2. วงเงินงบประมาณหรือวงเงินที่ประมาณว่าจะซื้อ ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) เบิกจ่ายจาก${round.budgetSource} ประจำปีงบประมาณ พ.ศ. ${round.fiscalYear}`
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      indent: { left: 720 },
      spacing: { before: 30, after: 80 },
      children: [
        run(
          f(
            `3. ราคากลางของพัสดุที่จะซื้อจำนวน ${formatNumberClean(round.budgetLimit)} บาท (${budgetBahtText}) (โดยถือว่าวงเงินข้อ 2 เป็นราคากลาง)`
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      indent: { firstLine: 720 },
      spacing: { before: 40, after: 30 },
      children: [run(f(`ทั้งนี้ ขอให้ ${borrower.fullName} ${borrower.positionInCenter}`), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 20, after: 20 },
      children: [run(f('1) เป็นผู้รับผิดชอบเพื่อให้เป็นผู้ดำเนินการจัดซื้อ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 20, after: 20 },
      children: [run(f('2) เป็นผู้ยืมเงินสำหรับการจัดซื้อ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { left: 1080 },
      spacing: { before: 20, after: 80 },
      children: [run(f('3) เป็นผู้ตรวจรับพัสดุ'), { size: 32 })],
    }),
    new Paragraph({
      indent: { firstLine: 720 },
      spacing: { before: 40, after: 80 },
      children: [
        run(
          f(
            `เพื่อให้การบริหารงานพัสดุมีความคล่องตัวและรวดเร็ว เหมาะสมกับวงเงินการจัดซื้อจัดจ้างที่มีมูลค่าเล็กน้อย จึงเห็นควรดำเนินการตาม ${signers.w804RefText}`
          ),
          { size: 32 }
        ),
      ],
    }),
    new Paragraph({
      indent: { firstLine: 720 },
      spacing: { before: 40, after: 180 },
      children: [
        run(
          f(
            `จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติหลักการ ให้จัดซื้อ${round.materialCategory}ตามรายการแนบท้าย ภายในวงเงิน ${budgetText} บาท (${budgetBahtText}) และมอบหมายงานคลังและพัสดุ ดำเนินการจัดซื้อตามระเบียบกฎหมายที่เกี่ยวข้องต่อไป`
          ),
          { size: 32 }
        ),
      ],
    }),
    // Chair signature (right side)
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { left: 3600 },
      spacing: { before: 260, after: 20 },
      children: [run(`(${signers.chairName})`, { size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { left: 3600 },
      spacing: { before: 0, after: 20 },
      children: [run(signers.chairTitleLine1, { size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      indent: { left: 3600 },
      spacing: { before: 0, after: 240 },
      children: [run(signers.chairTitleLine2, { size: 32 })],
    }),
    // Bottom 2-column signatures
    buildTwoColSignatureTable(
      [
        { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
        { text: '    เพื่อโปรดพิจารณาอนุมัติและมอบงานคลังและพัสดุ' },
        { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
        { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
      ],
      [
        { text: f('3. อนุมัติ/มอบงานคลังและพัสดุ') },
        { text: ' ' },
        { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
        { text: signers.deanTitle, align: AlignmentType.CENTER },
      ]
    ),
    // Summary List Page + Full TOR Table Pages
    ...buildTorSummaryParagraphs(round, useThai),
    ...buildTorDetailTableBlocks(round, useThai),
  ];

  // Unused itemCount guard
  void itemCount;

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11907, height: 16839 },
            margin: { top: 568, right: 1134, bottom: 568, left: 1418 },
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
    urgency: round.step2Urgency || 'ด่วนที่สุด',
    departmentLine: signers.departmentLine,
    docNo: round.step2DocNo || signers.docPrefix,
    docDateText: formatThaiFullDate(round.step2DocDate, useThai),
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
            margin: { top: 568, right: 1440, bottom: 568, left: 1440 },
          },
        },
        children: [
          ...headerBlocks,
          new Paragraph({
            spacing: { before: 140, after: 100 },
            children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ'), { size: 32 })],
          }),
          new Paragraph({
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 120 },
            children: [
              run(
                f(
                  `ตามบันทึกที่ ${approvalNo} ลว. ${approvalDate} คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ ได้อนุมัติให้ดำเนินการจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ โดยมอบหมายให้${borrower.fullName} ${borrower.positionInCenter} ${borrower.centerName} เป็นผู้มีหน้าที่ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพขายพัสดุโดยตรง พร้อมทั้งตรวจรับพัสดุในครั้งนี้ และจัดทำรายงานสรุปผลการจัดซื้อภายใน 3 วันทำการ นับถัดจากวันที่ได้ดำเนินการจัดซื้อ และรวบรวมเอกสารหลักฐานการรับเงิน นั้น`
                ),
                { size: 32 }
              ),
            ],
          }),
          new Paragraph({
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 140 },
            children: [
              run(
                f(
                  `เพื่อให้การปฏิบัติตามภารกิจต่างๆ ที่มหาวิทยาลัย หรือคณะพยาบาลศาสตร์มอบหมาย บรรลุตามวัตถุประสงค์ ข้าพเจ้าใคร่ขอยืมเงินรายได้ งบดำเนินงาน เพื่อเป็นค่าใช้จ่ายค่า${round.materialCategory} จำนวน ${round.items.length} รายการ เป็นจำนวนเงิน ${loanMoney} บาท (${loanText}) โดยได้แนบสัญญายืมเงินมาพร้อมนี้แล้ว`
                ),
                { size: 32 }
              ),
            ],
          }),
          new Paragraph({
            indent: { firstLine: 720 },
            spacing: { before: 40, after: 240 },
            children: [run('จึงเรียนมาเพื่อโปรดพิจารณา', { size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            indent: { left: 3600 },
            spacing: { before: 280, after: 20 },
            children: [run(`(${borrower.fullName})`, { size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            indent: { left: 3600 },
            spacing: { before: 0, after: 20 },
            children: [run(borrower.positionInCenter, { size: 32 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            indent: { left: 3600 },
            spacing: { before: 0, after: 320 },
            children: [run(borrower.centerName, { size: 32 })],
          }),
          buildTwoColSignatureTable(
            [
              { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
              { text: '    เพื่อโปรดพิจารณาอนุมัติ' },
              { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
              { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
            ],
            [
              { text: f('3. อนุมัติ') },
              { text: ' ' },
              { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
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
// FILE 3: สัญญาการยืมเงิน (แบบ กง.๐๐๖ ด้านหน้า - ด้านหลัง)
// ============================================================================
export async function generateStep2Kong006DocxBlob(round: ProcurementRoundDTO): Promise<Blob> {
  const useThai = round.useThaiDigitsStep12;
  const f = (s: string | number) => formatDigits(s, useThai);
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const loanAmount = round.loanAmount ?? round.budgetLimit;
  const loanMoney = f(formatMoney(loanAmount));
  const loanText = numberToThaiBahtText(loanAmount);

  const contractNoDisplay = round.loanContractNo ? f(round.loanContractNo) : '.................................';
  const dueDateDisplay = round.loanDueDate ? formatThaiFullDate(round.loanDueDate, useThai) : '...............................';

  const frontTable = new Table({
    width: { size: 9026, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [6826, 2200],
    rows: [
      // Row 0: Title & Contract No
      new TableRow({
        children: [
          new TableCell({
            width: { size: 6826, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('สัญญาการยืมเงิน', { bold: true, size: 36 })],
              }),
              new Paragraph({
                spacing: { before: 40 },
                children: [
                  run(`ยื่นต่อ  ${borrower.affiliation || 'คณะพยาบาลศาสตร์'}`, { size: 32 }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 2200, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 80, bottom: 80, left: 80, right: 80 },
            children: [
              new Paragraph({ children: [run(`เลขที่ ${contractNoDisplay}`, { size: 30 })] }),
              new Paragraph({
                spacing: { before: 40 },
                children: [run(`วันครบกำหนด ${dueDateDisplay}`, { size: 30 })],
              }),
            ],
          }),
        ],
      }),
      // Row 1: Borrower Details (merged 2 cols)
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: 9026, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                spacing: { before: 20, after: 40 },
                children: [
                  run(
                    f(
                      `ข้าพเจ้า ${borrower.fullName} ตำแหน่ง ${borrower.officialPosition} สังกัด ${borrower.affiliation} จังหวัด ${borrower.province}`
                    ),
                    { size: 32 }
                  ),
                ],
              }),
              new Paragraph({
                spacing: { before: 20, after: 40 },
                children: [
                  run(
                    `เบอร์โทรศัพท์ (ที่ติดต่อได้) ${borrower.phone || '....................'}   E-mail ${borrower.email || '............................'}`,
                    { size: 32 }
                  ),
                ],
              }),
              new Paragraph({
                spacing: { before: 20, after: 40 },
                children: [
                  run(
                    f(
                      `มีความประสงค์ขอยืมเงินจาก ${signers.defaultLoanSourceTemplate} ${round.fiscalYear} เพื่อเป็นค่าใช้จ่ายในการจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ ดังรายละเอียดต่อไปนี้`
                    ),
                    { size: 32 }
                  ),
                ],
              }),
            ],
          }),
        ],
      }),
      // Row 2: Amount Summary
      new TableRow({
        children: [
          new TableCell({
            width: { size: 6826, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 120, right: 100 },
            children: [
              new Paragraph({
                children: [
                  run(f(`ค่าใช้จ่ายในการจัดซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ`), { size: 32 }),
                ],
              }),
              new Paragraph({
                spacing: { before: 120 },
                children: [
                  run(`(ตัวอักษร)  ${loanText}`, { bold: true, size: 32 }),
                  run('           รวมเงิน (บาท)', { bold: true, size: 32 }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 2200, type: WidthType.DXA },
            verticalAlign: VerticalAlign.BOTTOM,
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 80, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [run(loanMoney, { bold: true, size: 34 })],
              }),
            ],
          }),
        ],
      }),
      // Row 3: Borrower Undertaking
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: 9026, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                indent: { firstLine: 500 },
                spacing: { before: 20, after: 140 },
                children: [
                  run(
                    'ข้าพเจ้าสัญญาว่าจะปฏิบัติตามระเบียบมหาวิทยาลัยเกษตรศาสตร์ว่าด้วยเงินยืมทดรองจ่ายจากเงินรายได้ทุกประการ และจะนำใบสำคัญคู่จ่ายที่ถูกต้องพร้อมทั้งเงินเหลือจ่าย (ถ้ามี) ส่งใช้ภายในระยะเวลาที่กำหนดไว้ตามระเบียบดังกล่าว นับแต่วันครบกำหนดตามสัญญา ถ้าข้าพเจ้าไม่ส่งคืนเงินยืมตามกำหนด วันที่............................. ข้าพเจ้ายินยอมให้หักเงินเดือน ค่าจ้าง บำเหน็จ บำนาญ หรือเงินอื่นใดอันพึงได้จากมหาวิทยาลัยหรือทางราชการ ชดใช้เงินที่ยืมไปจนครบถ้วนได้ทันที',
                    { size: 30 }
                  ),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 120, after: 20 },
                children: [run('ลงชื่อ ............................................................ ผู้ยืม    วันที่ ..................................................', { size: 32 })],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run(`(${borrower.fullName})`, { size: 30 })],
              }),
            ],
          }),
        ],
      }),
      // Row 4: Approval Block
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: 9026, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                children: [run('เสนอ  คณบดีคณะพยาบาลศาสตร์', { bold: true, size: 32 })],
              }),
              new Paragraph({
                indent: { firstLine: 500 },
                spacing: { before: 40, after: 80 },
                children: [
                  run(
                    f(`ได้ตรวจสอบแล้วเห็นสมควรอนุมัติให้ยืมตามใบยืมฉบับนี้ได้ จำนวน ${loanMoney} บาท (${loanText})`),
                    { size: 32 }
                  ),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 120 },
                children: [run('ลงชื่อ ............................................................    วันที่ ..................................................', { size: 32 })],
              }),
              new Paragraph({
                children: [run('คำอนุมัติ', { bold: true, size: 32 })],
              }),
              new Paragraph({
                indent: { firstLine: 500 },
                spacing: { before: 40, after: 80 },
                children: [
                  run(
                    f(`อนุมัติให้ยืมตามเงื่อนไขข้างต้นได้ เป็นเงิน ${loanMoney} บาท (${loanText})`),
                    { size: 32 }
                  ),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 20 },
                children: [run('ลงชื่อ ............................................................ ผู้อนุมัติ    วันที่ ..................................................', { size: 32 })],
              }),
            ],
          }),
        ],
      }),
      // Row 5: Cash Receipt Block
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 2,
            width: { size: 9026, type: WidthType.DXA },
            borders: CELL_BORDERS,
            margins: { top: 100, bottom: 100, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('ใบรับเงิน', { bold: true, size: 34 })],
              }),
              new Paragraph({
                indent: { firstLine: 500 },
                spacing: { before: 40, after: 120 },
                children: [
                  run(
                    f(`ได้รับเงินยืมจำนวน ${loanMoney} บาท (${loanText}) ไปเป็นการถูกต้องแล้ว`),
                    { size: 32 }
                  ),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 20 },
                children: [run('ลงชื่อ ............................................................ ผู้รับเงิน    วันที่ ..................................................', { size: 32 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Back page: รายการส่งใช้เงินยืม (20 blank rows)
  const backCols = [726, 1300, 1900, 1300, 1300, 1400, 1100]; // sum = 9026
  const backHeader = new TableRow({
    tableHeader: true,
    children: ['ครั้งที่', 'วัน เดือน ปี', 'เงินสด หรือใบสำคัญ', 'จำนวนเงิน', 'คงค้าง', 'ลายมือชื่อผู้รับ', 'ใบรับเลขที่'].map(
      (h, i) =>
        new TableCell({
          width: { size: backCols[i], type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          borders: CELL_BORDERS,
          margins: { top: 60, bottom: 60, left: 40, right: 40 },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [run(h, { bold: true, size: 28 })],
            }),
          ],
        })
    ),
  });

  const blankRows = Array.from({ length: 20 }).map(
    () =>
      new TableRow({
        height: { value: 420, rule: 'atLeast' },
        children: backCols.map(
          (w) =>
            new TableCell({
              width: { size: w, type: WidthType.DXA },
              borders: CELL_BORDERS,
              children: [new Paragraph({ children: [run('', { size: 28 })] })],
            })
        ),
      })
  );

  const backTable = new Table({
    width: { size: 9026, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: backCols,
    rows: [backHeader, ...blankRows],
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 540, right: 1440, bottom: 540, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('- 1 -', { size: 28 })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('(ด้านหน้า)', { size: 28 })],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 0, after: 60 },
            children: [run(f('แบบ กง.006'), { bold: true, size: 32 })],
          }),
          frontTable,
        ],
      },
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 540, right: 1440, bottom: 540, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('- 2 -', { size: 28 })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run('(ด้านหลัง)', { size: 28 })],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 40, after: 120 },
            children: [run('รายการส่งใช้เงินยืม', { bold: true, size: 34 })],
          }),
          backTable,
          new Paragraph({
            spacing: { before: 140, after: 20 },
            children: [
              run('หมายเหตุ  ', { bold: true, size: 28 }),
              run(f('(1) ยื่นต่อ ผู้อำนวยการกองคลัง หัวหน้างานคลัง หัวหน้าแผนกคลัง หรือตำแหน่งอื่นใดที่ปฏิบัติงานเช่นเดียวกันแล้วแต่กรณี'), { size: 28 }),
            ],
          }),
          new Paragraph({
            indent: { left: 960 },
            spacing: { before: 10, after: 10 },
            children: [run(f('(2) ให้ระบุชื่อส่วนงานหรือหน่วยงานที่จ่ายเงินยืม'), { size: 28 })],
          }),
          new Paragraph({
            indent: { left: 960 },
            spacing: { before: 10, after: 10 },
            children: [run(f('(3) ระบุวัตถุประสงค์ที่จะนำเงินยืมไปใช้จ่าย'), { size: 28 })],
          }),
          new Paragraph({
            indent: { left: 960 },
            spacing: { before: 10, after: 60 },
            children: [run(f('(4) เสนอต่อผู้มีอำนาจอนุมัติ'), { size: 28 })],
          }),
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [run(f('พิมพ์ 3 ชุด'), { bold: true, size: 30 })],
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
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

  const purchasedItems = round.items.filter((it) => it.isPurchased);
  const purchasedCount = countPurchasedItems(round.items);
  const totalActual = Math.round(
    purchasedItems.reduce((sum, it) => sum + computeRoundItemTotals(it).total, 0) * 100
  ) / 100;
  const loanAmount = round.loanAmount ?? round.budgetLimit;
  const cashReturn =
    round.cashReturnAmount !== undefined && round.cashReturnAmount !== null
      ? round.cashReturnAmount
      : Math.max(0, Math.round((loanAmount - totalActual) * 100) / 100);

  const vendors = getEffectiveVendorInvoices(round);
  const approvalNo = f(round.approvalDocNo || `${signers.docPrefix}........`);
  const approvalDate = formatThaiFullDate(round.approvalDocDate, useThai);
  const contractNo = f(round.loanContractNo || '........................');
  const contractDate = formatThaiFullDate(round.loanContractDate, useThai);
  const purchaseDateStr = formatThaiFullDate(round.purchaseDate, useThai);
  const deliveryDateStr = formatThaiFullDate(round.deliveryDate || round.purchaseDate, useThai);
  const step3DateStr = formatThaiFullDate(round.step3DocDate, useThai);

  const children: (Paragraph | Table)[] = [];

  // -------------------- PART 1: รายงานสรุปผลการซื้อวัสดุ --------------------
  if (partMode === 'ALL' || partMode === 'SUMMARY') {
    children.push(
      ...buildMemoHeaderBlocks({
        sealBytes,
        urgency: round.step3Urgency || 'ด่วนที่สุด',
        departmentLine: signers.departmentLine,
        docNo: round.step3DocNo || signers.docPrefix,
        docDateText: step3DateStr,
        subject: `รายงานสรุปผลการซื้อวัสดุ จำนวน ${purchasedCount} รายการ โดยวิธีเฉพาะเจาะจง`,
        useThaiDigits: useThai,
      }),
      new Paragraph({
        spacing: { before: 120, after: 80 },
        children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 80 },
        children: [
          run(
            f(
              `ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง ได้รับอนุมัติให้ดำเนินการซื้อ${round.materialCategory} จำนวน ${round.items.length} รายการ ตามบันทึกที่ ${approvalNo} ลงวันที่ ${approvalDate} โดยวิธีเฉพาะเจาะจง ตาม${signers.w804ShortRefText} นั้น`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 20, after: 80 },
        children: [
          run(
            'ผู้รับผิดชอบได้ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพโดยตรง เรียบร้อยแล้ว จึงขอรายงานสรุปผลการจัดซื้อวัสดุตามรายละเอียดดังต่อไปนี้',
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { left: 720 },
        spacing: { before: 30, after: 30 },
        children: [run(f('1. ชื่อผู้ประกอบการ'), { bold: true, size: 32 })],
      })
    );

    if (vendors.length > 0) {
      vendors.forEach((v, idx) => {
        children.push(
          new Paragraph({
            indent: { left: 1080 },
            spacing: { before: 10, after: 10 },
            children: [run(f(`1.${idx + 1} ${v.vendorName}`), { size: 32 })],
          })
        );
      });
    } else {
      children.push(
        new Paragraph({
          indent: { left: 1080 },
          children: [run(f('1.1 ..........................................................'), { size: 32 })],
        })
      );
    }

    children.push(
      new Paragraph({
        indent: { left: 720 },
        spacing: { before: 60, after: 80 },
        children: [run(f('2. รายการ จำนวน และจำนวนเงินที่ได้จัดซื้อ'), { bold: true, size: 32 })],
      })
    );

    // 7-column purchase table (sum = 9355)
    const pCols = [700, 3155, 700, 750, 1050, 1200, 1800];
    const pHeader = new TableRow({
      tableHeader: true,
      children: ['ลำดับที่', 'รายการจัดซื้อ', 'จำนวน', 'หน่วย', 'ราคาต่อหน่วย', 'จำนวนเงิน (บาท)', 'หมายเหตุ'].map(
        (h, i) =>
          new TableCell({
            width: { size: pCols[i], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            borders: CELL_BORDERS,
            shading: { fill: 'F1F5F9' },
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

    const pRows = purchasedItems.map((item) => {
      const hasSubs = Array.isArray(item.subItems) && item.subItems.some((s) => s.isPurchased !== false);
      const activeSubs = hasSubs ? item.subItems!.filter((s) => s.isPurchased !== false) : [];

      const nameParas: Paragraph[] = [new Paragraph({ children: [run(f(item.name), { size: 30 })] })];
      if (hasSubs) {
        activeSubs.forEach((s, sIdx) => {
          const sNo = f(s.subNo || `${item.sortOrder}.${sIdx + 1}`);
          nameParas.push(
            new Paragraph({
              spacing: { before: 20 },
              children: [run(f(`${sNo} ${s.receiptName || s.label}`), { size: 30 })],
            })
          );
        });
      } else if (item.receiptName?.trim()) {
        nameParas.push(
          new Paragraph({
            spacing: { before: 10 },
            children: [run(f(item.receiptName.trim()), { size: 30 })],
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
        children: [
          new TableCell({
            width: { size: pCols[0], type: WidthType.DXA },
            verticalAlign: VerticalAlign.TOP,
            borders: CELL_BORDERS,
            margins: { top: 50, bottom: 50, left: 40, right: 40 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [run(f(item.sortOrder), { size: 30 })],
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

    const invoiceText = vendors
      .map((v) =>
        v.invoiceNo?.trim()
          ? `${f(v.invoiceNo.trim())} (${v.vendorName})`
          : `.................... (${v.vendorName})`
      )
      .join(', ');

    children.push(
      new Table({
        width: { size: 9355, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: pCols,
        rows: [pHeader, ...pRows, totalRow],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 140, after: 100 },
        children: [
          run(
            f(
              `การจัดซื้อครั้งนี้ ไม่เกินวงเงินที่ประมาณไว้และเห็นว่าเป็นราคาที่เหมาะสม และได้ใช้เงินยืมตามสัญญาเลขที่ ${contractNo} ลงวันที่ ${contractDate} ชำระให้แก่ผู้ขายเรียบร้อยแล้ว หลักฐานการชำระเงิน/ใบกำกับภาษี เลขที่ ${invoiceText || '........................'} ลงวันที่ ${purchaseDateStr} และได้ส่งมอบพัสดุไว้ครบถ้วน ถูกต้องแล้ว เมื่อวันที่ ${deliveryDateStr}`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 180 },
        children: [run('จึงเรียนมาเพื่อโปรดทราบ', { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 240, after: 20 },
        children: [run(`(${borrower.fullName})`, { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 0, after: 20 },
        children: [run(borrower.positionInCenter, { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 0, after: 200 },
        children: [run(borrower.centerName, { size: 32 })],
      }),
      buildTwoColSignatureTable(
        [
          { text: f('2. เรียน งานคลังและพัสดุ') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.chairName})`, align: AlignmentType.CENTER, spaceBefore: 320 },
          { text: signers.chairTitleLine1, align: AlignmentType.CENTER },
          { text: signers.chairTitleLine2, align: AlignmentType.CENTER },
        ],
        [
          { text: f('3. เรียน หัวหน้าสำนักงานเลขานุการ ฯ') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.supplyOfficerName})`, align: AlignmentType.CENTER, spaceBefore: 320 },
          { text: signers.supplyOfficerTitle, align: AlignmentType.CENTER },
        ]
      ),
      buildTwoColSignatureTable(
        [
          { text: f('4. เรียน คณบดีคณะพยาบาลศาสตร์') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบตาม 1.') },
          { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 320 },
          { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
        ],
        [
          { text: f('5. ทราบตาม 1.') },
          { text: ' ' },
          { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 320 },
          { text: signers.deanTitle, align: AlignmentType.CENTER },
        ]
      )
    );
  }

  // -------------------- PART 2: บันทึกขออนุมัติเบิกเงินเพื่อส่งใช้คืนเงินยืม --------------------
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
        urgency: round.step3Urgency || 'ด่วนที่สุด',
        departmentLine: signers.departmentLine,
        docNo: round.step3DocNo || signers.docPrefix,
        docDateText: step3DateStr,
        subject: `ขออนุมัติเบิกเงินเพื่อส่งใช้คืนเงินยืม ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท (แบบ กง.006 (พิเศษ)) เลขที่ ${contractNo}`,
        useThaiDigits: useThai,
      }),
      new Paragraph({
        spacing: { before: 140, after: 100 },
        children: [run(f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ'), { size: 32 })],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 120 },
        children: [
          run(
            f(
              `ตามที่ข้าพเจ้าได้ขออนุมัติยืมเงินตามสัญญาการยืมเงิน เพื่อใช้เป็นค่าวัสดุจำนวน ${round.items.length} รายการ จำนวน ${formatMoney(loanAmount)} บาท (${numberToThaiBahtText(loanAmount)}) ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท เลขที่ ${contractNo} ลงวันที่ ${contractDate} โดยใช้เงินสำรองจ่ายจากเงินรายได้ส่วนงาน นั้น`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 140 },
        children: [
          run(
            f(
              `บัดนี้ ได้มีการจัดซื้อวัสดุ จำนวน ${purchasedCount} รายการ แล้ว จึงขอส่งใช้คืนเงินยืม จำนวน ${formatMoney(totalActual)} บาท (${numberToThaiBahtText(totalActual)}) ตามใบสำคัญรับเงินดังแนบ${cashReturnClause}`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 200 },
        children: [run('จึงเรียนมาเพื่อโปรดพิจารณา', { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 260, after: 20 },
        children: [run(`(${borrower.fullName})`, { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 0, after: 20 },
        children: [run(borrower.positionInCenter, { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3600 },
        spacing: { before: 0, after: 280 },
        children: [run(borrower.centerName, { size: 32 })],
      }),
      buildTwoColSignatureTable(
        [
          { text: f('2. เรียน คณบดีคณะพยาบาลศาสตร์') },
          { text: f('    จึงเรียนมาเพื่อโปรดทราบ/อนุมัติ ตาม 1.') },
          { text: `(${signers.secretaryHeadName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
          { text: signers.secretaryHeadTitle, align: AlignmentType.CENTER },
        ],
        [
          { text: f('3. ทราบ/อนุมัติ ตาม 1.') },
          { text: ' ' },
          { text: `(${signers.deanName})`, align: AlignmentType.CENTER, spaceBefore: 360 },
          { text: signers.deanTitle, align: AlignmentType.CENTER },
        ]
      )
    );
  }

  // -------------------- PART 3: ใบสำคัญรับเงิน --------------------
  if (partMode === 'ALL' || partMode === 'RECEIPT') {
    if (children.length > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    const rDate = round.step3DocDate ? new Date(round.step3DocDate) : null;
    const rDay = rDate && !Number.isNaN(rDate.getTime()) ? f(rDate.getDate()) : '..........';
    const rMonth = rDate && !Number.isNaN(rDate.getTime()) ? THAI_MONTHS[rDate.getMonth()] : '....................';
    const rYear = rDate && !Number.isNaN(rDate.getTime()) ? f(rDate.getFullYear() + 543) : '..........';

    const receiptTable = new Table({
      width: { size: 9026, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [6626, 2400],
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 6626, type: WidthType.DXA },
              borders: CELL_BORDERS,
              shading: { fill: 'F1F5F9' },
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run('รายการ', { bold: true, size: 32 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 2400, type: WidthType.DXA },
              borders: CELL_BORDERS,
              shading: { fill: 'F1F5F9' },
              margins: { top: 80, bottom: 80, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run('จำนวนเงิน (บาท)', { bold: true, size: 32 })],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          height: { value: 2400, rule: 'atLeast' },
          children: [
            new TableCell({
              width: { size: 6626, type: WidthType.DXA },
              verticalAlign: VerticalAlign.TOP,
              borders: CELL_BORDERS,
              margins: { top: 140, bottom: 140, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [run(`${round.materialCategory}`, { size: 32 })],
                }),
                new Paragraph({
                  spacing: { before: 60 },
                  children: [run(f(`สัญญายืมเงินเลขที่ ${contractNo}`), { size: 32 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 2400, type: WidthType.DXA },
              verticalAlign: VerticalAlign.TOP,
              borders: CELL_BORDERS,
              margins: { top: 140, bottom: 140, left: 80, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run(f(formatMoney(totalActual)), { size: 32 })],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 6626, type: WidthType.DXA },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run('รวมเป็นเงิน', { bold: true, size: 32 })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 2400, type: WidthType.DXA },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 80, right: 100 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [run(f(formatMoney(totalActual)), { bold: true, size: 32 })],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 200 },
        children: [run('ใบสำคัญรับเงิน', { bold: true, size: 42 })],
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 40, after: 160 },
        children: [run(`วันที่   ${rDay}   เดือน   ${rMonth}   พ.ศ.   ${rYear}`, { size: 32 })],
      }),
      new Paragraph({
        indent: { firstLine: 720 },
        spacing: { before: 40, after: 60 },
        children: [
          run(
            f(
              `ข้าพเจ้า  ${borrower.fullName}   อยู่บ้านเลขที่  ${borrower.addressNo || '..............'}`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        spacing: { before: 20, after: 60 },
        children: [
          run(
            f(
              `ตำบล/แขวง  ${borrower.subdistrict || '..................'}   อำเภอ/เขต  ${borrower.district || '..................'}   จังหวัด  ${borrower.addressProvince || '..................'}`
            ),
            { size: 32 }
          ),
        ],
      }),
      new Paragraph({
        spacing: { before: 20, after: 180 },
        children: [run('ได้รับเงินจาก  คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์  ดังรายการต่อไปนี้', { size: 32 })],
      }),
      receiptTable,
      new Paragraph({
        spacing: { before: 180, after: 280 },
        children: [
          run('จำนวนเงิน (ตัวอักษร)  ', { bold: true, size: 32 }),
          run(`(${numberToThaiBahtText(totalActual)})`, { size: 32 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3200 },
        spacing: { before: 200, after: 140 },
        children: [run('(ลงชื่อ)   ส่งใช้คืนเงินยืม   ผู้รับเงิน', { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3200 },
        spacing: { before: 180, after: 20 },
        children: [run('(ลงชื่อ) .............................................. ผู้จ่ายเงิน', { size: 32 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        indent: { left: 3200 },
        spacing: { before: 20, after: 20 },
        children: [run(`(${borrower.fullName})`, { size: 32 })],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11907, height: 16839 },
            margin: { top: 568, right: 1134, bottom: 568, left: 1418 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
