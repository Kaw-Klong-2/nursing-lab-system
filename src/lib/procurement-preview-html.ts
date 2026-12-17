import { formatDigits } from '@/lib/ac-memo-docx';
import { escapeHtml } from '@/lib/html-escape';
import {
  analyzeVendorInvoiceDates,
  buildKong006Fields,
  cleanSingleSpace,
  formatThaiBlankDayMonthYear,
  formatThaiFullDate,
  getEffectiveVendorInvoices,
  getRoundBorrower,
  getRoundSigners,
  getUniqueVendorNames,
  normalizeItemForDocument,
} from '@/lib/procurement-docx';
import {
  computeRoundItemTotals,
  countPurchasedItems,
  formatMoney,
  formatNumberClean,
  formatReceiptNameWithParens,
  numberToThaiBahtText,
  ProcurementRoundDTO,
} from '@/lib/procurement-types';

export type ProcurementPreviewType =
  | 'STEP1_PRINCIPLE_TOR'
  | 'STEP2_LOAN_MEMO'
  | 'STEP2_KONG006'
  | 'STEP3_ALL'
  | 'STEP3_SUMMARY'
  | 'STEP3_SETTLEMENT'
  | 'STEP3_RECEIPT';

export interface ProcurementPreviewOptions {
  highlightDynamic?: boolean;
}

const A4_BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap');
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    background: #e2e8f0;
    font-family: 'TH Sarabun New', 'TH SarabunPSK', 'Sarabun', sans-serif;
    font-size: 15.5pt;
    line-height: 1.42;
    color: #000;
  }
  .page {
    width: 210mm;
    min-height: 297mm;
    margin: 0 auto 16px auto;
    background: #fff;
    padding: 14mm 16mm 14mm 23mm;
    box-shadow: 0 4px 18px rgba(15, 23, 42, 0.14);
    position: relative;
  }
  .memo-top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .memo-seal { width: 62px; height: 62px; object-fit: contain; }
  .memo-title { font-size: 28pt; font-weight: 700; text-align: center; flex: 1; line-height: 1.05; }
  .memo-urgency { width: 84px; text-align: right; font-size: 17pt; font-weight: 700; color: #dc2626; align-self: flex-start; }
  .memo-meta { margin-bottom: 10px; }
  .memo-meta-row { display: grid; grid-template-columns: 50% 50%; gap: 8px; }
  .bold { font-weight: 700; }
  p { margin: 5px 0; text-align: left; }
  .thai-dist { text-align: justify; text-justify: inter-character; }
  .indent { text-indent: 1.8cm; }
  .sub-indent { padding-left: 1.8cm; margin: 2px 0; }
  .sub-indent2 { padding-left: 2.6cm; margin: 2px 0; }
  .center { text-align: center; }
  .right { text-align: right; }
  .sig-right {
    width: 58%;
    margin-left: auto;
    text-align: center;
    margin-top: 26px;
    margin-bottom: 16px;
    break-inside: avoid;
  }
  .sig-grid {
    display: grid;
    grid-template-columns: 44% 56%;
    gap: 8px;
    margin-top: 16px;
    break-inside: avoid;
  }
  .sig-box { padding: 2px 4px; }
  .sig-name { text-align: center; margin-top: 34px; }
  .sig-nowrap { white-space: nowrap; font-size: 14.5pt; }
  table.official { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14pt; }
  table.official thead, table.rcp-tbl thead { display: table-header-group; }
  table.official tr, table.rcp-tbl tr { page-break-inside: avoid; break-inside: avoid; }
  table.official th, table.official td { border: 1px solid #000; padding: 5px 6px; vertical-align: top; }
  table.official th { background: transparent; text-align: center; font-weight: 700; white-space: nowrap; }
  .keep-with-table { page-break-after: avoid; break-after: avoid; }
  table.kong { width: 100%; border-collapse: collapse; font-size: 14.5pt; line-height: 1.38; }
  table.kong td, table.kong th { border: 1px solid #000; padding: 5px 8px; vertical-align: top; }
  table.kong-back { width: 100%; border-collapse: collapse; font-size: 13.5pt; line-height: 1.25; }
  table.kong-back th, table.kong-back td { border: 1px solid #000; padding: 2px 4px; vertical-align: middle; }
  table.kong-back th { background: transparent; text-align: center; font-weight: 700; }
  .kong-page { padding: 10mm 16mm 10mm 16mm !important; }
  .kong-indent { text-indent: 1.25cm; }
  .kong-note { font-size: 13.5pt; line-height: 1.35; margin-top: 8px; }
  .kong-note-row { padding-left: 2.2cm; text-indent: -2.2cm; }
  .kong-note-sub { padding-left: 2.2cm; }
  .page-head { text-align: center; font-size: 14pt; margin-bottom: 4px; color: #000; }
  .page-foot { text-align: center; font-size: 14pt; margin-top: 10px; color: #000; }
  /* Receipt Voucher exact underline form styling */
  .rcp-line { line-height: 1.75; margin: 2px 0; }
  .rcp-u {
    display: inline-block;
    border-bottom: 1px solid #000;
    line-height: 1.15;
    padding: 0 6px;
    text-align: center;
  }
  .rcp-u-left {
    display: inline-block;
    border-bottom: 1px solid #000;
    line-height: 1.15;
    padding: 0 8px;
    text-align: left;
  }
  table.rcp-tbl { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 15pt; }
  table.rcp-tbl th, table.rcp-tbl td { border: 1px solid #000; padding: 6px 10px; vertical-align: top; }
  table.rcp-tbl th { background: transparent; text-align: center; font-weight: 700; vertical-align: middle; }
  /* Proofreading highlight mode (Purple in preview, pure Black when printing) */
  body.proof-mode .dyn-val {
    color: #7c3aed;
  }
  @media print {
    body { background: #fff; padding: 0; }
    body.proof-mode .dyn-val { color: #000 !important; }
    .page { width: auto; min-height: auto; margin: 0; box-shadow: none; page-break-after: always; padding: 12mm 15mm 12mm 22mm; }
    .page:last-child { page-break-after: auto; }
  }
`;

function dyn(html: string): string {
  return `<span class="dyn-val">${html}</span>`;
}

function highlightDynamicValuesInText(rawText: string, dynamicValues: string[]): string {
  let out = escapeHtml(rawText);
  // Deduplicate & sort longest first so substrings don't collide
  const unique = Array.from(new Set(dynamicValues.map((v) => cleanSingleSpace(v)).filter((v) => v && !/^…+$/.test(v) && !/^\.+$/.test(v))))
    .sort((a, b) => b.length - a.length);
  for (const val of unique) {
    const escaped = escapeHtml(val);
    if (!escaped) continue;
    // Only wrap occurrences not already inside a dyn-val span
    out = out.split(escaped).join(`__DYN_START__${escaped}__DYN_END__`);
  }
  // Clean nested markers if any substring matched inside a longer match
  let depth = 0;
  const parts = out.split(/(__DYN_START__|__DYN_END__)/);
  let rebuilt = '';
  for (const part of parts) {
    if (part === '__DYN_START__') {
      if (depth === 0) rebuilt += '<span class="dyn-val">';
      depth++;
    } else if (part === '__DYN_END__') {
      depth = Math.max(0, depth - 1);
      if (depth === 0) rebuilt += '</span>';
    } else {
      rebuilt += part;
    }
  }
  return rebuilt;
}

function renderMemoHeaderHtml(opts: {
  sealUrl: string;
  urgency?: string;
  departmentLine: string;
  docNo: string;
  docDateText: string;
  subjectHtml: string;
  useThaiDigits: boolean;
}): string {
  const f = (s: string | number) => escapeHtml(formatDigits(s, opts.useThaiDigits));
  const cleanUrgency = (opts.urgency || '').trim();
  return `
    <div class="memo-top">
      <div style="width:84px">
        ${opts.sealUrl ? `<img src="${escapeHtml(opts.sealUrl)}" class="memo-seal" alt="KU Seal" />` : ''}
      </div>
      <div class="memo-title">บันทึกข้อความ</div>
      <div class="memo-urgency">${escapeHtml(cleanUrgency)}</div>
    </div>
    <div class="memo-meta">
      <div><span class="bold">ส่วนงาน</span>&nbsp;&nbsp;${f(opts.departmentLine)}</div>
      <div class="memo-meta-row">
        <div><span class="bold">ที่</span>&nbsp;&nbsp;${dyn(f(opts.docNo))}</div>
        <div><span class="bold">วันที่</span>&nbsp;&nbsp;${dyn(f(opts.docDateText))}</div>
      </div>
      <div><span class="bold">เรื่อง</span>&nbsp;&nbsp;${opts.subjectHtml}</div>
    </div>
  `;
}

function fmtQty(qty: number, useThaiDigits: boolean): string {
  if (!qty || qty <= 0) return '......';
  return escapeHtml(formatDigits(formatNumberClean(qty), useThaiDigits));
}

export function renderProcurementPreviewHtml(
  round: ProcurementRoundDTO,
  docType: ProcurementPreviewType,
  sealUrl = '/images/ku-seal.png',
  options?: ProcurementPreviewOptions
): string {
  const highlightDynamic = options?.highlightDynamic !== false;
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const normalizedItems = round.items.map(normalizeItemForDocument);
  const pages: string[] = [];

  if (docType === 'STEP1_PRINCIPLE_TOR') {
    const useThai = round.useThaiDigitsStep12;
    const f = (s: string | number) => escapeHtml(formatDigits(s, useThai));
    const catHtml = dyn(f(cleanSingleSpace(round.materialCategory)));
    const countHtml = dyn(f(normalizedItems.length));
    const budgetHtml = dyn(f(formatNumberClean(round.budgetLimit)));
    const budgetWordsHtml = dyn(escapeHtml(numberToThaiBahtText(round.budgetLimit)));
    const budgetSourceHtml = dyn(f(cleanSingleSpace(round.budgetSource)));
    const fiscalYearHtml = dyn(f(round.fiscalYear));
    const reasonHtml = dyn(f(cleanSingleSpace(round.reasonText)));
    const borrowerNameHtml = dyn(escapeHtml(cleanSingleSpace(borrower.fullName)));
    const borrowerPosHtml = dyn(escapeHtml(cleanSingleSpace(borrower.positionInCenter)));

    pages.push(`
      <div class="page">
        ${renderMemoHeaderHtml({
          sealUrl,
          urgency: round.step1Urgency || '',
          departmentLine: signers.departmentLine,
          docNo: round.step1DocNo || signers.docPrefix,
          docDateText: formatThaiBlankDayMonthYear(round.step1DocDate, useThai),
          subjectHtml: `ขออนุมัติหลักการจัดซื้อ${catHtml} (${f('วงเงินเล็กน้อยตาม ว 804')})`,
          useThaiDigits: useThai,
        })}
        <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ ฯ')}</p>
        <p class="indent thai-dist">${reasonHtml} จึงจำเป็นต้องจัดซื้อ${catHtml}สำหรับใช้ในการเรียนการสอน จำนวน ${countHtml} รายการ วงเงินงบประมาณ ${budgetHtml} บาท (${budgetWordsHtml}) รายละเอียดดังต่อไปนี้</p>
        <div class="sub-indent thai-dist">${f('1. รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน (ตามเอกสารแนบท้าย)')}</div>
        <div class="sub-indent thai-dist">${f('2. วงเงินงบประมาณหรือวงเงินที่ประมาณว่าจะซื้อ')} ${budgetHtml} บาท (${budgetWordsHtml}) เบิกจ่ายจาก${budgetSourceHtml} ประจำปีงบประมาณ พ.ศ. ${fiscalYearHtml}</div>
        <div class="sub-indent thai-dist">${f('3. ราคากลางของพัสดุที่จะซื้อจำนวน')} ${budgetHtml} บาท (${budgetWordsHtml}) (${f('โดยถือว่าวงเงินข้อ 2 เป็นราคากลาง')})</div>
        <p class="indent" style="margin-top:8px">ทั้งนี้ ขอให้ ${borrowerNameHtml} ${borrowerPosHtml}</p>
        <div class="sub-indent2">${f('1) เป็นผู้รับผิดชอบเพื่อให้เป็นผู้ดำเนินการจัดซื้อ')}</div>
        <div class="sub-indent2">${f('2) เป็นผู้ยืมเงินสำหรับการจัดซื้อ')}</div>
        <div class="sub-indent2">${f('3) เป็นผู้ตรวจรับพัสดุ')}</div>
        <p class="indent thai-dist" style="margin-top:8px">${escapeHtml(cleanSingleSpace(formatDigits(`เพื่อให้การบริหารงานพัสดุมีความคล่องตัวและรวดเร็ว เหมาะสมกับวงเงินการจัดซื้อจัดจ้างที่มีมูลค่าเล็กน้อย จึงเห็นควรดำเนินการตาม ${signers.w804RefText}`, useThai)))}</p>
        <p class="indent thai-dist">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติหลักการ ให้จัดซื้อ${catHtml}ตามรายการแนบท้าย ภายในวงเงิน ${budgetHtml} บาท (${budgetWordsHtml}) และมอบหมายงานคลังและพัสดุ ดำเนินการจัดซื้อตามระเบียบกฎหมายที่เกี่ยวข้องต่อไป</p>
        <div class="sig-right">
          <div class="sig-nowrap">(${escapeHtml(signers.chairName)})</div>
          <div class="sig-nowrap">${escapeHtml(signers.chairTitleLine1)}</div>
          <div class="sig-nowrap">${escapeHtml(signers.chairTitleLine2)}</div>
        </div>
        <div class="sig-grid">
          <div class="sig-box">
            <div>${f('2. เรียน คณบดีคณะพยาบาลศาสตร์')}</div>
            <div style="padding-left:16px">เพื่อโปรดพิจารณาอนุมัติและมอบงานคลังและพัสดุ</div>
            <div class="sig-name">
              <div class="sig-nowrap">(${escapeHtml(signers.secretaryHeadName)})</div>
              <div class="sig-nowrap">${escapeHtml(signers.secretaryHeadTitle)}</div>
            </div>
          </div>
          <div class="sig-box">
            <div>${f('3. อนุมัติ/มอบงานคลังและพัสดุ')}</div>
            <div>&nbsp;</div>
            <div class="sig-name">
              <div class="sig-nowrap">(${escapeHtml(signers.deanName)})</div>
              <div class="sig-nowrap">${escapeHtml(signers.deanTitle)}</div>
            </div>
          </div>
        </div>
      </div>
    `);

    const summaryRows = normalizedItems
      .map((item, idx) => {
        const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
        const qtyStr = hasSubs
          ? `(${item.subItems!
              .map((s) => `${dyn(f(cleanSingleSpace(s.label)))} จำนวน ${dyn(fmtQty(s.requestedQty, useThai))} ${dyn(f(s.requestedUnit))}`)
              .join(', ')})`
          : `จำนวน ${dyn(fmtQty(item.requestedQty, useThai))} ${dyn(f(item.requestedUnit))}`;
        return `<div style="margin-bottom:3px">${f(idx + 1)}. ${dyn(f(cleanSingleSpace(item.name)))} ${qtyStr}</div>`;
      })
      .join('');

    pages.push(`
      <div class="page">
        <div class="center bold" style="font-size:17pt">รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน</div>
        <div class="center bold" style="font-size:17pt;margin-bottom:14px">การจัดซื้อ${catHtml} จำนวน ${countHtml} รายการ</div>
        ${summaryRows}
      </div>
    `);

    const torRowsHtml = normalizedItems
      .map((item, idx) => {
        const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
        const subLines = hasSubs
          ? item.subItems!
              .map(
                (s, sIdx) =>
                  `<div><strong>${f(`${idx + 1}.${sIdx + 1}`)}</strong> ${dyn(f(cleanSingleSpace(s.label)))}${s.specDetail ? ` ${dyn(f(cleanSingleSpace(s.specDetail)))}` : ''}</div>`
              )
              .join('')
          : '';
        const qtyCell = hasSubs
          ? item.subItems!.map((s) => `<div>${dyn(fmtQty(s.requestedQty, useThai))}</div>`).join('')
          : dyn(fmtQty(item.requestedQty, useThai));
        const unitCell = hasSubs
          ? item.subItems!.map((s) => `<div>${dyn(f(s.requestedUnit || item.requestedUnit))}</div>`).join('')
          : dyn(f(item.requestedUnit));
        return `
          <tr>
            <td class="center" style="width:10%">${f(idx + 1)}</td>
            <td style="width:23%">${dyn(escapeHtml(cleanSingleSpace(formatDigits(item.name, useThai))))}</td>
            <td class="thai-dist" style="width:48%">${subLines}${dyn(escapeHtml(cleanSingleSpace(formatDigits(item.specification, useThai))).replace(/\n/g, '<br/>'))}</td>
            <td class="center" style="width:9%">${qtyCell}</td>
            <td class="center" style="width:10%">${unitCell}</td>
          </tr>
        `;
      })
      .join('');

    pages.push(`
      <div class="page">
        <div class="center bold keep-with-table" style="font-size:17pt">รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน</div>
        <div class="center bold keep-with-table" style="font-size:17pt;margin-bottom:10px">การจัดซื้อ${catHtml} จำนวน ${countHtml} รายการ</div>
        <table class="official">
          <thead>
            <tr>
              <th style="width:10%">ลำดับที่</th>
              <th style="width:23%">รายการ</th>
              <th style="width:48%">คุณลักษณะเฉพาะของวัสดุ</th>
              <th style="width:9%">จำนวน</th>
              <th style="width:10%">หน่วยนับ</th>
            </tr>
          </thead>
          <tbody>${torRowsHtml}</tbody>
        </table>
      </div>
    `);
  }

  if (docType === 'STEP2_LOAN_MEMO') {
    const useThai = round.useThaiDigitsStep12;
    const f = (s: string | number) => escapeHtml(formatDigits(s, useThai));
    const loanAmount = round.loanAmount ?? round.budgetLimit;
    const catHtml = dyn(f(cleanSingleSpace(round.materialCategory)));
    const countHtml = dyn(f(normalizedItems.length));
    const appNoHtml = dyn(f(round.approvalDocNo || `${signers.docPrefix}........`));
    const appDateHtml = dyn(escapeHtml(formatThaiFullDate(round.approvalDocDate, useThai)));
    const borrowerNameHtml = dyn(escapeHtml(cleanSingleSpace(borrower.fullName)));
    const borrowerPosHtml = dyn(escapeHtml(cleanSingleSpace(borrower.positionInCenter)));
    const borrowerCenterHtml = dyn(escapeHtml(cleanSingleSpace(borrower.centerName)));
    const loanMoneyHtml = dyn(f(formatMoney(loanAmount)));
    const loanWordsHtml = dyn(escapeHtml(numberToThaiBahtText(loanAmount)));

    pages.push(`
      <div class="page">
        ${renderMemoHeaderHtml({
          sealUrl,
          urgency: round.step2Urgency || '',
          departmentLine: signers.departmentLine,
          docNo: round.step2DocNo || signers.docPrefix,
          docDateText: formatThaiBlankDayMonthYear(round.step2DocDate, useThai),
          subjectHtml: `ขออนุมัติยืมเงินเพื่อใช้ในการจัดซื้อ${catHtml} จำนวน ${countHtml} รายการ`,
          useThaiDigits: useThai,
        })}
        <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ')}</p>
        <p class="indent thai-dist">ตามบันทึกที่ ${appNoHtml} ลว. ${appDateHtml} คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ ได้อนุมัติให้ดำเนินการจัดซื้อ${catHtml} จำนวน ${countHtml} รายการ โดยมอบหมายให้${borrowerNameHtml} ${borrowerPosHtml} ${borrowerCenterHtml} เป็นผู้มีหน้าที่ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพขายพัสดุโดยตรง พร้อมทั้งตรวจรับพัสดุในครั้งนี้ และจัดทำรายงานสรุปผลการจัดซื้อภายใน ${f('3')} วันทำการ นับถัดจากวันที่ได้ดำเนินการจัดซื้อ และรวบรวมเอกสารหลักฐานการรับเงิน นั้น</p>
        <p class="indent thai-dist">เพื่อให้การปฏิบัติตามภารกิจต่างๆ ที่มหาวิทยาลัย หรือคณะพยาบาลศาสตร์มอบหมาย บรรลุตามวัตถุประสงค์ ข้าพเจ้าใคร่ขอยืมเงินรายได้ งบดำเนินงาน เพื่อเป็นค่าใช้จ่ายค่า${catHtml} จำนวน ${countHtml} รายการ เป็นจำนวนเงิน ${loanMoneyHtml} บาท (${loanWordsHtml}) โดยได้แนบสัญญายืมเงินมาพร้อมนี้แล้ว</p>
        <p class="indent">จึงเรียนมาเพื่อโปรดพิจารณา</p>
        <div class="sig-right">
          <div class="sig-nowrap">(${borrowerNameHtml})</div>
          <div class="sig-nowrap">${borrowerPosHtml}</div>
          <div class="sig-nowrap">${borrowerCenterHtml}</div>
        </div>
        <div class="sig-grid">
          <div class="sig-box">
            <div>${f('2. เรียน คณบดีคณะพยาบาลศาสตร์')}</div>
            <div style="padding-left:16px">เพื่อโปรดพิจารณาอนุมัติ</div>
            <div class="sig-name">
              <div class="sig-nowrap">(${escapeHtml(signers.secretaryHeadName)})</div>
              <div class="sig-nowrap">${escapeHtml(signers.secretaryHeadTitle)}</div>
            </div>
          </div>
          <div class="sig-box">
            <div>${f('3. อนุมัติ')}</div>
            <div>&nbsp;</div>
            <div class="sig-name">
              <div class="sig-nowrap">(${escapeHtml(signers.deanName)})</div>
              <div class="sig-nowrap">${escapeHtml(signers.deanTitle)}</div>
            </div>
          </div>
        </div>
      </div>
    `);
  }

  if (docType === 'STEP2_KONG006') {
    const useThai = round.useThaiDigitsStep12;
    const fStr = (s: string | number) => formatDigits(s, useThai);
    const k = buildKong006Fields(round);
    const loanAmount = round.loanAmount ?? round.budgetLimit;
    const loanMoney = fStr(formatMoney(loanAmount));
    const loanText = numberToThaiBahtText(loanAmount);
    const hasBorrower = Boolean(round.borrowerSnapshot?.fullName?.trim());
    const sourceYearText = cleanSingleSpace(fStr(`${signers.defaultLoanSourceTemplate} ${round.fiscalYear}`));
    const purposeText = cleanSingleSpace(fStr(`จัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`));

    const hl = (line: string, vals: string[]) => highlightDynamicValuesInText(line, vals);

    pages.push(`
      <div class="page kong-page">
        <div class="page-head">- ${escapeHtml(k.PAGE_1)} -</div>
        <div class="right" style="font-size:14pt;margin-bottom:2px">${escapeHtml(k.FORM_CODE)}</div>
        <table class="kong">
          <tr>
            <td style="width:73.6%;padding-top:8px;padding-bottom:8px">
              <div class="center bold" style="font-size:22pt;line-height:1.15;margin-bottom:10px">สัญญาการยืมเงิน</div>
              <div class="thai-dist">${hl(k.LINE_SUBMIT_TO, [borrower.affiliation || 'คณะพยาบาลศาสตร์'])}</div>
            </td>
            <td style="width:26.4%;text-align:center;vertical-align:middle;padding-top:10px">
              <div>เลขที่……………………</div>
              <div>วันครบกำหนด</div>
              <div>………………………</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="kong-indent thai-dist">${hl(k.LINE_BORROWER_NAME_POS, hasBorrower ? [borrower.fullName, borrower.officialPosition || borrower.positionInCenter] : [])}</div>
              <div class="thai-dist">${hl(k.LINE_BORROWER_AFFIL, [borrower.affiliation, borrower.province])}</div>
              <div class="thai-dist">${hl(k.LINE_CONTACT_INFO, [borrower.phone, borrower.email])}</div>
              <div class="thai-dist">${hl(k.LINE_LOAN_SOURCE, [sourceYearText])}</div>
              <div class="thai-dist">${hl(k.LINE_LOAN_PURPOSE, [purposeText])}</div>
            </td>
          </tr>
          <tr>
            <td style="height:56px;vertical-align:top">
              <div>${hl(k.LINE_ITEM_DESC, [cleanSingleSpace(fStr(round.materialCategory)), fStr(normalizedItems.length)])}</div>
              <div style="margin-top:8px">${hl(k.LINE_ITEM_WORDS, [loanText])}</div>
            </td>
            <td class="right" style="vertical-align:top">${dyn(escapeHtml(k.LOAN_MONEY))}</td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="kong-indent thai-dist">ข้าพเจ้าสัญญาว่าจะปฏิบัติตามระเบียบมหาวิทยาลัยเกษตรศาสตร์ว่าด้วยเงินยืมทดรองจ่ายจากเงินรายได้ทุกประการ และจะนำใบสำคัญคู่จ่ายที่ถูกต้องพร้อมทั้งเงินเหลือจ่าย (ถ้ามี) ส่งใช้ภายในระยะเวลาที่กำหนดไว้ตามระเบียบดังกล่าว นับแต่วันครบกำหนดตามสัญญา <span class="bold">ถ้าข้าพเจ้าไม่ส่งคืนเงินยืมตามกำหนด วันที่.............................ข้าพเจ้ายินยอมให้หักเงินเดือน ค่าจ้าง บำเหน็จ บำนาญ หรือเงินอื่นใดอันพึงได้จากมหาวิทยาลัยหรือทางราชการ ชดใช้เงินที่ยืมไปจนครบถ้วนได้ทันที</span></div>
              <div class="kong-indent thai-dist" style="margin-top:10px">ลงชื่อ……………………………………….…………………..ผู้ยืม &nbsp; วันที่……………………………………………………………………</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div>เสนอ คณบดีคณะพยาบาลศาสตร์</div>
              <div class="kong-indent thai-dist">${hl(k.LINE_VERIFY_AMOUNT, [loanMoney])}</div>
              <div>${hl(k.LINE_WORDS_PAREN, [loanText])}</div>
              <div style="margin-top:8px">ลงชื่อ…………………………………………..………………………….. &nbsp; วันที่……………………………………………………..………………</div>
              <div class="center bold" style="margin:8px 0 4px 0">คำอนุมัติ</div>
              <div class="kong-indent thai-dist">${hl(k.LINE_APPROVE_AMOUNT, [loanMoney])}</div>
              <div>${hl(k.LINE_WORDS_PAREN, [loanText])}</div>
              <div style="margin-top:8px">ลงชื่อ…………………………………………………………..…..ผู้อนุมัติ &nbsp; วันที่…………………………………………………………..………</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="center bold" style="margin:4px 0">ใบรับเงิน</div>
              <div class="kong-indent thai-dist">${hl(k.LINE_RECEIPT_AMOUNT, [loanMoney, loanText])}</div>
              <div>ไปเป็นการถูกต้องแล้ว</div>
              <div style="margin-top:8px">ลงชื่อ…………………………………………..…………………..ผู้รับเงิน &nbsp; วันที่…………………………………………………………………</div>
            </td>
          </tr>
        </table>
        <div class="page-foot">(ด้านหน้า)</div>
      </div>
    `);

    const backBlank = Array.from({ length: 24 })
      .map(
        () =>
          `<tr><td style="height:21px">&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`
      )
      .join('');

    pages.push(`
      <div class="page kong-page">
        <div class="page-head">- ${escapeHtml(k.PAGE_2)} -</div>
        <div class="center bold" style="font-size:17pt;margin:4px 0 10px 0">รายการส่งใช้เงินยืม</div>
        <table class="kong-back">
          <colgroup>
            <col style="width:7.3%" />
            <col style="width:12.7%" />
            <col style="width:12.7%" />
            <col style="width:12.7%" />
            <col style="width:4.6%" />
            <col style="width:13.6%" />
            <col style="width:4.6%" />
            <col style="width:20.0%" />
            <col style="width:11.8%" />
          </colgroup>
          <thead>
            <tr>
              <th>ครั้งที่</th>
              <th>วัน เดือน ปี</th>
              <th>เงินสด หรือ<br/>ใบสำคัญ</th>
              <th colspan="2">จำนวนเงิน</th>
              <th colspan="2">คงค้าง</th>
              <th>ลายมือชื่อผู้รับ</th>
              <th>ใบรับเลขที่</th>
            </tr>
          </thead>
          <tbody>${backBlank}</tbody>
        </table>
        <div class="kong-note">
          <div class="kong-note-row"><span class="bold">หมายเหตุ</span>${escapeHtml(k.NOTE_1_BODY)}</div>
          <div class="kong-note-sub">${escapeHtml(k.NOTE_2)}</div>
          <div class="kong-note-sub">${escapeHtml(k.NOTE_3)}</div>
          <div class="kong-note-sub">${escapeHtml(k.NOTE_4)}</div>
          <div class="kong-note-sub" style="margin-top:4px">${escapeHtml(k.PRINT_COPIES)}</div>
        </div>
        <div class="page-foot">(ด้านหลัง)</div>
      </div>
    `);
  }

  if (
    docType === 'STEP3_ALL' ||
    docType === 'STEP3_SUMMARY' ||
    docType === 'STEP3_SETTLEMENT' ||
    docType === 'STEP3_RECEIPT'
  ) {
    const useThai = round.useThaiDigitsStep3;
    const f = (s: string | number) => escapeHtml(formatDigits(s, useThai));
    const purchasedItems = normalizedItems.filter((i) => i.isPurchased);
    const purchasedCount = countPurchasedItems(normalizedItems);
    const totalActual =
      Math.round(purchasedItems.reduce((sum, it) => sum + computeRoundItemTotals(it).total, 0) * 100) / 100;
    const loanAmount = round.loanAmount ?? round.budgetLimit;
    const cashReturn =
      round.cashReturnAmount !== undefined && round.cashReturnAmount !== null
        ? round.cashReturnAmount
        : Math.max(0, Math.round((loanAmount - totalActual) * 100) / 100);
    const vendors = getEffectiveVendorInvoices(round);
    const uniqueVendorNames = getUniqueVendorNames(vendors);
    const invoiceAnalysis = analyzeVendorInvoiceDates(vendors, round.purchaseDate);
    const contractNo = f(round.loanContractNo || '........................');
    const step3DateBlankDay = formatThaiBlankDayMonthYear(round.step3DocDate, useThai);

    const catHtml = dyn(f(cleanSingleSpace(round.materialCategory)));
    const allCountHtml = dyn(f(normalizedItems.length));
    const purchasedCountHtml = dyn(f(purchasedCount));
    const appNoHtml = dyn(f(round.approvalDocNo || `${signers.docPrefix}........`));
    const appDateHtml = dyn(escapeHtml(formatThaiFullDate(round.approvalDocDate, useThai)));
    const contractNoHtml = dyn(contractNo);
    const contractDateHtml = dyn(escapeHtml(formatThaiFullDate(round.loanContractDate, useThai)));
    const deliveryDateHtml = dyn(
      escapeHtml(formatThaiFullDate(round.deliveryDate || invoiceAnalysis.commonDateIso || round.purchaseDate, useThai))
    );
    const totalActualHtml = dyn(f(formatMoney(totalActual)));
    const totalActualWordsHtml = dyn(escapeHtml(numberToThaiBahtText(totalActual)));
    const loanAmountHtml = dyn(f(formatMoney(loanAmount)));
    const loanWordsHtml = dyn(escapeHtml(numberToThaiBahtText(loanAmount)));
    const budgetLimitHtml = dyn(f(formatNumberClean(round.budgetLimit)));
    const borrowerNameHtml = dyn(escapeHtml(cleanSingleSpace(borrower.fullName)));
    const borrowerPosHtml = dyn(escapeHtml(cleanSingleSpace(borrower.positionInCenter)));
    const borrowerCenterHtml = dyn(escapeHtml(cleanSingleSpace(borrower.centerName)));

    if (docType === 'STEP3_ALL' || docType === 'STEP3_SUMMARY') {
      const vendorListHtml = uniqueVendorNames
        .map((vName, idx) => `<div class="sub-indent2">${f(`1.${idx + 1}`)} ${dyn(f(vName))}</div>`)
        .join('');

      const invoiceClauseHtml = (() => {
        if (invoiceAnalysis.entries.length === 0) {
          return `เลขที่ ${dyn('........................')} ลงวันที่ ${dyn(escapeHtml(formatThaiFullDate(round.purchaseDate, useThai)))}`;
        }
        if (invoiceAnalysis.hasMultipleDates) {
          return invoiceAnalysis.entries
            .map((e) => {
              const noHtml = dyn(e.invoiceNo ? f(e.invoiceNo) : '....................');
              const dtHtml = dyn(escapeHtml(formatThaiFullDate(e.effectiveDateIso, useThai)));
              return e.vendorName
                ? `เลขที่ ${noHtml} (${dyn(escapeHtml(e.vendorName))}) ลงวันที่ ${dtHtml}`
                : `เลขที่ ${noHtml} ลงวันที่ ${dtHtml}`;
            })
            .join(', ');
        }
        const listHtml = invoiceAnalysis.entries
          .map((e) => {
            const noHtml = dyn(e.invoiceNo ? f(e.invoiceNo) : '....................');
            return e.vendorName ? `${noHtml} (${dyn(escapeHtml(e.vendorName))})` : noHtml;
          })
          .join(', ');
        return `เลขที่ ${listHtml} ลงวันที่ ${dyn(escapeHtml(formatThaiFullDate(invoiceAnalysis.commonDateIso, useThai)))}`;
      })();

      const rowsHtml = purchasedItems
        .map((item, pIdx) => {
          const displayNo = pIdx + 1;
          const activeSubs =
            Array.isArray(item.subItems) && item.subItems.filter((s) => s.isPurchased !== false).length > 1
              ? item.subItems.filter((s) => s.isPurchased !== false)
              : [];
          const hasSubs = activeSubs.length > 1;
          const desc = hasSubs
            ? `<div>${dyn(f(cleanSingleSpace(item.name)))}</div>` +
              activeSubs
                .map((s, sIdx) => {
                  const rawSubReceipt = (s.receiptName || '').trim();
                  const subReceipt =
                    rawSubReceipt && rawSubReceipt !== (s.label || '').trim()
                      ? formatReceiptNameWithParens(rawSubReceipt)
                      : '';
                  return `<div>${f(`${displayNo}.${sIdx + 1}`)} ${dyn(f(cleanSingleSpace(s.label)))}${subReceipt ? ` ${dyn(f(subReceipt))}` : ''}</div>`;
                })
                .join('')
            : `<div>${dyn(f(cleanSingleSpace(item.name)))}</div>${item.receiptName?.trim() ? `<div>${dyn(f(formatReceiptNameWithParens(item.receiptName)))}</div>` : ''}`;
          const qty = hasSubs
            ? `<div>&nbsp;</div>` +
              activeSubs.map((s) => `<div>${dyn(f(formatNumberClean(Number(s.actualQty ?? s.requestedQty) || 0)))}</div>`).join('')
            : dyn(f(formatNumberClean(Number(item.actualQty ?? item.requestedQty) || 0)));
          const unit = hasSubs
            ? `<div>&nbsp;</div>` + activeSubs.map((s) => `<div>${dyn(f(s.actualUnit || s.requestedUnit || item.requestedUnit))}</div>`).join('')
            : dyn(f(item.actualUnit || item.requestedUnit));
          const price = hasSubs
            ? `<div>&nbsp;</div>` + activeSubs.map((s) => `<div>${dyn(f(formatMoney(Number(s.unitPrice) || 0)))}</div>`).join('')
            : dyn(f(formatMoney(Number(item.unitPrice) || 0)));
          const total = hasSubs
            ? `<div>&nbsp;</div>` +
              activeSubs
                .map((s) => {
                  const lt =
                    s.lineTotal && s.lineTotal > 0
                      ? s.lineTotal
                      : (Number(s.actualQty ?? s.requestedQty) || 0) * (Number(s.unitPrice) || 0);
                  return `<div>${dyn(f(formatMoney(lt)))}</div>`;
                })
                .join('')
            : dyn(f(formatMoney(computeRoundItemTotals(item).total)));
          const vendor = hasSubs ? activeSubs[0]?.vendorName || item.vendorName || '' : item.vendorName || '';

          return `
            <tr>
              <td class="center">${f(displayNo)}</td>
              <td>${desc}</td>
              <td class="center">${qty}</td>
              <td class="center">${unit}</td>
              <td class="right">${price}</td>
              <td class="right">${total}</td>
              <td style="font-size:13pt">${dyn(f(vendor))}</td>
            </tr>
          `;
        })
        .join('');

      pages.push(`
        <div class="page">
          ${renderMemoHeaderHtml({
            sealUrl,
            urgency: round.step3Urgency || '',
            departmentLine: signers.departmentLine,
            docNo: round.step3DocNo || signers.docPrefix,
            docDateText: step3DateBlankDay,
            subjectHtml: `รายงานสรุปผลการซื้อวัสดุ จำนวน ${purchasedCountHtml} รายการ โดยวิธีเฉพาะเจาะจง`,
            useThaiDigits: useThai,
          })}
          <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ')}</p>
          <p class="indent thai-dist">ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง ได้รับอนุมัติให้ดำเนินการซื้อ${catHtml} จำนวน ${allCountHtml} รายการ ตามบันทึกที่ ${appNoHtml} ลงวันที่ ${appDateHtml} โดยวิธีเฉพาะเจาะจง ตาม${escapeHtml(cleanSingleSpace(formatDigits(signers.w804ShortRefText, useThai)))} นั้น</p>
          <p class="indent thai-dist">ผู้รับผิดชอบได้ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพโดยตรง เรียบร้อยแล้ว จึงขอรายงานสรุปผลการจัดซื้อวัสดุตามรายละเอียดดังต่อไปนี้</p>
          <div class="sub-indent bold">${f('1. ชื่อผู้ประกอบการ')}</div>
          ${vendorListHtml || '<div class="sub-indent2">1.1 ............................</div>'}
          <div class="sub-indent bold keep-with-table" style="margin-top:6px">${f('2. รายการ จำนวน และจำนวนเงินที่ได้จัดซื้อ')}</div>
          <table class="official">
            <thead>
              <tr>
                <th style="width:9%">ลำดับที่</th>
                <th style="width:32%">รายการจัดซื้อ</th>
                <th style="width:7%">จำนวน</th>
                <th style="width:8%">หน่วย</th>
                <th style="width:11%">ราคาต่อหน่วย</th>
                <th style="width:13%">จำนวนเงิน (บาท)</th>
                <th style="width:20%">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr>
                <td></td>
                <td colspan="4" class="center">
                  <div class="bold">รวมเป็นเงิน (${totalActualWordsHtml})</div>
                  <div style="font-size:12.5pt">ได้รวมภาษีมูลค่าเพิ่มและค่าใช้จ่ายทั้งปวงไว้ด้วยแล้ว</div>
                </td>
                <td class="right bold">${totalActualHtml}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          <p class="indent thai-dist" style="margin-top:10px">การจัดซื้อครั้งนี้ ไม่เกินวงเงินที่ประมาณไว้และเห็นว่าเป็นราคาที่เหมาะสม และได้ใช้เงินยืมตามสัญญาเลขที่ ${contractNoHtml} ลงวันที่ ${contractDateHtml} ชำระให้แก่ผู้ขายเรียบร้อยแล้ว หลักฐานการชำระเงิน/ใบกำกับภาษี ${invoiceClauseHtml} และได้ส่งมอบพัสดุไว้ครบถ้วน ถูกต้องแล้ว เมื่อวันที่ ${deliveryDateHtml}</p>
          <p class="indent">จึงเรียนมาเพื่อโปรดทราบ</p>
          <div class="sig-right">
            <div class="sig-nowrap">(${borrowerNameHtml})</div>
            <div class="sig-nowrap">${borrowerPosHtml}</div>
            <div class="sig-nowrap">${borrowerCenterHtml}</div>
          </div>
          <div class="sig-grid">
            <div class="sig-box">
              <div>${f('2. เรียน งานคลังและพัสดุ')}</div>
              <div style="padding-left:16px">${f('จึงเรียนมาเพื่อโปรดทราบตาม 1.')}</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.chairName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.chairTitleLine1)}</div>
                <div class="sig-nowrap">${escapeHtml(signers.chairTitleLine2)}</div>
              </div>
            </div>
            <div class="sig-box">
              <div>${f('3. เรียน หัวหน้าสำนักงานเลขานุการ ฯ')}</div>
              <div style="padding-left:16px">${f('จึงเรียนมาเพื่อโปรดทราบตาม 1.')}</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.supplyOfficerName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.supplyOfficerTitle)}</div>
              </div>
            </div>
          </div>
          <div class="sig-grid">
            <div class="sig-box">
              <div>${f('4. เรียน คณบดีคณะพยาบาลศาสตร์')}</div>
              <div style="padding-left:16px">${f('จึงเรียนมาเพื่อโปรดทราบตาม 1.')}</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.secretaryHeadName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.secretaryHeadTitle)}</div>
              </div>
            </div>
            <div class="sig-box">
              <div>${f('5. ทราบตาม 1.')}</div>
              <div>&nbsp;</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.deanName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.deanTitle)}</div>
              </div>
            </div>
          </div>
        </div>
      `);
    }

    if (docType === 'STEP3_ALL' || docType === 'STEP3_SETTLEMENT') {
      const cashClauseHtml =
        cashReturn > 0
          ? ` และคืนเงินสดตามใบเสร็จเล่มที่ ${dyn(f(round.cashReturnReceiptBook || '........'))} เลขที่ ${dyn(f(round.cashReturnReceiptNo || '........'))} จำนวน ${dyn(f(formatMoney(cashReturn)))} บาท (${dyn(escapeHtml(numberToThaiBahtText(cashReturn)))})`
          : '';

      pages.push(`
        <div class="page">
          ${renderMemoHeaderHtml({
            sealUrl,
            urgency: round.step3Urgency || '',
            departmentLine: signers.departmentLine,
            docNo: round.step3DocNo || signers.docPrefix,
            docDateText: step3DateBlankDay,
            subjectHtml: `ขออนุมัติเบิกเงินเพื่อส่งใช้คืนเงินยืม ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${budgetLimitHtml} บาท (${f('แบบ กง.006 (พิเศษ)')}) เลขที่ ${contractNoHtml}`,
            useThaiDigits: useThai,
          })}
          <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ')}</p>
          <p class="indent thai-dist">ตามที่ข้าพเจ้าได้ขออนุมัติยืมเงินตามสัญญาการยืมเงิน เพื่อใช้เป็นค่าวัสดุจำนวน ${allCountHtml} รายการ จำนวน ${loanAmountHtml} บาท (${loanWordsHtml}) ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${budgetLimitHtml} บาท เลขที่ ${contractNoHtml} ลงวันที่ ${contractDateHtml} โดยใช้เงินสำรองจ่ายจากเงินรายได้ส่วนงาน นั้น</p>
          <p class="indent thai-dist">บัดนี้ ได้มีการจัดซื้อวัสดุ จำนวน ${purchasedCountHtml} รายการ แล้ว จึงขอส่งใช้คืนเงินยืม จำนวน ${totalActualHtml} บาท (${totalActualWordsHtml}) ตามใบสำคัญรับเงินดังแนบ${cashClauseHtml}</p>
          <p class="indent">จึงเรียนมาเพื่อโปรดพิจารณา</p>
          <div class="sig-right">
            <div class="sig-nowrap">(${borrowerNameHtml})</div>
            <div class="sig-nowrap">${borrowerPosHtml}</div>
            <div class="sig-nowrap">${borrowerCenterHtml}</div>
          </div>
          <div class="sig-grid">
            <div class="sig-box">
              <div>${f('2. เรียน คณบดีคณะพยาบาลศาสตร์')}</div>
              <div style="padding-left:16px">${f('จึงเรียนมาเพื่อโปรดทราบ/อนุมัติ ตาม 1.')}</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.secretaryHeadName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.secretaryHeadTitle)}</div>
              </div>
            </div>
            <div class="sig-box">
              <div>${f('3. ทราบ/อนุมัติ ตาม 1.')}</div>
              <div>&nbsp;</div>
              <div class="sig-name">
                <div class="sig-nowrap">(${escapeHtml(signers.deanName)})</div>
                <div class="sig-nowrap">${escapeHtml(signers.deanTitle)}</div>
              </div>
            </div>
          </div>
        </div>
      `);
    }

    if (docType === 'STEP3_ALL' || docType === 'STEP3_RECEIPT') {
      const bAddrNo = cleanSingleSpace(borrower.addressNo || '');
      const bSubdist = cleanSingleSpace(borrower.subdistrict || '');
      const bDist = cleanSingleSpace(borrower.district || '');
      const bProv = cleanSingleSpace(borrower.addressProvince || '');

      pages.push(`
        <div class="page">
          <div class="center bold" style="font-size:18pt;margin-bottom:18px">ใบสำคัญรับเงิน</div>
          <div class="rcp-line" style="padding-left:47%">
            วันที่<span class="rcp-u" style="min-width:54px">&nbsp;</span>เดือน<span class="rcp-u" style="min-width:118px">&nbsp;</span>พ.ศ.<span class="rcp-u" style="min-width:50px">&nbsp;</span>
          </div>
          <div class="rcp-line" style="text-indent:2cm">
            ข้าพเจ้า<span class="rcp-u" style="min-width:265px">${borrowerNameHtml}</span>อยู่บ้านเลขที่<span class="rcp-u" style="min-width:110px">${bAddrNo ? dyn(f(bAddrNo)) : '&nbsp;'}</span>
          </div>
          <div class="rcp-line">
            ตำบล/แขวง<span class="rcp-u" style="min-width:142px">${bSubdist ? dyn(escapeHtml(bSubdist)) : '&nbsp;'}</span>อำเภอ/เขต<span class="rcp-u" style="min-width:142px">${bDist ? dyn(escapeHtml(bDist)) : '&nbsp;'}</span>จังหวัด<span class="rcp-u" style="min-width:128px">${bProv ? dyn(escapeHtml(bProv)) : '&nbsp;'}</span>
          </div>
          <div class="rcp-line" style="margin-bottom:10px">
            ได้รับเงินจาก<span class="rcp-u" style="min-width:345px">คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span>ดังรายการต่อไปนี้
          </div>

          <table class="rcp-tbl">
            <thead>
              <tr>
                <th style="width:78.8%;height:42px">รายการ</th>
                <th style="width:21.2%;line-height:1.2">จำนวนเงิน<br/>(บาท)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="height:210px;line-height:1.55">
                  <div>${catHtml}</div>
                  <div>&nbsp;</div>
                  <div>สัญญายืมเงินเลขที่ ${contractNoHtml}</div>
                </td>
                <td class="right">${totalActualHtml}</td>
              </tr>
              <tr>
                <td class="center" style="height:36px;vertical-align:middle">รวมเป็นเงิน</td>
                <td class="right" style="vertical-align:middle">${totalActualHtml}</td>
              </tr>
            </tbody>
          </table>

          <div class="rcp-line" style="margin-top:18px">
            จำนวนเงิน (ตัวอักษร) &nbsp;<span class="rcp-u-left" style="min-width:440px">${totalActualWordsHtml}</span>
          </div>

          <div style="margin-left:47%;margin-top:46px;line-height:1.7">
            <div>(ลงชื่อ) <span class="rcp-u" style="min-width:165px">ส่งใช้คืนเงินยืม</span> ผู้รับเงิน</div>
            <div style="margin-top:52px">(ลงชื่อ) <span class="rcp-u" style="min-width:165px">&nbsp;</span> ผู้จ่ายเงิน</div>
            <div style="padding-left:44px;width:215px;text-align:center" class="sig-nowrap">(${borrowerNameHtml})</div>
          </div>
        </div>
      `);
    }
  }

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(round.roundCode)} - ตัวอย่างเอกสาร</title>
  <style>${A4_BASE_CSS}</style>
</head>
<body class="${highlightDynamic ? 'proof-mode' : ''}">${pages.join('')}</body>
</html>`;
}
