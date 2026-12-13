#!/usr/bin/env node
/**
 * Generate Formal DIP Thailand Copyright Work Sample PDF (โปรแกรมคอมพิวเตอร์)
 * Official Thai legal/government submission layout (TH Sarabun New, monochrome formal layout).
 * Output: docs/dip_copyright/KUNurseLab_V2_DIP_Copyright_WorkSample.pdf
 *
 * Usage:
 *   node scripts/generate-dip-copyright-pdf.mjs --legal-name "ณัฐกุล บำรุงราษฎร์"
 */
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'docs', 'dip_copyright');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Optional CLI argument: --legal-name "..."
const args = process.argv.slice(2);
let legalName = '';
const nameIdx = args.indexOf('--legal-name');
if (nameIdx !== -1 && args[nameIdx + 1]) {
  legalName = args[nameIdx + 1].trim();
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
const MAJOR_VERSION = String(pkg.version || '2').split('.')[0] || '2';
const VERSION_LABEL = `V ${MAJOR_VERSION}`;
const VERSION_SLUG = `V${MAJOR_VERSION}`;
const OWNER_ALIAS = 'KIy{d6]K';
const YEAR_CE = '2026';
const YEAR_BE = '2569';
const TODAY_TH = '8 ธันวาคม พ.ศ. 2569';

// A4 code-frame usable height ~940px -> 63 visual row slots * 14.3px = ~901px (fills frame cleanly)
const SLOTS_PER_PAGE = 63;
const HEADER_SLOTS = 2; // File header bar takes ~2 code rows of vertical space
const MIN_LINES_AFTER_HEADER = 6; // Never strand a file header at the very bottom of a page
const MAX_VISUAL_WIDTH = 108;

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeLine(raw) {
  let line = raw.replace(/\t/g, '  ').replace(/\s+$/, '');
  line = line.replace(/(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z]{20,}|re_[0-9A-Za-z_]{16,})/g, '[REDACTED_SECRET]');
  line = line.replace(/(postgres(?:ql)?:\/\/[^\s'"]+)/gi, '[REDACTED_DB_URL]');
  line = line.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '[REDACTED_EMAIL]');
  return line;
}

/**
 * Estimates visual monospace column width accounting for Thai combining marks (0-width) and base glyphs.
 */
function charVisualWidth(ch) {
  const code = ch.charCodeAt(0);
  // Thai vowels/tone marks above/below take 0 horizontal advance
  if (
    code === 0x0e31 ||
    (code >= 0x0e34 && code <= 0x0e3a) ||
    (code >= 0x0e47 && code <= 0x0e4e)
  ) {
    return 0;
  }
  // Thai base characters in fallback font are slightly narrower/equal to Consolas ASCII
  if (code >= 0x0e00 && code <= 0x0e7f) {
    return 0.95;
  }
  return 1.0;
}

function stringVisualWidth(str) {
  let w = 0;
  for (let i = 0; i < str.length; i++) {
    w += charVisualWidth(str[i]);
  }
  return w;
}

/**
 * Wraps a long line cleanly at spaces/delimiters so words are not awkwardly split in half.
 */
function wrapCodeLine(text, maxWidth) {
  if (stringVisualWidth(text) <= maxWidth) {
    return [text];
  }
  const chunks = [];
  let remaining = text;
  while (stringVisualWidth(remaining) > maxWidth) {
    // Find the last index within maxWidth
    let width = 0;
    let limitIdx = 0;
    for (let i = 0; i < remaining.length; i++) {
      const cw = charVisualWidth(remaining[i]);
      if (width + cw > maxWidth) break;
      width += cw;
      limitIdx = i + 1;
    }
    if (limitIdx <= 0) limitIdx = 1;

    // Avoid splitting right before a Thai combining mark
    while (limitIdx < remaining.length && charVisualWidth(remaining[limitIdx]) === 0) {
      limitIdx++;
    }

    // Try to break cleanly on a delimiter within the last 28 characters of the chunk
    const minBreakIdx = Math.max(12, limitIdx - 28);
    let breakIdx = -1;
    for (let j = limitIdx - 1; j >= minBreakIdx; j--) {
      const ch = remaining[j];
      if (ch === ' ' || ch === ',' || ch === ';' || ch === '(' || ch === '/' || ch === '|') {
        breakIdx = j + 1;
        break;
      }
    }
    const cutIdx = breakIdx > 0 ? breakIdx : limitIdx;
    chunks.push(remaining.slice(0, cutIdx).replace(/\s+$/, ''));
    remaining = remaining.slice(cutIdx).replace(/^\s+/, '');
    if (!remaining) break;
  }
  if (remaining) {
    chunks.push(remaining);
  }
  return chunks;
}

function buildFontFaceCss() {
  const userFontsDir = path.join(os.homedir(), 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts');
  const fontFiles = [
    { file: 'THSarabunNew.ttf', weight: 400, style: 'normal' },
    { file: 'THSarabunNew Bold.ttf', weight: 700, style: 'normal' },
    { file: 'THSarabunNew Italic.ttf', weight: 400, style: 'italic' },
    { file: 'THSarabunNew BoldItalic.ttf', weight: 700, style: 'italic' },
  ];

  const rules = [];
  for (const f of fontFiles) {
    const fullPath = path.join(userFontsDir, f.file);
    if (fs.existsSync(fullPath)) {
      const url = 'file:///' + fullPath.replace(/\\/g, '/').replace(/ /g, '%20');
      rules.push(`
        @font-face {
          font-family: 'THSarabunFormal';
          src: url('${url}') format('truetype');
          font-weight: ${f.weight};
          font-style: ${f.style};
        }`);
    }
  }
  return rules.join('\n');
}

function buildVisualLines(fileSpecs) {
  const visual = [];
  for (const spec of fileSpecs) {
    const abs = path.join(ROOT_DIR, spec.relPath);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing source file: ${spec.relPath}`);
    }
    const rawLines = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').split('\n');
    while (rawLines.length > 0 && rawLines[rawLines.length - 1].trim() === '') {
      rawLines.pop();
    }
    const totalFileLines = rawLines.length;
    let startIdx = 0;
    let endIdx = totalFileLines;
    if (spec.mode === 'head' && spec.count) {
      endIdx = Math.min(totalFileLines, spec.count);
    } else if (spec.mode === 'tail' && spec.count) {
      startIdx = Math.max(0, totalFileLines - spec.count);
      while (
        startIdx < endIdx &&
        (rawLines[startIdx].trim() === '' || rawLines[startIdx].trim() === '}' || rawLines[startIdx].trim() === '};')
      ) {
        startIdx++;
      }
    }

    visual.push({
      type: 'header',
      relPath: spec.relPath,
      desc: spec.desc || '',
      totalFileLines,
      slots: HEADER_SLOTS,
      label: '',
    });

    for (let i = startIdx; i < endIdx; i++) {
      const lineNo = i + 1;
      const clean = sanitizeLine(rawLines[i]);
      const wrapped = wrapCodeLine(clean, MAX_VISUAL_WIDTH);
      wrapped.forEach((chunk, idx) => {
        visual.push({
          type: 'code',
          relPath: spec.relPath,
          origLine: lineNo,
          lineNo: idx === 0 ? String(lineNo) : '↪',
          text: chunk,
          isBlank: chunk.trim() === '',
          slots: 1,
        });
      });
    }
  }
  return visual;
}

/**
 * Smart slot-aware paginator:
 * - Fills each code page evenly up to SLOTS_PER_PAGE
 * - Prevents stranding a file header near the bottom of a page
 * - Avoids starting a new page with an empty blank line
 * - Computes exact printed start–end line numbers for every file header bar
 */
function paginateSmart(visualLines, targetPageCount) {
  const pages = [];
  let currentPage = [];
  let usedSlots = 0;

  for (let i = 0; i < visualLines.length; i++) {
    const item = visualLines[i];

    // Skip empty blank lines right at the top of a new page
    if (currentPage.length === 0 && item.type === 'code' && item.isBlank) {
      continue;
    }

    // If a file header would leave fewer than MIN_LINES_AFTER_HEADER lines on this page, push to next page
    if (
      item.type === 'header' &&
      currentPage.length > 0 &&
      usedSlots + HEADER_SLOTS + MIN_LINES_AFTER_HEADER > SLOTS_PER_PAGE
    ) {
      pages.push(currentPage);
      if (pages.length >= targetPageCount) break;
      currentPage = [];
      usedSlots = 0;
    }

    if (usedSlots + item.slots > SLOTS_PER_PAGE) {
      // Remove any trailing blank lines at bottom of finished page
      while (currentPage.length > 0 && currentPage[currentPage.length - 1].isBlank) {
        currentPage.pop();
      }
      pages.push(currentPage);
      if (pages.length >= targetPageCount) break;
      currentPage = [];
      usedSlots = 0;

      // Skip blank line if it ended up first on the new page
      if (item.type === 'code' && item.isBlank) {
        continue;
      }
    }

    currentPage.push(item);
    usedSlots += item.slots;
  }

  if (pages.length < targetPageCount && currentPage.length > 0) {
    while (currentPage.length > 0 && currentPage[currentPage.length - 1].isBlank) {
      currentPage.pop();
    }
    pages.push(currentPage);
  }

  // Ensure exact targetPageCount
  const finalPages = pages.slice(0, targetPageCount);

  // Compute exact displayed line range per file across the final pages
  const rangeByFile = new Map();
  const includedFiles = [];
  for (const page of finalPages) {
    for (const item of page) {
      if (item.type === 'code' && item.relPath) {
        const cur = rangeByFile.get(item.relPath);
        if (!cur) {
          rangeByFile.set(item.relPath, { start: item.origLine, end: item.origLine });
        } else {
          cur.end = item.origLine;
        }
      }
    }
  }
  for (const page of finalPages) {
    for (const item of page) {
      if (item.type === 'header' && item.relPath) {
        const rng = rangeByFile.get(item.relPath);
        if (rng) {
          item.label = `แฟ้มชุดคำสั่ง (Source File) : ${item.relPath}  [บรรทัดที่ ${rng.start}–${rng.end} จากทั้งหมด ${item.totalFileLines} บรรทัด]`;
          includedFiles.push({
            relPath: item.relPath,
            desc: item.desc,
            start: rng.start,
            end: rng.end,
            total: item.totalFileLines,
          });
        }
      }
    }
  }

  return { pages: finalPages, includedFiles };
}

// Part 1: Appendix A — First 10 pages (Core Platform Metadata, Security Middleware, Session Engine & Database Schema)
const firstPartLines = buildVisualLines([
  { relPath: 'src/lib/system-info.ts', mode: 'all', desc: 'ข้อมูลระบบและลิขสิทธิ์' },
  { relPath: 'src/middleware.ts', mode: 'all', desc: 'ระบบควบคุมสิทธิ์และความปลอดภัยระดับ Edge' },
  { relPath: 'src/lib/session.ts', mode: 'all', desc: 'กลไกเข้ารหัสและตรวจสอบเซสชัน HMAC-SHA256' },
  { relPath: 'prisma/schema.prisma', mode: 'head', count: 400, desc: 'โครงสร้างฐานข้อมูลเชิงสัมพันธ์หลัก' },
]);
const part1 = paginateSmart(firstPartLines, 10);

// Part 2: Appendix B — Last 10 pages (Core Business Logic & Analytics Engine)
const lastPartLines = buildVisualLines([
  { relPath: 'src/lib/approval-scope.ts', mode: 'all', desc: 'ตรรกะขอบเขตสิทธิ์การอนุมัติหลายระดับ' },
  { relPath: 'src/lib/constants/executive-category-groups.ts', mode: 'all', desc: 'การจัดกลุ่มครุภัณฑ์เชิงกลยุทธ์ผู้บริหาร' },
  { relPath: 'src/lib/dispense-helpers.ts', mode: 'tail', count: 220, desc: 'ตรรกะการตัดสต็อกล็อต FEFO และจ่าย-รับคืนพัสดุ' },
  { relPath: 'src/lib/chatbot-sql-engine.ts', mode: 'tail', count: 260, desc: 'เอนจินวิเคราะห์ข้อมูล SQL ภายใต้สิทธิ์ RBAC' },
]);
const part2 = paginateSmart(lastPartLines, 10);

const TOTAL_PAGES = 2 + part1.pages.length + part2.pages.length; // 22 pages

const footerOwnerLabel = legalName
  ? `${escapeHtml(legalName)} (นามแฝง: ${escapeHtml(OWNER_ALIAS)})`
  : `${escapeHtml(OWNER_ALIAS)}`;

const ownerDisplayTable = legalName
  ? `${escapeHtml(legalName)} (นามแฝง: <span class="mono-inline">${escapeHtml(OWNER_ALIAS)}</span>)`
  : `<span class="mono-inline">${escapeHtml(OWNER_ALIAS)}</span> (นามแฝงตามที่ระบุในแบบคำขอ ลข.01)`;

const signerNameLine = legalName ? `( ${escapeHtml(legalName)} )` : `( ${escapeHtml(OWNER_ALIAS)} )`;

function renderFooter(pageNumber) {
  return `
    <div class="page-footer">
      <span>เอกสารผลงานประกอบการแจ้งข้อมูลลิขสิทธิ์ : KUNurse+Lab ${escapeHtml(VERSION_LABEL)} — ลิขสิทธิ์ &copy; ${YEAR_CE} ${footerOwnerLabel}</span>
      <span class="footer-page-num">หน้า ${pageNumber} / ${TOTAL_PAGES}</span>
    </div>`;
}

function renderCodePage(lines, pageNumber, appendixTitle, sheetCounter) {
  const rowsHtml = lines
    .map((entry) => {
      if (entry.type === 'header') {
        return `<div class="code-file-bar">${escapeHtml(entry.label)}</div>`;
      }
      return `<div class="code-row"><span class="ln">${escapeHtml(entry.lineNo)}</span><span class="cd">${escapeHtml(entry.text) || '&nbsp;'}</span></div>`;
    })
    .join('\n');

  return `
  <section class="page code-page">
    <div class="code-header-bar">
      <div class="code-header-left">${escapeHtml(appendixTitle)}</div>
      <div class="code-header-right">แผ่นที่ ${sheetCounter} / 10 &nbsp;|&nbsp; KUNurse+Lab ${escapeHtml(VERSION_LABEL)}</div>
    </div>
    <div class="code-frame">
      ${rowsHtml}
    </div>
    ${renderFooter(pageNumber)}
  </section>`;
}

const modulesList = [
  ['1', 'แดชบอร์ดและภาพรวมผู้บริหาร', 'วิเคราะห์ตัวชี้วัดเชิงกลยุทธ์ 3 ระดับ จัดกลุ่มครุภัณฑ์ 6 กลุ่มหลัก กราฟแนวโน้มรายเดือน และส่งออกรายงาน Excel'],
  ['2', 'คลังพัสดุ ครุภัณฑ์ และล็อตเวชภัณฑ์', 'ทะเบียนครุภัณฑ์รายชิ้น ควบคุมสต็อกวัสดุสิ้นเปลืองตามวันหมดอายุ (FEFO) ตรวจนับยอดคงเหลือ และสร้างสติกเกอร์ QR Code'],
  ['3', 'ตู้เก็บพัสดุและสถานที่จัดเก็บ', 'ระบุพิกัดตู้และชั้นเก็บพัสดุ สร้าง QR Code ประจำตู้และห้องปฏิบัติการ พร้อมระบบตรวจเช็กสต็อกบนอุปกรณ์พกพา'],
  ['4', 'การแบ่งบรรจุและชุดสเตอร์ไรด์', 'บันทึกการแบ่งบรรจุวัสดุปลอดเชื้อ ควบคุมวันหมดอายุของชุดสเตอร์ไรด์ และพิมพ์ฉลาก QR Code ประจำชุด'],
  ['5', 'ชุดอุปกรณ์ฝึกปฏิบัติและกลุ่มย่อยรายวิชา', 'จัดชุดอุปกรณ์ฝึกหัตถการตามรายวิชา เชื่อมโยงรายชื่อนิสิตที่ลงทะเบียนเรียน และติดตามต้นทุนแยกกลุ่มย่อยและหมู่เรียน'],
  ['6', 'การยืม-คืน การเบิก และศูนย์จ่ายพัสดุ', 'ระบบยืม-คืนครุภัณฑ์ เบิกวัสดุสิ้นเปลือง อนุมัติหลายระดับ ออกใบพิมพ์ทางการ A4/80mm และรับคืนวัสดุคงเหลือเข้าคลัง'],
  ['7', 'จุดจ่าย-รับคืนด่วนด้วยสแกนเนอร์ (POS)', 'สแกน QR Code เพื่อจ่ายและรับคืนอุปกรณ์ ณ เคาน์เตอร์ห้องปฏิบัติการ พร้อมออกใบยืนยันการทำรายการ'],
  ['8', 'จองห้องฝึกปฏิบัติการนิสิตและตารางห้อง', 'ระบบจองเวลาฝึกปฏิบัติการด้วยตนเองของนิสิต ปฏิทินรวมการใช้ห้อง บันทึกชั่วโมงฝึกปฏิบัติ และ API ซิงก์ตารางห้องภายนอก'],
  ['9', 'ซ่อมบำรุงและตรวจเช็กสภาพครุภัณฑ์', 'แจ้งซ่อมผ่าน QR Code ทะเบียนประวัติการซ่อมแซม แผนตรวจเช็กสภาพประจำปี และการจัดเก็บเอกสารหลักฐาน'],
  ['10', 'ผู้ใช้งาน สิทธิ์การเข้าถึง และความปลอดภัย', 'ควบคุมสิทธิ์หลายบทบาท (RBAC), Signed Session HMAC-SHA256, Google OAuth, Audit Log และระบบตรวจสอบความสมบูรณ์'],
  ['11', 'ระบบแจ้งเตือนและ Web Push PWA', 'แจ้งเตือนกำหนดคืนอุปกรณ์และสถานะคำขออัตโนมัติ ผ่านอีเมลและ Web Push Notification บนเบราว์เซอร์และมือถือ'],
  ['12', 'รายงานราชการและบันทึกการใช้พลังงาน', 'สรุปรายงานคลังพัสดุ/ครุภัณฑ์ วิเคราะห์ต้นทุนการเรียนการสอน และจัดทำบันทึกข้อความ Word (.docx) การใช้เครื่องปรับอากาศ'],
  ['13', 'ผู้ช่วยวิเคราะห์ข้อมูลอัจฉริยะ (AI Copilot)', 'ระบบผู้ช่วยสืบค้นข้อมูลและสรุปสถานะห้องปฏิบัติการแบบ Read-Only ภายใต้ขอบเขตสิทธิ์ RBAC ของผู้ใช้งานแต่ละบทบาท'],
];

const modulesHtml = modulesList
  .map(
    ([num, title, desc]) => `
    <tr>
      <td class="col-num">${num}</td>
      <td class="col-title">${escapeHtml(title)}</td>
      <td class="col-desc">${escapeHtml(desc)}</td>
    </tr>`
  )
  .join('\n');

const formatTocList = (files) =>
  files
    .map((f) => `${escapeHtml(f.desc)} (<span class="code-ref">${escapeHtml(f.relPath)}</span>)`)
    .join(', ');

const firstPagesHtml = part1.pages
  .map((lines, idx) =>
    renderCodePage(
      lines,
      3 + idx,
      'ภาคผนวก ก : ตัวอย่างชุดคำสั่งโปรแกรมคอมพิวเตอร์ (ส่วนที่ 1 : 10 หน้าแรก)',
      idx + 1
    )
  )
  .join('\n');

const lastPagesHtml = part2.pages
  .map((lines, idx) =>
    renderCodePage(
      lines,
      13 + idx,
      'ภาคผนวก ข : ตัวอย่างชุดคำสั่งโปรแกรมคอมพิวเตอร์ (ส่วนที่ 2 : 10 หน้าสุดท้าย)',
      idx + 1
    )
  )
  .join('\n');

const fontFaceCss = buildFontFaceCss();

const htmlContent = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>เอกสารผลงานประกอบการแจ้งข้อมูลลิขสิทธิ์ — KUNurse+Lab ${escapeHtml(VERSION_LABEL)}</title>
  <style>
    ${fontFaceCss}

    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'THSarabunFormal', 'TH Sarabun New', 'Angsana New', 'Tahoma', sans-serif;
      color: #000000;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .mono-inline {
      font-family: 'Consolas', 'Cascadia Mono', 'Courier New', monospace;
      font-size: 11.5pt;
      font-weight: 700;
    }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 13mm 17mm 11mm 19mm;
      page-break-after: always;
      break-after: page;
      position: relative;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .page.spec-page {
      padding: 12mm 16mm 10mm 18mm;
    }
    .page.code-page {
      padding: 12mm 13mm 10.5mm 13mm;
    }
    .page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* ==================== PAGE 1: OFFICIAL FORMAL COVER ==================== */
    .cover-page {
      justify-content: space-between;
    }
    .official-top {
      text-align: center;
      padding-bottom: 3.5mm;
      border-bottom: 3px double #000000;
    }
    .official-doc-heading {
      font-size: 19pt;
      font-weight: 700;
      line-height: 1.2;
      color: #000000;
    }
    .official-doc-sub {
      font-size: 15.5pt;
      font-weight: 700;
      line-height: 1.25;
      color: #111827;
      margin-top: 1px;
    }
    .official-doc-cat {
      font-size: 14.5pt;
      font-weight: 400;
      color: #1f2937;
      margin-top: 1px;
    }

    .work-title-block {
      text-align: center;
      margin: 4mm 0 3.5mm 0;
      padding: 3.2mm 5mm;
      border-top: 1px solid #111827;
      border-bottom: 1px solid #111827;
      background: #fafafa;
    }
    .work-title-th {
      font-size: 20.5pt;
      font-weight: 700;
      line-height: 1.22;
      color: #000000;
    }
    .work-title-en {
      font-size: 15pt;
      font-weight: 700;
      line-height: 1.25;
      color: #111827;
      margin-top: 1px;
    }

    .formal-section-label {
      font-size: 15pt;
      font-weight: 700;
      margin-bottom: 2mm;
      color: #000000;
    }

    .formal-meta-table {
      width: 100%;
      border-collapse: collapse;
      border: 1.2px solid #000000;
      font-size: 13.8pt;
      line-height: 1.24;
    }
    .formal-meta-table th,
    .formal-meta-table td {
      border: 1px solid #374151;
      padding: 3.5px 9px;
      vertical-align: top;
    }
    .formal-meta-table th {
      background: #f3f4f6;
      font-weight: 700;
      text-align: left;
      width: 32%;
      color: #000000;
    }
    .formal-meta-table td {
      color: #000000;
    }

    .declaration-box {
      margin-top: 3.5mm;
      border: 1px solid #111827;
      padding: 3mm 4.5mm;
      font-size: 13.2pt;
      line-height: 1.28;
      text-align: justify;
    }
    .declaration-title {
      font-weight: 700;
      font-size: 14.2pt;
      margin-bottom: 1px;
      text-decoration: underline;
    }

    .signature-section {
      margin-top: 5mm;
      display: flex;
      justify-content: flex-end;
    }
    .signature-box {
      width: 78mm;
      text-align: center;
      font-size: 13.8pt;
      line-height: 1.35;
    }
    .signature-line {
      margin-bottom: 1px;
    }

    /* ==================== PAGE 2: FORMAL SPECIFICATION ==================== */
    .spec-heading {
      font-size: 16pt;
      font-weight: 700;
      text-align: center;
      padding-bottom: 1.5mm;
      border-bottom: 2px double #000000;
      margin-bottom: 2mm;
    }
    .spec-h2 {
      font-size: 13.5pt;
      font-weight: 700;
      margin-top: 1.5mm;
      margin-bottom: 0.8mm;
      color: #000000;
    }
    .spec-para {
      font-size: 12.2pt;
      line-height: 1.2;
      text-indent: 10mm;
      text-align: justify;
      margin-bottom: 1.2mm;
    }

    .formal-mod-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #000000;
      font-size: 11.2pt;
      line-height: 1.14;
      margin-bottom: 1.5mm;
    }
    .formal-mod-table th {
      background: #f3f4f6;
      color: #000000;
      font-weight: 700;
      border: 1px solid #374151;
      padding: 2px 5px;
      text-align: center;
    }
    .formal-mod-table td {
      border: 1px solid #4b5563;
      padding: 1.5px 5px;
      vertical-align: top;
    }
    .col-num {
      width: 6%;
      text-align: center;
      font-weight: 700;
    }
    .col-title {
      width: 32%;
      font-weight: 700;
    }
    .col-desc {
      width: 62%;
    }

    .spec-list {
      font-size: 11.4pt;
      line-height: 1.18;
      margin-left: 5mm;
      margin-bottom: 0.5mm;
    }
    .spec-list li {
      margin-bottom: 1.5px;
    }
    .code-ref {
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 8pt;
    }

    /* ==================== PAGES 3–22: CODE APPENDICES ==================== */
    .code-header-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 1.5px solid #000000;
      padding-bottom: 3px;
      margin-bottom: 7px;
      flex-shrink: 0;
    }
    .code-header-left {
      font-size: 14pt;
      font-weight: 700;
      color: #000000;
    }
    .code-header-right {
      font-size: 12.5pt;
      font-weight: 700;
      color: #1f2937;
    }
    .code-frame {
      flex: 1;
      border: 1px solid #1f2937;
      background: #ffffff;
      padding: 6px 7px;
      font-family: 'Consolas', 'Cascadia Mono', 'Courier New', monospace;
      font-size: 7.5pt;
      line-height: 1.38;
      overflow: hidden;
    }
    .code-file-bar {
      font-family: 'THSarabunFormal', 'TH Sarabun New', 'Tahoma', sans-serif;
      background: #f3f4f6;
      color: #000000;
      font-weight: 700;
      font-size: 11.8pt;
      height: 24px;
      line-height: 22px;
      padding: 0 7px;
      margin: 2px 0 3px 0;
      border-top: 1px solid #6b7280;
      border-bottom: 1px solid #6b7280;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .code-row {
      display: flex;
      white-space: pre;
      height: 14.3px;
      align-items: baseline;
    }
    .ln {
      width: 32px;
      flex-shrink: 0;
      text-align: right;
      padding-right: 7px;
      margin-right: 7px;
      color: #4b5563;
      border-right: 1px solid #d1d5db;
      font-size: 7pt;
    }
    .cd {
      color: #000000;
      white-space: pre;
      overflow: hidden;
    }

    /* ==================== RUNNING FOOTER ==================== */
    .page-footer {
      margin-top: 8px;
      padding-top: 4px;
      border-top: 1px solid #374151;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5pt;
      color: #1f2937;
      flex-shrink: 0;
    }
    .footer-page-num {
      font-weight: 700;
    }
  </style>
</head>
<body>
  <!-- PAGE 1: OFFICIAL COVER & CREATOR DECLARATION -->
  <section class="page cover-page">
    <div>
      <div class="official-top">
        <div class="official-doc-heading">เอกสารผลงานประกอบการแจ้งข้อมูลลิขสิทธิ์ (แบบ ลข.01)</div>
        <div class="official-doc-sub">ยื่นต่อกรมทรัพย์สินทางปัญญา กระทรวงพาณิชย์</div>
        <div class="official-doc-cat">ประเภทงานวรรณกรรม : โปรแกรมคอมพิวเตอร์ (Computer Program)</div>
      </div>

      <div class="work-title-block">
        <div class="work-title-th">ระบบบริหารจัดการห้องปฏิบัติการพยาบาล (KUNurse+Lab ${escapeHtml(VERSION_LABEL)})</div>
        <div class="work-title-en">KUNurse+Lab ${escapeHtml(VERSION_LABEL)}</div>
      </div>

      <div class="formal-section-label">รายละเอียดผลงานและข้อมูลเจ้าของลิขสิทธิ์</div>
      <table class="formal-meta-table">
        <tr>
          <th>ชื่อผลงาน (ภาษาไทย)</th>
          <td>ระบบบริหารจัดการห้องปฏิบัติการพยาบาล (KUNurse+Lab)</td>
        </tr>
        <tr>
          <th>ชื่อผลงาน (ภาษาอังกฤษ)</th>
          <td>KUNurse+Lab</td>
        </tr>
        <tr>
          <th>รุ่นซอฟต์แวร์ (Version)</th>
          <td>${escapeHtml(VERSION_LABEL)}</td>
        </tr>
        <tr>
          <th>ประเภทและลักษณะงาน</th>
          <td>งานวรรณกรรม — โปรแกรมคอมพิวเตอร์ (Web Application / Progressive Web App)</td>
        </tr>
        <tr>
          <th>เจ้าของลิขสิทธิ์ / ผู้สร้างสรรค์</th>
          <td>${ownerDisplayTable}</td>
        </tr>
        <tr>
          <th>ความเป็นเจ้าของลิขสิทธิ์</th>
          <td>ผู้สร้างสรรค์แต่เพียงผู้เดียว (Sole &amp; Exclusive Ownership)</td>
        </tr>
        <tr>
          <th>ปีที่สร้างสรรค์ผลงาน</th>
          <td>พ.ศ. ${YEAR_BE} (ค.ศ. ${YEAR_CE})</td>
        </tr>
        <tr>
          <th>ส่วนประกอบของเอกสารชุดนี้</th>
          <td>รวมทั้งสิ้น ${TOTAL_PAGES} หน้า ประกอบด้วย หน้าปกและคำรับรอง (หน้า 1), สรุปลักษณะงานและโครงสร้างระบบ (หน้า 2), ภาคผนวก ก : ชุดคำสั่ง 10 หน้าแรก (หน้า 3–12) และ ภาคผนวก ข : ชุดคำสั่ง 10 หน้าสุดท้าย (หน้า 13–22)</td>
        </tr>
        <tr>
          <th>วันที่จัดทำเอกสาร</th>
          <td>${TODAY_TH}</td>
        </tr>
      </table>

      <div class="declaration-box">
        <div class="declaration-title">คำรับรองและคำประกาศสงวนลิขสิทธิ์</div>
        ข้าพเจ้าขอรับรองว่าชุดคำสั่งโปรแกรมคอมพิวเตอร์ (Source Code) โครงสร้างฐานข้อมูล ตรรกะการประมวลผล และองค์ประกอบส่วนติดต่อผู้ใช้งานตามเอกสารฉบับนี้ เป็นผลงานอันมีลิขสิทธิ์ของ <strong>${footerOwnerLabel}</strong> แต่เพียงผู้เดียว สงวนลิขสิทธิ์ตามพระราชบัญญัติลิขสิทธิ์ (All Rights Reserved) โดยเอกสารชุดนี้ได้คัดเลือกตัวอย่างชุดคำสั่งเฉพาะส่วนที่สร้างสรรค์ขึ้นเองจำนวน 10 หน้าแรกและ 10 หน้าสุดท้าย ไม่รวมไลบรารีโอเพนซอร์ส (Open-Source Libraries) ของบุคคลภายนอก และได้ตัดทอนข้อมูลความลับเชิงระบบรวมถึงข้อมูลส่วนบุคคลออกทั้งหมดแล้ว
      </div>

      <div class="signature-section">
        <div class="signature-box">
          <div class="signature-line">ลงชื่อ ......................................................................</div>
          <div>${signerNameLine}</div>
          <div>เจ้าของลิขสิทธิ์ / ผู้สร้างสรรค์</div>
          <div>วันที่ ${TODAY_TH}</div>
        </div>
      </div>
    </div>

    ${renderFooter(1)}
  </section>

  <!-- PAGE 2: FORMAL TECHNICAL SPECIFICATION -->
  <section class="page spec-page">
    <div style="flex: 1;">
      <div class="spec-heading">เอกสารสรุปลักษณะงานและโครงสร้างโปรแกรมคอมพิวเตอร์</div>

      <div class="spec-h2">1. วัตถุประสงค์และลักษณะงานโดยย่อ</div>
      <p class="spec-para">
        โปรแกรมคอมพิวเตอร์ <strong>ระบบบริหารจัดการห้องปฏิบัติการพยาบาล (KUNurse+Lab ${escapeHtml(VERSION_LABEL)})</strong> เป็นเว็บแอปพลิเคชันสำหรับบริหารจัดการทรัพยากรและการเรียนการสอนภาคปฏิบัติของห้องปฏิบัติการพยาบาลอย่างครบวงจร ประกอบด้วย 13 โมดูลการทำงานหลัก ครอบคลุมหน้าจอการใช้งานจำนวน 38 หน้าจอ จุดเชื่อมต่อประมวลผลข้อมูล (API Routes) จำนวน 118 รายการ ตารางโครงสร้างฐานข้อมูลเชิงสัมพันธ์จำนวน 40 ตาราง (Models) และคอมโพเนนต์รวมทั้งไลบรารีที่พัฒนาขึ้นจำนวน 121 แฟ้ม เพื่อสนับสนุนการควบคุมคลังครุภัณฑ์และวัสดุสิ้นเปลือง การยืม-คืน การเบิกจ่าย การจองห้องฝึกปฏิบัติการของนิสิต การซ่อมบำรุง ตลอดจนการวิเคราะห์ข้อมูลต้นทุนและสถิติการใช้งานสำหรับผู้ปฏิบัติงานและผู้บริหาร
      </p>

      <div class="spec-h2">2. โครงสร้างการทำงานหลักของโปรแกรม (13 โมดูล)</div>
      <table class="formal-mod-table">
        <thead>
          <tr>
            <th>ที่</th>
            <th>ชื่อโมดูลการทำงาน</th>
            <th>หน้าที่การทำงานและตรรกะหลักที่พัฒนาขึ้น</th>
          </tr>
        </thead>
        <tbody>
          ${modulesHtml}
        </tbody>
      </table>

      <div class="spec-h2">3. สภาพแวดล้อมและเทคโนโลยีการพัฒนา</div>
      <p class="spec-para" style="text-indent: 0;">
        พัฒนาด้วยภาษา TypeScript 5.x บนสถาปัตยกรรม Next.js 15 (App Router และ Edge Middleware), React 19, Tailwind CSS, ระบบจัดการฐานข้อมูลเชิงสัมพันธ์ PostgreSQL ผ่าน Prisma ORM (40 Models), กลไกยืนยันตัวตน HMAC-SHA256 ผ่าน Web Crypto API, ระบบ Progressive Web App (Web Push Notification), ระบบสร้างและอ่านรหัส QR Code และชุดส่งออกเอกสารมาตรฐาน PDF, Microsoft Word (.docx) และ Microsoft Excel (.xlsx)
      </p>

      <div class="spec-h2">4. สารบัญตัวอย่างชุดคำสั่งโปรแกรมคอมพิวเตอร์แนบท้ายเอกสาร</div>
      <ul class="spec-list">
        <li><strong>ภาคผนวก ก : ตัวอย่างชุดคำสั่งส่วนที่ 1 (หน้า 3–12 : 10 หน้าแรก)</strong> — ประกอบด้วย ${formatTocList(part1.includedFiles)}</li>
        <li><strong>ภาคผนวก ข : ตัวอย่างชุดคำสั่งส่วนที่ 2 (หน้า 13–22 : 10 หน้าสุดท้าย)</strong> — ประกอบด้วย ${formatTocList(part2.includedFiles)}</li>
      </ul>
    </div>

    ${renderFooter(2)}
  </section>

  ${firstPagesHtml}
  ${lastPagesHtml}
</body>
</html>
`;

const htmlPath = path.join(OUT_DIR, `KUNurseLab_${VERSION_SLUG}_DIP_Copyright_WorkSample.html`);
const pdfPath = path.join(OUT_DIR, `KUNurseLab_${VERSION_SLUG}_DIP_Copyright_WorkSample.pdf`);

fs.writeFileSync(htmlPath, htmlContent, 'utf8');

const browserCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browserPath = browserCandidates.find((p) => fs.existsSync(p));
if (!browserPath) {
  throw new Error('Could not locate Chrome or Edge binary to render PDF.');
}

const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
execFileSync(
  browserPath,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--print-to-pdf-no-header',
    `--print-to-pdf=${pdfPath}`,
    fileUrl,
  ],
  { stdio: 'pipe', timeout: 60000 }
);

const stat = fs.statSync(pdfPath);
const sizeKb = (stat.size / 1024).toFixed(1);
console.log(`✅ Created Formal DIP Copyright Work Sample PDF: ${pdfPath} (${sizeKb} KB, ${TOTAL_PAGES} pages)`);
console.log('Part 1 included:', part1.includedFiles.map((f) => `${f.relPath} [${f.start}-${f.end}/${f.total}]`).join(' | '));
console.log('Part 2 included:', part2.includedFiles.map((f) => `${f.relPath} [${f.start}-${f.end}/${f.total}]`).join(' | '));
