import { formatDigits, THAI_MONTHS } from '@/lib/ac-memo-docx';
import { escapeHtml } from '@/lib/html-escape';
import {
  buildKong006Fields,
  cleanSingleSpace,
  formatThaiBlankDayMonthYear,
  formatThaiFullDate,
  getEffectiveVendorInvoices,
  getRoundBorrower,
  getRoundSigners,
  normalizeItemForDocument,
} from '@/lib/procurement-docx';
import {
  computeRoundItemTotals,
  countPurchasedItems,
  formatMoney,
  formatNumberClean,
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
  table.official th, table.official td { border: 1px solid #000; padding: 5px 6px; vertical-align: top; }
  table.official th { background: #f1f5f9; text-align: center; font-weight: 700; }
  table.kong { width: 100%; border-collapse: collapse; font-size: 14.5pt; line-height: 1.38; }
  table.kong td, table.kong th { border: 1px solid #000; padding: 5px 8px; vertical-align: top; }
  table.kong-back { width: 100%; border-collapse: collapse; font-size: 13.5pt; line-height: 1.25; }
  table.kong-back th, table.kong-back td { border: 1px solid #000; padding: 2px 4px; vertical-align: middle; }
  table.kong-back th { text-align: center; font-weight: 700; }
  .kong-page { padding: 10mm 16mm 10mm 16mm !important; }
  .kong-indent { text-indent: 1.25cm; }
  .kong-note { font-size: 13.5pt; line-height: 1.35; margin-top: 8px; }
  .kong-note-row { padding-left: 2.2cm; text-indent: -2.2cm; }
  .kong-note-sub { padding-left: 2.2cm; }
  .page-head { text-align: center; font-size: 14pt; margin-bottom: 4px; color: #000; }
  .page-foot { text-align: center; font-size: 14pt; margin-top: 10px; color: #000; }
  @media print {
    body { background: #fff; padding: 0; }
    .page { width: auto; min-height: auto; margin: 0; box-shadow: none; page-break-after: always; padding: 12mm 15mm 12mm 22mm; }
    .page:last-child { page-break-after: auto; }
  }
`;

function renderMemoHeaderHtml(opts: {
  sealUrl: string;
  urgency?: string;
  departmentLine: string;
  docNo: string;
  docDateText: string;
  subject: string;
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
        <div><span class="bold">ที่</span>&nbsp;&nbsp;${f(opts.docNo)}</div>
        <div><span class="bold">วันที่</span>&nbsp;&nbsp;${f(opts.docDateText)}</div>
      </div>
      <div><span class="bold">เรื่อง</span>&nbsp;&nbsp;${f(opts.subject)}</div>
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
  sealUrl = '/images/ku-seal.png'
): string {
  const signers = getRoundSigners(round);
  const borrower = getRoundBorrower(round);
  const normalizedItems = round.items.map(normalizeItemForDocument);
  const pages: string[] = [];

  if (docType === 'STEP1_PRINCIPLE_TOR') {
    const useThai = round.useThaiDigitsStep12;
    const f = (s: string | number) => escapeHtml(formatDigits(s, useThai));

    pages.push(`
      <div class="page">
        ${renderMemoHeaderHtml({
          sealUrl,
          urgency: round.step1Urgency || '',
          departmentLine: signers.departmentLine,
          docNo: round.step1DocNo || signers.docPrefix,
          docDateText: formatThaiBlankDayMonthYear(round.step1DocDate, useThai),
          subject: `ขออนุมัติหลักการจัดซื้อ${round.materialCategory} (วงเงินเล็กน้อยตาม ว 804)`,
          useThaiDigits: useThai,
        })}
        <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ ฯ')}</p>
        <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`${round.reasonText} จึงจำเป็นต้องจัดซื้อ${round.materialCategory}สำหรับใช้ในการเรียนการสอน จำนวน ${normalizedItems.length} รายการ วงเงินงบประมาณ ${formatNumberClean(round.budgetLimit)} บาท (${numberToThaiBahtText(round.budgetLimit)}) รายละเอียดดังต่อไปนี้`, useThai)))}</p>
        <div class="sub-indent thai-dist">${f('1. รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน (ตามเอกสารแนบท้าย)')}</div>
        <div class="sub-indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`2. วงเงินงบประมาณหรือวงเงินที่ประมาณว่าจะซื้อ ${formatNumberClean(round.budgetLimit)} บาท (${numberToThaiBahtText(round.budgetLimit)}) เบิกจ่ายจาก${round.budgetSource} ประจำปีงบประมาณ พ.ศ. ${round.fiscalYear}`, useThai)))}</div>
        <div class="sub-indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`3. ราคากลางของพัสดุที่จะซื้อจำนวน ${formatNumberClean(round.budgetLimit)} บาท (${numberToThaiBahtText(round.budgetLimit)}) (โดยถือว่าวงเงินข้อ 2 เป็นราคากลาง)`, useThai)))}</div>
        <p class="indent" style="margin-top:8px">${escapeHtml(cleanSingleSpace(`ทั้งนี้ ขอให้ ${borrower.fullName} ${borrower.positionInCenter}`))}</p>
        <div class="sub-indent2">${f('1) เป็นผู้รับผิดชอบเพื่อให้เป็นผู้ดำเนินการจัดซื้อ')}</div>
        <div class="sub-indent2">${f('2) เป็นผู้ยืมเงินสำหรับการจัดซื้อ')}</div>
        <div class="sub-indent2">${f('3) เป็นผู้ตรวจรับพัสดุ')}</div>
        <p class="indent thai-dist" style="margin-top:8px">${escapeHtml(cleanSingleSpace(formatDigits(`เพื่อให้การบริหารงานพัสดุมีความคล่องตัวและรวดเร็ว เหมาะสมกับวงเงินการจัดซื้อจัดจ้างที่มีมูลค่าเล็กน้อย จึงเห็นควรดำเนินการตาม ${signers.w804RefText}`, useThai)))}</p>
        <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติหลักการ ให้จัดซื้อ${round.materialCategory}ตามรายการแนบท้าย ภายในวงเงิน ${formatNumberClean(round.budgetLimit)} บาท (${numberToThaiBahtText(round.budgetLimit)}) และมอบหมายงานคลังและพัสดุ ดำเนินการจัดซื้อตามระเบียบกฎหมายที่เกี่ยวข้องต่อไป`, useThai)))}</p>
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
          ? `(${item.subItems!.map((s) => `${f(cleanSingleSpace(s.label))} จำนวน ${fmtQty(s.requestedQty, useThai)} ${f(s.requestedUnit)}`).join(', ')})`
          : `จำนวน ${fmtQty(item.requestedQty, useThai)} ${f(item.requestedUnit)}`;
        return `<div style="margin-bottom:3px">${f(idx + 1)}. ${f(cleanSingleSpace(item.name))} ${qtyStr}</div>`;
      })
      .join('');

    pages.push(`
      <div class="page">
        <div class="center bold" style="font-size:17pt">รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน</div>
        <div class="center bold" style="font-size:17pt;margin-bottom:14px">${f(`การจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`)}</div>
        ${summaryRows}
      </div>
    `);

    const torRowsHtml = normalizedItems
      .map((item, idx) => {
        const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
        const subLines = hasSubs
          ? item.subItems!
              .map((s, sIdx) => `<div><strong>${f(`${idx + 1}.${sIdx + 1}`)}</strong> ${f(cleanSingleSpace(s.label))}${s.specDetail ? ` ${f(cleanSingleSpace(s.specDetail))}` : ''}</div>`)
              .join('')
          : '';
        const qtyCell = hasSubs
          ? item.subItems!.map((s) => `<div>${fmtQty(s.requestedQty, useThai)}</div>`).join('')
          : fmtQty(item.requestedQty, useThai);
        const unitCell = hasSubs
          ? item.subItems!.map((s) => `<div>${f(s.requestedUnit || item.requestedUnit)}</div>`).join('')
          : f(item.requestedUnit);
        return `
          <tr>
            <td class="center" style="width:7%">${f(idx + 1)}</td>
            <td style="width:24%">${escapeHtml(cleanSingleSpace(formatDigits(item.name, useThai)))}</td>
            <td class="thai-dist" style="width:51%">${subLines}${escapeHtml(cleanSingleSpace(formatDigits(item.specification, useThai))).replace(/\n/g, '<br/>')}</td>
            <td class="center" style="width:9%">${qtyCell}</td>
            <td class="center" style="width:9%">${unitCell}</td>
          </tr>
        `;
      })
      .join('');

    pages.push(`
      <div class="page">
        <div class="center bold" style="font-size:17pt">รายละเอียดคุณลักษณะเฉพาะของพัสดุหรือขอบเขตของงาน</div>
        <div class="center bold" style="font-size:17pt;margin-bottom:10px">${f(`การจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`)}</div>
        <table class="official">
          <thead>
            <tr>
              <th>ลำดับที่</th>
              <th>รายการ</th>
              <th>คุณลักษณะเฉพาะของวัสดุ</th>
              <th>จำนวน</th>
              <th>หน่วยนับ</th>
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

    pages.push(`
      <div class="page">
        ${renderMemoHeaderHtml({
          sealUrl,
          urgency: round.step2Urgency || '',
          departmentLine: signers.departmentLine,
          docNo: round.step2DocNo || signers.docPrefix,
          docDateText: formatThaiBlankDayMonthYear(round.step2DocDate, useThai),
          subject: `ขออนุมัติยืมเงินเพื่อใช้ในการจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ`,
          useThaiDigits: useThai,
        })}
        <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่านหัวหน้าสำนักงานเลขานุการ')}</p>
        <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`ตามบันทึกที่ ${round.approvalDocNo || `${signers.docPrefix}........`} ลว. ${formatThaiFullDate(round.approvalDocDate, useThai)} คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ ได้อนุมัติให้ดำเนินการจัดซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ โดยมอบหมายให้${borrower.fullName} ${borrower.positionInCenter} ${borrower.centerName} เป็นผู้มีหน้าที่ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพขายพัสดุโดยตรง พร้อมทั้งตรวจรับพัสดุในครั้งนี้ และจัดทำรายงานสรุปผลการจัดซื้อภายใน 3 วันทำการ นับถัดจากวันที่ได้ดำเนินการจัดซื้อ และรวบรวมเอกสารหลักฐานการรับเงิน นั้น`, useThai)))}</p>
        <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`เพื่อให้การปฏิบัติตามภารกิจต่างๆ ที่มหาวิทยาลัย หรือคณะพยาบาลศาสตร์มอบหมาย บรรลุตามวัตถุประสงค์ ข้าพเจ้าใคร่ขอยืมเงินรายได้ งบดำเนินงาน เพื่อเป็นค่าใช้จ่ายค่า${round.materialCategory} จำนวน ${normalizedItems.length} รายการ เป็นจำนวนเงิน ${formatMoney(loanAmount)} บาท (${numberToThaiBahtText(loanAmount)}) โดยได้แนบสัญญายืมเงินมาพร้อมนี้แล้ว`, useThai)))}</p>
        <p class="indent">จึงเรียนมาเพื่อโปรดพิจารณา</p>
        <div class="sig-right">
          <div class="sig-nowrap">(${escapeHtml(borrower.fullName)})</div>
          <div class="sig-nowrap">${escapeHtml(borrower.positionInCenter)}</div>
          <div class="sig-nowrap">${escapeHtml(borrower.centerName)}</div>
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
    const k = buildKong006Fields(round);

    pages.push(`
      <div class="page kong-page">
        <div class="page-head">- ${escapeHtml(k.PAGE_1)} -</div>
        <div class="right" style="font-size:14pt;margin-bottom:2px">${escapeHtml(k.FORM_CODE)}</div>
        <table class="kong">
          <tr>
            <td style="width:73.6%;padding-top:8px;padding-bottom:8px">
              <div class="center bold" style="font-size:22pt;line-height:1.15;margin-bottom:10px">สัญญาการยืมเงิน</div>
              <div class="thai-dist">${escapeHtml(k.LINE_SUBMIT_TO)}</div>
            </td>
            <td style="width:26.4%;text-align:center;vertical-align:middle;padding-top:10px">
              <div>เลขที่……………………</div>
              <div>วันครบกำหนด</div>
              <div>………………………</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="kong-indent thai-dist">${escapeHtml(k.LINE_BORROWER_NAME_POS)}</div>
              <div class="thai-dist">${escapeHtml(k.LINE_BORROWER_AFFIL)}</div>
              <div class="thai-dist">${escapeHtml(k.LINE_CONTACT_INFO)}</div>
              <div class="thai-dist">${escapeHtml(k.LINE_LOAN_SOURCE)}</div>
              <div class="thai-dist">${escapeHtml(k.LINE_LOAN_PURPOSE)}</div>
            </td>
          </tr>
          <tr>
            <td style="height:56px;vertical-align:top">
              <div>${escapeHtml(k.LINE_ITEM_DESC)}</div>
              <div style="margin-top:8px">${escapeHtml(k.LINE_ITEM_WORDS)}</div>
            </td>
            <td class="right" style="vertical-align:top">${escapeHtml(k.LOAN_MONEY)}</td>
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
              <div class="kong-indent thai-dist">${escapeHtml(k.LINE_VERIFY_AMOUNT)}</div>
              <div>${escapeHtml(k.LINE_WORDS_PAREN)}</div>
              <div style="margin-top:8px">ลงชื่อ…………………………………………..………………………….. &nbsp; วันที่……………………………………………………..………………</div>
              <div class="center bold" style="margin:8px 0 4px 0">คำอนุมัติ</div>
              <div class="kong-indent thai-dist">${escapeHtml(k.LINE_APPROVE_AMOUNT)}</div>
              <div>${escapeHtml(k.LINE_WORDS_PAREN)}</div>
              <div style="margin-top:8px">ลงชื่อ…………………………………………………………..…..ผู้อนุมัติ &nbsp; วันที่…………………………………………………………..………</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div class="center bold" style="margin:4px 0">ใบรับเงิน</div>
              <div class="kong-indent thai-dist">${escapeHtml(k.LINE_RECEIPT_AMOUNT)}</div>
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
    const totalActual = Math.round(
      purchasedItems.reduce((sum, it) => sum + computeRoundItemTotals(it).total, 0) * 100
    ) / 100;
    const loanAmount = round.loanAmount ?? round.budgetLimit;
    const cashReturn =
      round.cashReturnAmount !== undefined && round.cashReturnAmount !== null
        ? round.cashReturnAmount
        : Math.max(0, Math.round((loanAmount - totalActual) * 100) / 100);
    const vendors = getEffectiveVendorInvoices(round);
    const contractNo = f(round.loanContractNo || '........................');
    const step3DateBlankDay = formatThaiBlankDayMonthYear(round.step3DocDate, useThai);

    if (docType === 'STEP3_ALL' || docType === 'STEP3_SUMMARY') {
      const vendorListHtml = vendors
        .map((v, idx) => `<div class="sub-indent2">${f(`1.${idx + 1} ${v.vendorName}`)}</div>`)
        .join('');

      const rowsHtml = purchasedItems
        .map((item, pIdx) => {
          const displayNo = pIdx + 1;
          const activeSubs =
            Array.isArray(item.subItems) && item.subItems.filter((s) => s.isPurchased !== false).length > 1
              ? item.subItems.filter((s) => s.isPurchased !== false)
              : [];
          const hasSubs = activeSubs.length > 1;
          const desc = hasSubs
            ? `<div>${f(cleanSingleSpace(item.name))}</div>` +
              activeSubs
                .map((s, sIdx) => `<div>${f(cleanSingleSpace(`${displayNo}.${sIdx + 1} ${s.receiptName || s.label}`))}</div>`)
                .join('')
            : `<div>${f(cleanSingleSpace(item.name))}</div>${item.receiptName ? `<div>${f(cleanSingleSpace(item.receiptName))}</div>` : ''}`;
          const qty = hasSubs
            ? `<div>&nbsp;</div>` + activeSubs.map((s) => `<div>${f(formatNumberClean(Number(s.actualQty ?? s.requestedQty) || 0))}</div>`).join('')
            : f(formatNumberClean(Number(item.actualQty ?? item.requestedQty) || 0));
          const unit = hasSubs
            ? `<div>&nbsp;</div>` + activeSubs.map((s) => `<div>${f(s.actualUnit || s.requestedUnit || item.requestedUnit)}</div>`).join('')
            : f(item.actualUnit || item.requestedUnit);
          const price = hasSubs
            ? `<div>&nbsp;</div>` + activeSubs.map((s) => `<div>${f(formatMoney(Number(s.unitPrice) || 0))}</div>`).join('')
            : f(formatMoney(Number(item.unitPrice) || 0));
          const total = hasSubs
            ? `<div>&nbsp;</div>` +
              activeSubs
                .map((s) => {
                  const lt = s.lineTotal && s.lineTotal > 0 ? s.lineTotal : (Number(s.actualQty ?? s.requestedQty) || 0) * (Number(s.unitPrice) || 0);
                  return `<div>${f(formatMoney(lt))}</div>`;
                })
                .join('')
            : f(formatMoney(computeRoundItemTotals(item).total));
          const vendor = hasSubs ? activeSubs[0]?.vendorName || item.vendorName || '' : item.vendorName || '';

          return `
            <tr>
              <td class="center">${f(displayNo)}</td>
              <td>${desc}</td>
              <td class="center">${qty}</td>
              <td class="center">${unit}</td>
              <td class="right">${price}</td>
              <td class="right">${total}</td>
              <td style="font-size:13pt">${f(vendor)}</td>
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
            subject: `รายงานสรุปผลการซื้อวัสดุ จำนวน ${purchasedCount} รายการ โดยวิธีเฉพาะเจาะจง`,
            useThaiDigits: useThai,
          })}
          <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ')}</p>
          <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`ด้วยศูนย์การเรียนรู้ปฏิบัติการทางการพยาบาลเสมือนจริง ได้รับอนุมัติให้ดำเนินการซื้อ${round.materialCategory} จำนวน ${normalizedItems.length} รายการ ตามบันทึกที่ ${round.approvalDocNo || `${signers.docPrefix}........`} ลงวันที่ ${formatThaiFullDate(round.approvalDocDate, useThai)} โดยวิธีเฉพาะเจาะจง ตาม${signers.w804ShortRefText} นั้น`, useThai)))}</p>
          <p class="indent thai-dist">ผู้รับผิดชอบได้ดำเนินการจัดซื้อกับผู้ประกอบการที่มีอาชีพโดยตรง เรียบร้อยแล้ว จึงขอรายงานสรุปผลการจัดซื้อวัสดุตามรายละเอียดดังต่อไปนี้</p>
          <div class="sub-indent bold">${f('1. ชื่อผู้ประกอบการ')}</div>
          ${vendorListHtml || '<div class="sub-indent2">1.1 ............................</div>'}
          <div class="sub-indent bold" style="margin-top:6px">${f('2. รายการ จำนวน และจำนวนเงินที่ได้จัดซื้อ')}</div>
          <table class="official">
            <thead>
              <tr>
                <th style="width:7%">ลำดับที่</th>
                <th style="width:34%">รายการจัดซื้อ</th>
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
                  <div class="bold">รวมเป็นเงิน (${escapeHtml(numberToThaiBahtText(totalActual))})</div>
                  <div style="font-size:12.5pt">ได้รวมภาษีมูลค่าเพิ่มและค่าใช้จ่ายทั้งปวงไว้ด้วยแล้ว</div>
                </td>
                <td class="right bold">${f(formatMoney(totalActual))}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
          <p class="indent thai-dist" style="margin-top:10px">${escapeHtml(cleanSingleSpace(formatDigits(`การจัดซื้อครั้งนี้ ไม่เกินวงเงินที่ประมาณไว้และเห็นว่าเป็นราคาที่เหมาะสม และได้ใช้เงินยืมตามสัญญาเลขที่ ${round.loanContractNo || '........................'} ลงวันที่ ${formatThaiFullDate(round.loanContractDate, useThai)} ชำระให้แก่ผู้ขายเรียบร้อยแล้ว หลักฐานการชำระเงิน/ใบกำกับภาษี เลขที่ ${vendors.map((v) => `${v.invoiceNo || '..................'} (${v.vendorName})`).join(', ') || '................'} ลงวันที่ ${formatThaiFullDate(round.purchaseDate, useThai)} และได้ส่งมอบพัสดุไว้ครบถ้วน ถูกต้องแล้ว เมื่อวันที่ ${formatThaiFullDate(round.deliveryDate || round.purchaseDate, useThai)}`, useThai)))}</p>
          <p class="indent">จึงเรียนมาเพื่อโปรดทราบ</p>
          <div class="sig-right">
            <div class="sig-nowrap">(${escapeHtml(borrower.fullName)})</div>
            <div class="sig-nowrap">${escapeHtml(borrower.positionInCenter)}</div>
            <div class="sig-nowrap">${escapeHtml(borrower.centerName)}</div>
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
      pages.push(`
        <div class="page">
          ${renderMemoHeaderHtml({
            sealUrl,
            urgency: round.step3Urgency || '',
            departmentLine: signers.departmentLine,
            docNo: round.step3DocNo || signers.docPrefix,
            docDateText: step3DateBlankDay,
            subject: `ขออนุมัติเบิกเงินเพื่อส่งใช้คืนเงินยืม ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท (แบบ กง.006 (พิเศษ)) เลขที่ ${round.loanContractNo || '................'}`,
            useThaiDigits: useThai,
          })}
          <p>${f('1. เรียน  คณบดีคณะพยาบาลศาสตร์ ผ่าน หัวหน้าสำนักงานเลขานุการ ฯ')}</p>
          <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`ตามที่ข้าพเจ้าได้ขออนุมัติยืมเงินตามสัญญาการยืมเงิน เพื่อใช้เป็นค่าวัสดุจำนวน ${normalizedItems.length} รายการ จำนวน ${formatMoney(loanAmount)} บาท (${numberToThaiBahtText(loanAmount)}) ตามสัญญาการยืมเงินเพื่อการจัดซื้อวัสดุวงเงินไม่เกิน ${formatNumberClean(round.budgetLimit)} บาท เลขที่ ${round.loanContractNo || '........................'} ลงวันที่ ${formatThaiFullDate(round.loanContractDate, useThai)} โดยใช้เงินสำรองจ่ายจากเงินรายได้ส่วนงาน นั้น`, useThai)))}</p>
          <p class="indent thai-dist">${escapeHtml(cleanSingleSpace(formatDigits(`บัดนี้ ได้มีการจัดซื้อวัสดุ จำนวน ${purchasedCount} รายการ แล้ว จึงขอส่งใช้คืนเงินยืม จำนวน ${formatMoney(totalActual)} บาท (${numberToThaiBahtText(totalActual)}) ตามใบสำคัญรับเงินดังแนบ${cashReturn > 0 ? ` และคืนเงินสดตามใบเสร็จเล่มที่ ${round.cashReturnReceiptBook || '........'} เลขที่ ${round.cashReturnReceiptNo || '........'} จำนวน ${formatMoney(cashReturn)} บาท (${numberToThaiBahtText(cashReturn)})` : ''}`, useThai)))}</p>
          <p class="indent">จึงเรียนมาเพื่อโปรดพิจารณา</p>
          <div class="sig-right">
            <div class="sig-nowrap">(${escapeHtml(borrower.fullName)})</div>
            <div class="sig-nowrap">${escapeHtml(borrower.positionInCenter)}</div>
            <div class="sig-nowrap">${escapeHtml(borrower.centerName)}</div>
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
      const rDate = round.step3DocDate ? new Date(round.step3DocDate) : new Date();
      const validRDate = !Number.isNaN(rDate.getTime()) ? rDate : new Date();
      const rMonth = escapeHtml(THAI_MONTHS[validRDate.getMonth()]);
      const rYear = f(validRDate.getFullYear() + 543);

      pages.push(`
        <div class="page">
          <div class="center bold" style="font-size:21pt;margin-bottom:16px">ใบสำคัญรับเงิน</div>
          <div class="right" style="margin-bottom:16px">วันที่ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; เดือน ${rMonth} พ.ศ. ${rYear}</div>
          <p class="indent">${escapeHtml(cleanSingleSpace(`ข้าพเจ้า ${borrower.fullName} อยู่บ้านเลขที่ ${formatDigits(borrower.addressNo || '..............', useThai)}`))}</p>
          <p>${escapeHtml(cleanSingleSpace(`ตำบล/แขวง ${borrower.subdistrict || '................'} อำเภอ/เขต ${borrower.district || '................'} จังหวัด ${borrower.addressProvince || '................'}`))}</p>
          <p>ได้รับเงินจาก คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์ ดังรายการต่อไปนี้</p>
          <table class="official">
            <thead>
              <tr>
                <th style="width:75%">รายการ</th>
                <th style="width:25%">จำนวนเงิน (บาท)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="height:150px">
                  <div>${escapeHtml(round.materialCategory)}</div>
                  <div style="margin-top:8px">สัญญายืมเงินเลขที่ ${contractNo}</div>
                </td>
                <td class="right">${f(formatMoney(totalActual))}</td>
              </tr>
              <tr>
                <td class="right bold">รวมเป็นเงิน</td>
                <td class="right bold">${f(formatMoney(totalActual))}</td>
              </tr>
            </tbody>
          </table>
          <p style="margin-top:16px"><span class="bold">จำนวนเงิน (ตัวอักษร)</span> (${escapeHtml(numberToThaiBahtText(totalActual))})</p>
          <div class="sig-right" style="margin-top:40px">
            <div style="margin-bottom:28px">(ลงชื่อ) &nbsp;&nbsp; ส่งใช้คืนเงินยืม &nbsp;&nbsp; ผู้รับเงิน</div>
            <div>(ลงชื่อ) .................................................. ผู้จ่ายเงิน</div>
            <div class="sig-nowrap">(${escapeHtml(borrower.fullName)})</div>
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
<body>${pages.join('')}</body>
</html>`;
}
