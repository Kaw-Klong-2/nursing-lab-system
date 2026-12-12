#!/usr/bin/env node
/**
 * Generate 3 ISO 5807 Orthogonal Straight-Line Flowcharts (No curved arrows)
 * for KUNurse+Lab v2.14.0 Student User Manual.
 *
 * Output:
 *   - manual/flowcharts/student_v214/flowchart_{1,2,3}_v214.{svg,png}
 *   - public/manuals/images/flowchart_{1,2,3}_v214.png
 */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const FLOW_DIR = path.join(ROOT_DIR, 'manual', 'flowcharts', 'student_v214');
const PUBLIC_IMG_DIR = path.join(ROOT_DIR, 'public', 'manuals', 'images');
fs.mkdirSync(FLOW_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_IMG_DIR, { recursive: true });

const BROWSER_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function lines(textArr, cx, cy, lineH = 20, fontSize = 16, fill = '#0f172a', weight = 700) {
  const startY = cy - ((textArr.length - 1) * lineH) / 2 + fontSize * 0.35;
  return textArr
    .map(
      (t, i) =>
        `<text x="${cx}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" font-size="${fontSize}" font-weight="${weight}" fill="${fill}">${esc(t)}</text>`
    )
    .join('\n');
}

// ISO 5807 Shapes
function terminator(cx, cy, w, h, textArr, bg = '#0f766e', stroke = '#115e59', fg = '#ffffff') {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const r = h / 2;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ry="${r}" fill="${bg}" stroke="${stroke}" stroke-width="2.2" filter="url(#shadow)"/>
    ${lines(textArr, cx, cy, 20, 17, fg, 700)}
  </g>`;
}

function processBox(cx, cy, w, h, textArr, bg = '#ffffff', stroke = '#0f766e', fg = '#0f172a', badge = '') {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const badgeSvg = badge
    ? `<rect x="${x + 8}" y="${y - 11}" width="${Math.max(54, badge.length * 7.5 + 16)}" height="20" rx="10" fill="${stroke}"/>
       <text x="${x + 8 + Math.max(54, badge.length * 7.5 + 16) / 2}" y="${y + 3}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">${esc(badge)}</text>`
    : '';
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ry="6" fill="${bg}" stroke="${stroke}" stroke-width="2.2" filter="url(#shadow)"/>
    ${badgeSvg}
    ${lines(textArr, cx, cy, 20, 15.5, fg, 700)}
  </g>`;
}

function dataIO(cx, cy, w, h, textArr, bg = '#e0f2fe', stroke = '#0284c7', fg = '#0c4a6e') {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const skew = 16;
  const pts = `${x + skew},${y} ${x + w},${y} ${x + w - skew},${y + h} ${x},${y + h}`;
  return `<g>
    <polygon points="${pts}" fill="${bg}" stroke="${stroke}" stroke-width="2.2" filter="url(#shadow)"/>
    ${lines(textArr, cx, cy, 19, 15, fg, 700)}
  </g>`;
}

function decision(cx, cy, w, h, textArr, bg = '#fef3c7', stroke = '#d97706', fg = '#78350f') {
  const pts = `${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`;
  return `<g>
    <polygon points="${pts}" fill="${bg}" stroke="${stroke}" stroke-width="2.2" filter="url(#shadow)"/>
    ${lines(textArr, cx, cy, 18, 14.5, fg, 700)}
  </g>`;
}

function docBox(cx, cy, w, h, textArr, bg = '#ede9fe', stroke = '#6d28d9', fg = '#3b0764') {
  const x = cx - w / 2;
  const y = cy - h / 2;
  // Orthogonal sides + clean document wave bottom
  const d = `M ${x} ${y} H ${x + w} V ${y + h - 10} Q ${x + w * 0.75} ${y + h - 20} ${x + w * 0.5} ${y + h - 8} Q ${x + w * 0.25} ${y + h + 3} ${x} ${y + h - 10} Z`;
  return `<g>
    <path d="${d}" fill="${bg}" stroke="${stroke}" stroke-width="2.2" filter="url(#shadow)"/>
    ${lines(textArr, cx, cy - 8, 19, 14.5, fg, 700)}
  </g>`;
}

// Strict 90-degree Orthogonal Straight-Line Arrow (ZERO curves)
function orthoArrow(points, color = '#334155', label = '', labelPos = null) {
  const ptsStr = points.map((p) => `${p[0]},${p[1]}`).join(' ');
  const markerId =
    color === '#dc2626'
      ? 'arrow-red'
      : color === '#0f766e'
      ? 'arrow-teal'
      : color === '#4f46e5'
      ? 'arrow-indigo'
      : 'arrow-slate';
  const lblSvg =
    label && labelPos
      ? `<rect x="${labelPos[0] - (label.length * 4.5 + 10)}" y="${labelPos[1] - 11}" width="${label.length * 9 + 20}" height="20" rx="4" fill="#ffffff" stroke="${color}" stroke-width="1"/>
         <text x="${labelPos[0]}" y="${labelPos[1] + 3.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${color}">${esc(label)}</text>`
      : '';
  return `<g>
    <polyline points="${ptsStr}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="miter" marker-end="url(#${markerId})"/>
    ${lblSvg}
  </g>`;
}

function wrapSvg(w, h, title, subtitle, bodySvg) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <style>
      text { font-family: 'TH Sarabun New', 'TH Sarabun PSK', 'Sarabun', 'Segoe UI', sans-serif; }
    </style>
    <filter id="shadow" x="-6%" y="-6%" width="112%" height="118%">
      <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.09"/>
    </filter>
    <marker id="arrow-slate" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
    <marker id="arrow-teal" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/>
    </marker>
    <marker id="arrow-red" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
    </marker>
    <marker id="arrow-indigo" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5"/>
    </marker>
  </defs>

  <rect width="${w}" height="${h}" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <!-- Title Banner -->
  <rect x="0" y="0" width="${w}" height="74" rx="14" fill="#0f766e"/>
  <rect x="0" y="54" width="${w}" height="20" fill="#0f766e"/>
  <text x="${w / 2}" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">${esc(title)}</text>
  <text x="${w / 2}" y="58" text-anchor="middle" font-size="14.5" font-weight="500" fill="#ccfbf1">${esc(subtitle)}</text>

  ${bodySvg}

  <!-- Legend Footer -->
  <line x1="28" y1="${h - 42}" x2="${w - 28}" y2="${h - 42}" stroke="#cbd5e1" stroke-width="1"/>
  <text x="${w / 2}" y="${h - 18}" text-anchor="middle" font-size="13.5" font-weight="600" fill="#475569">
    มาตรฐาน ISO 5807 (เส้นตรงมุมฉาก) • KUNurse+Lab v2.14.0 คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
  </text>
</svg>`;
}

// ============================================================================
// FLOWCHART 1: OVERALL STUDENT LIFECYCLE (v2.14.0)
// ============================================================================
const flow1 = wrapSvg(
  1040,
  780,
  'ผังงานที่ 2.1: ภาพรวมขั้นตอนการใช้งานระบบ KUNurse+Lab สำหรับนิสิต (v2.14.0)',
  'Overall Student Journey — เข้าสู่ระบบ • แดชบอร์ด • บริการ 3 กลุ่มหลัก • ส่งคืนและบันทึกผล',
  [
    terminator(520, 120, 340, 48, ['เริ่มต้น: เข้าสู่ระบบ (รหัสนิสิต / @ku.th / Google)']),
    orthoArrow([[520, 144], [520, 178]]),
    processBox(520, 212, 470, 62, ['หน้าแดชบอร์ดหลักนิสิต & แถบเมนูมือถือ (Mobile Bottom Nav)', 'ตรวจสถานะยืม-คืน • แจ้งเตือนครบกำหนด • เปิดคู่มือ / สแกน QR']),
    orthoArrow([[520, 243], [520, 276]]),
    decision(520, 326, 280, 96, ['เลือกบริการที่ต้องการ', 'ใช้งานในห้องปฏิบัติการ']),

    // 3 Orthogonal Branches from Decision
    orthoArrow([[380, 326], [190, 326], [190, 412]], '#0f766e', 'ยืม-เบิกอุปกรณ์', [265, 312]),
    orthoArrow([[520, 374], [520, 412]], '#4f46e5', 'จองห้องฝึกซ้อม', [520, 392]),
    orthoArrow([[660, 326], [850, 326], [850, 412]], '#0284c7', 'เช็กสต็อก / แจ้งซ่อม', [770, 312]),

    // Left Branch: Borrow & Requisition
    processBox(190, 452, 290, 72, ['ยืม-เบิก One-Stop / ชุด Kits', 'Visual Catalog + ตะกร้า + กลุ่มย่อย/Sec', 'ตรวจเงื่อนไข Patient Safety Lock'], '#ffffff', '#0f766e', '#0f172a', 'บริการที่ 1'),
    orthoArrow([[190, 488], [190, 520]], '#0f766e'),
    docBox(190, 566, 290, 86, ['รออนุมัติ (แก้ไข/พ่วง BRW-REQ ได้)', 'รับ QR Slip แสดงหน้าเคาน์เตอร์รับของ', 'ใช้งานเสร็จ → ส่งคืนตามกำหนด']),

    // Center Branch: Practice Booking
    processBox(520, 452, 290, 72, ['จองห้องฝึกปฏิบัติด้วยตนเอง', 'เลือกรอบเวลาว่างในปฏิทิน (/practice)', 'กรอกหน้าจองเต็มจอ + เพื่อนร่วมกลุ่ม'], '#ffffff', '#4f46e5', '#0f172a', 'บริการที่ 2'),
    orthoArrow([[520, 488], [520, 520]], '#4f46e5'),
    docBox(520, 566, 290, 86, ['รับบัตร Digital E-Ticket + QR Code', 'สแกน QR Check-in / Check-out หน้าห้อง', 'ระบบสะสมชั่วโมงฝึกซ้อมให้อัตโนมัติ']),

    // Right Branch: Inventory / QR / Maintenance
    processBox(850, 452, 290, 72, ['ตรวจสต็อกคลังพัสดุ (/inventory)', 'หรือกดปุ่มกล้องสแกน QR บนครุภัณฑ์', 'ดูรายละเอียดเครื่อง / ตำแหน่งตู้จัดเก็บ'], '#ffffff', '#0284c7', '#0f172a', 'บริการที่ 3'),
    orthoArrow([[850, 488], [850, 520]], '#0284c7'),
    processBox(850, 562, 290, 76, ['พบอุปกรณ์ชำรุด/เสียหาย?', 'กดแจ้งซ่อมทันทีพร้อมแนบรูปถ่าย', 'ส่งตรงถึงเจ้าหน้าที่ห้องปฏิบัติการ'], '#f0f9ff', '#0284c7'),

    // Converge straight orthogonally to End
    orthoArrow([[190, 608], [190, 646], [520, 646], [520, 672]]),
    orthoArrow([[520, 608], [520, 672]]),
    orthoArrow([[850, 600], [850, 646], [520, 646], [520, 672]]),

    terminator(520, 698, 360, 48, ['เสร็จสิ้น: ระบบบันทึกประวัติและสถิติครบถ้วน'], '#be123c', '#9f1239', '#ffffff'),
  ].join('\n')
);

// ============================================================================
// FLOWCHART 2: ONE-STOP BORROW/REQUISITION + PATIENT SAFETY LOCK (v2.14.0)
// ============================================================================
const flow2 = wrapSvg(
  1040,
  980,
  'ผังงานที่ 2.2: การยืม-เบิกแบบ One-Stop, Visual Catalog และ Patient Safety Lock',
  'One-Stop Borrow & Requisition Workflow — แยกเป้าหมาย Sim-Lab vs คนจริง และรองรับแก้ไข/พ่วงเอกสารก่อนอนุมัติ',
  [
    terminator(520, 118, 360, 46, ['เริ่มต้น: เปิดหน้ายื่นคำขอยืม-เบิก (/borrow/request)']),
    orthoArrow([[520, 141], [520, 172]]),
    dataIO(520, 210, 560, 68, ['เลือกอุปกรณ์ผ่านโหมด Visual Catalog (ใส่ตะกร้า) หรือ โหมดตารางรายการ', 'เลือกรายวิชา + กลุ่มย่อย/หัวข้อแล็บ + หมู่เรียน (Sec) และวันเวลารับ-คืน']),
    orthoArrow([[520, 244], [520, 276]]),
    decision(520, 326, 300, 96, ['เป้าหมายการใช้งานคืออะไร?', '(Patient Safety Lock)']),

    // Left: Sim-Lab
    orthoArrow([[370, 326], [230, 326], [230, 404]], '#0f766e', 'หุ่นจำลอง (Sim-Lab)', [278, 312]),
    processBox(230, 444, 340, 74, ['โหมดฝึกปฏิบัติการกับหุ่นจำลอง', 'อนุญาตเบิกเวชภัณฑ์ฝึกซ้อมเพื่อประหยัดงบฯ', 'ติดป้ายกำกับ "For Simulation Only"'], '#f0fdfa', '#0f766e'),

    // Right: Clinical Patient
    orthoArrow([[670, 326], [810, 326], [810, 404]], '#dc2626', 'คนจริง / คลินิก', [760, 312]),
    processBox(810, 444, 340, 74, ['เปิดล็อกความปลอดภัย Patient Safety Lock', 'ระบบกรองเฉพาะล็อตที่ไม่หมดอายุ 100%', 'ห้ามจ่ายเวชภัณฑ์หมดอายุโดยเด็ดขาด'], '#fef2f2', '#dc2626', '#7f1d1d'),

    // Merge to Submit PENDING
    orthoArrow([[230, 481], [230, 514], [520, 514], [520, 540]], '#0f766e'),
    orthoArrow([[810, 481], [810, 514], [520, 514], [520, 540]], '#dc2626'),

    processBox(520, 574, 560, 64, ['ส่งคำขอ One-Stop สำเร็จ (สถานะ: รออนุมัติ / PENDING)', 'หมายเหตุ: ระหว่างรออนุมัติ นิสิตกดแก้ไขรายการ หรือเพิ่มพ่วง BRW ↔ REQ ได้'], '#ffffff', '#4f46e5'),
    orthoArrow([[520, 606], [520, 636]]),

    decision(520, 682, 310, 88, ['อาจารย์รับทราบ และเจ้าหน้าที่', 'พิจารณาอนุมัติคำขอหรือไม่?']),
    orthoArrow([[675, 682], [875, 682], [875, 760]], '#dc2626', 'ไม่อนุมัติ', [785, 668]),
    processBox(875, 798, 220, 72, ['แจ้งเหตุผลผ่านการแจ้งเตือน', 'นิสิตแก้ไขหรือยื่นคำขอใหม่'], '#fff1f2', '#dc2626', '#7f1d1d'),

    orthoArrow([[520, 726], [520, 744], [430, 744], [430, 760]], '#0f766e', 'อนุมัติแล้ว', [468, 738]),
    docBox(430, 804, 520, 82, ['ออกใบยืม-ใบเบิกพร้อม QR Code (สถานะ: APPROVED)', 'แสดง QR รับอุปกรณ์หน้าเคาน์เตอร์ (DISPENSED) → ส่งคืนตามกำหนด (RETURNED)']),
    orthoArrow([[430, 844], [430, 868], [520, 868], [520, 886]]),
    terminator(520, 908, 300, 44, ['เสร็จสิ้นกระบวนการยืม-เบิก-คืน'], '#be123c', '#9f1239'),
  ].join('\n')
);

// ============================================================================
// FLOWCHART 3: PRACTICE ROOM BOOKING & QR CHECK-IN (v2.14.0)
// ============================================================================
const flow3 = wrapSvg(
  1040,
  830,
  'ผังงานที่ 2.3: การจองห้องฝึกปฏิบัติด้วยตนเอง (/practice/book) และสแกน QR Check-in',
  'Self-Practice Booking & Digital E-Ticket — เลือกรอบเวลา • จองเต็มจอ • เช็คอินหน้าห้องสะสมชั่วโมง',
  [
    terminator(520, 118, 360, 46, ['เริ่มต้น: เข้าเมนู "ขอเข้าฝึกปฏิบัติด้วยตนเอง" (/practice)']),
    orthoArrow([[520, 141], [520, 174]]),
    processBox(520, 206, 480, 60, ['เปิดปฏิทินตารางรอบเวลาฝึกซ้อม (Timetable)', 'ตรวจสอบวัน-เวลา ห้องปฏิบัติการ และจำนวนที่นั่งว่าง (สีเขียว)']),
    orthoArrow([[520, 236], [520, 268]]),
    decision(520, 314, 290, 88, ['รอบเวลาที่ต้องการ', 'ยังมีที่นั่งว่างหรือไม่?']),

    // Full branch -> loop back orthogonally
    orthoArrow([[665, 314], [870, 314], [870, 206], [760, 206]], '#dc2626', 'เต็มแล้ว — เลือกรอบใหม่', [870, 262]),

    orthoArrow([[520, 358], [520, 392]], '#0f766e', 'มีที่นั่งว่าง', [468, 374]),
    dataIO(520, 434, 580, 74, ['เข้าสู่หน้าจองห้องฝึกเต็มจอ (/practice/book)', 'ระบุหัวข้อทักษะ • เลือกรายวิชา + กลุ่มย่อย/หมู่เรียน (Sec)', 'เพิ่มรายชื่อเพื่อนร่วมกลุ่มฝึกและเลือกชุดอุปกรณ์ (ถ้ามี) → กดยืนยันการจอง']),
    orthoArrow([[520, 471], [520, 504]]),
    docBox(520, 540, 480, 68, ['ระบบออกบัตร Digital E-Ticket พร้อม QR Code', 'เปิดดูบัตรได้ตลอดเวลาในแท็บ "การจองของฉัน" บนมือถือ']),
    orthoArrow([[520, 574], [520, 608]]),
    processBox(520, 646, 540, 68, ['มาถึงหน้าห้องปฏิบัติการก่อนเวลานัดหมาย 5–10 นาที', 'สแกน QR Code Check-in ที่จุดลงทะเบียนหน้าห้อง → เข้าฝึกปฏิบัติ', 'เมื่อฝึกเสร็จและเก็บอุปกรณ์เรียบร้อย → สแกน QR Code Check-out']),
    orthoArrow([[520, 680], [520, 712]]),
    terminator(520, 742, 460, 48, ['เสร็จสิ้น: ระบบคำนวณและสะสมชั่วโมงฝึกปฏิบัติให้อัตโนมัติ'], '#0f766e', '#115e59'),
  ].join('\n')
);

const charts = [
  { name: 'flowchart_1_student_lifecycle_v214', svg: flow1, w: 1040, h: 780 },
  { name: 'flowchart_2_borrow_safety_v214', svg: flow2, w: 1040, h: 980 },
  { name: 'flowchart_3_practice_booking_v214', svg: flow3, w: 1040, h: 830 },
];

for (const c of charts) {
  fs.writeFileSync(path.join(FLOW_DIR, `${c.name}.svg`), c.svg, 'utf8');
}

// Render SVGs to crisp Retina 2x PNGs via headless Chrome CDP
class Cdp {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message));
          else res(msg.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

async function renderPngs() {
  const port = 9300 + Math.floor(Math.random() * 400);
  const userDataDir = path.join(ROOT_DIR, `.tmp-chrome-flow-${Date.now()}`);
  fs.mkdirSync(userDataDir, { recursive: true });
  const proc = spawn(
    BROWSER_PATH,
    ['--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${port}`, `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: 'ignore' }
  );

  let target = null;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const list = await r.json();
        target = list.find((t) => t.type === 'page');
        if (target?.webSocketDebuggerUrl) break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }

  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.connect();
  try {
    await cdp.send('Page.enable');
    for (const c of charts) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: c.w,
        height: c.h,
        deviceScaleFactor: 2,
        mobile: false,
      });
      const svgPath = path.join(FLOW_DIR, `${c.name}.svg`);
      const fileUrl = 'file:///' + svgPath.replace(/\\/g, '/');
      await cdp.send('Page.navigate', { url: fileUrl });
      await new Promise((r) => setTimeout(r, 600));
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(data, 'base64');
      fs.writeFileSync(path.join(FLOW_DIR, `${c.name}.png`), buf);
      fs.writeFileSync(path.join(PUBLIC_IMG_DIR, `${c.name}.png`), buf);
      console.log(`✅ Rendered ${c.name}.png (${(buf.length / 1024).toFixed(0)} KB)`);
    }
  } finally {
    cdp.close();
    try { proc.kill('SIGKILL'); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
}

renderPngs().catch((e) => {
  console.error(e);
  process.exit(1);
});
