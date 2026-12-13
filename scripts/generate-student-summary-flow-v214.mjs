#!/usr/bin/env node
/**
 * Generate ONE Glanceable 1-Page Summary Flowchart (5 Frequent Student Missions)
 * Zero URLs, zero technical jargon, crisp orthogonal straight lines, large readable Thai typography.
 *
 * Output:
 *   - manual/flowcharts/student_v214/flowchart_summary_1page_v214.{svg,png}
 *   - public/manuals/images/flowchart_summary_1page_v214.png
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

function renderLines(arr, cx, cy, lh = 22, size = 16.5, fill = '#0f172a', weight = 700) {
  const sy = cy - ((arr.length - 1) * lh) / 2 + size * 0.35;
  return arr
    .map((t, i) => `<text x="${cx}" y="${(sy + i * lh).toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(t)}</text>`)
    .join('\n');
}

function missionCard(x, y, w, h, badge, title, bullets, accent, bg) {
  const bLines = bullets
    .map(
      (b, idx) =>
        `<text x="${x + 20}" y="${y + 72 + idx * 25}" text-anchor="start" font-size="16" font-weight="600" fill="#334155">• ${esc(b)}</text>`
    )
    .join('\n');
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${bg}" stroke="${accent}" stroke-width="2.4" filter="url(#shadow)"/>
    <rect x="${x}" y="${y}" width="${w}" height="42" rx="14" fill="${accent}"/>
    <rect x="${x}" y="${y + 26}" width="${w}" height="16" fill="${accent}"/>
    <rect x="${x + 14}" y="${y + 9}" width="78" height="24" rx="12" fill="rgba(255,255,255,0.25)"/>
    <text x="${x + 53}" y="${y + 25.5}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">${esc(badge)}</text>
    <text x="${x + 104}" y="${y + 26.5}" text-anchor="start" font-size="18.5" font-weight="800" fill="#ffffff">${esc(title)}</text>
    ${bLines}
  </g>`;
}

function arrow(pts, color = '#475569') {
  const p = pts.map((pt) => `${pt[0]},${pt[1]}`).join(' ');
  return `<polyline points="${p}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="miter" marker-end="url(#arr)"/>`;
}

const W = 1080;
const H = 980;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <style>
      text { font-family: 'TH Sarabun New', 'TH Sarabun PSK', 'Sarabun', 'Segoe UI', sans-serif; }
    </style>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="114%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.08"/>
    </filter>
    <marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
    </marker>
  </defs>

  <rect width="${W}" height="${H}" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>

  <!-- Top Header -->
  <rect x="0" y="0" width="${W}" height="86" rx="18" fill="#0f766e"/>
  <rect x="0" y="64" width="${W}" height="22" fill="#0f766e"/>
  <text x="${W / 2}" y="38" text-anchor="middle" font-size="25" font-weight="800" fill="#ffffff">แผนภาพสรุป 5 หัวข้อหลักสำหรับนิสิตในหน้าเดียว (KUNurse+Lab)</text>
  <text x="${W / 2}" y="68" text-anchor="middle" font-size="16" font-weight="600" fill="#ccfbf1">เข้าใจภาพรวมขั้นตอนการใช้งานทั้งหมดตั้งแต่เข้าสู่ระบบจนถึงส่งคืนอุปกรณ์</text>

  <!-- Step 1: Login Capsule -->
  <rect x="210" y="108" width="660" height="68" rx="34" fill="#ffffff" stroke="#0f766e" stroke-width="2.6" filter="url(#shadow)"/>
  <rect x="226" y="122" width="84" height="40" rx="20" fill="#0f766e"/>
  <text x="268" y="147.5" text-anchor="middle" font-size="16.5" font-weight="800" fill="#ffffff">หัวข้อที่ 1</text>
  <text x="585" y="138" text-anchor="middle" font-size="19.5" font-weight="800" fill="#0f172a">เข้าสู่ระบบด้วยบัญชี Google (@ku.th) หรือรหัสนิสิต 10 หลัก</text>
  <text x="585" y="162" text-anchor="middle" font-size="15.5" font-weight="600" fill="#475569">หากลืมรหัสผ่านกรุณาติดต่อผู้ดูแลระบบ • เปิดแจ้งเตือนเพื่อไม่พลาดวันส่งคืน</text>

  <!-- Orthogonal Split Lines -->
  <line x1="540" y1="176" x2="540" y2="206" stroke="#475569" stroke-width="2.6"/>
  <line x1="280" y1="206" x2="800" y2="206" stroke="#475569" stroke-width="2.6"/>
  ${arrow([[280, 206], [280, 232]])}
  ${arrow([[800, 206], [800, 232]])}

  <!-- Left Column: Borrow Flow (Missions 2 & 3) -->
  ${missionCard(
    40, 236, 480, 208,
    'หัวข้อที่ 2', 'ยืมครุภัณฑ์และเบิกวัสดุ (ใบเดียวจบ)',
    [
      'กดปุ่ม "ขอยืมครุภัณฑ์" หรือ "ขอเบิกวัสดุรายวิชา"',
      'เลือกอุปกรณ์จากแคตตาล็อกภาพแล้วหยิบใส่ตะกร้า',
      'เลือกรายวิชา (ดึงชื่ออาจารย์อัตโนมัติ) + กลุ่มย่อย / หมู่เรียน (Sec)',
      'เลือกเป้าหมายให้ตรงจริง: หุ่นจำลอง (Sim-Lab) หรือ คนจริง',
      'ระบุวัน-เวลารับของและกำหนดส่งคืน แล้วกดส่งคำขอ',
    ],
    '#0f766e', '#ffffff'
  )}

  ${arrow([[280, 444], [280, 478]])}

  ${missionCard(
    40, 482, 480, 188,
    'หัวข้อที่ 3', 'ติดตามสถานะ แก้ไข และรับ-คืนด้วย QR Code',
    [
      'สถานะ "รออนุมัติ": กดแก้ไขรายการ หรือเพิ่มพ่วงยืม-เบิกได้ทันที',
      'สถานะ "อนุมัติแล้ว": เปิดใบยืม/ใบเบิก (QR Code) ไปรับของหน้าเคาน์เตอร์',
      'สถานะ "รับอุปกรณ์แล้ว": ดูแถบสีนับถอยหลังวันคืนบนหน้าแรก',
      'ทำความสะอาดจัดเก็บให้ครบ แล้วส่งคืนภายในวันและเวลาที่กำหนด',
    ],
    '#0284c7', '#ffffff'
  )}

  <!-- Right Column: Practice Flow (Missions 4 & 5) -->
  ${missionCard(
    560, 236, 480, 208,
    'หัวข้อที่ 4', 'จองห้องฝึกด้วยตนเอง & สแกน QR Check-in',
    [
      'กดปุ่ม "ขอเข้าฝึกปฏิบัติ" เพื่อดูรอบเวลาที่ยังมีที่นั่งว่าง (สีเขียว)',
      'กดเลือกรอบเวลาแล้วกรอกหัวข้อทักษะ รายวิชา และกลุ่มย่อย / Sec',
      'ค้นหาและเพิ่มรายชื่อเพื่อนร่วมกลุ่มฝึก (ถ้ามาฝึกด้วยกัน)',
      'เปิดบัตรเข้าห้อง (E-Ticket) ที่มี QR Code ในแท็บรายการคำขอ',
      'สแกน QR Check-in ก่อนเข้าฝึก และ Check-out เพื่อสะสมชั่วโมง',
    ],
    '#e11d48', '#ffffff'
  )}

  ${arrow([[800, 444], [800, 478]])}

  ${missionCard(
    560, 482, 480, 188,
    'หัวข้อที่ 5', 'ทางลัด: เบิกชุดฝึกสำเร็จรูป (Practice Kits)',
    [
      'เหมาะสำหรับหัตถการที่มีอุปกรณ์และวัสดุสิ้นเปลืองหลายชิ้นร่วมกัน',
      'เข้าเมนู "ชุดฝึกปฏิบัติการสำเร็จรูป" แล้วค้นหาตามชื่อหัตถการ',
      'ตรวจสอบรายการอุปกรณ์ครบชุดและจำนวนชุดที่พร้อมจัด',
      'กดปุ่ม "ขอยืม/เบิกชุดนี้" ระบบจัดเตรียมรายการให้ครบในคลิกเดียว',
    ],
    '#4f46e5', '#ffffff'
  )}

  <!-- Orthogonal Merge to Bottom Bar -->
  <line x1="280" y1="670" x2="280" y2="704" stroke="#475569" stroke-width="2.6"/>
  <line x1="800" y1="670" x2="800" y2="704" stroke="#475569" stroke-width="2.6"/>
  <line x1="280" y1="704" x2="800" y2="704" stroke="#475569" stroke-width="2.6"/>
  ${arrow([[540, 704], [540, 730]])}

  <!-- Bottom Safety & Extra Strip -->
  <rect x="40" y="734" width="1000" height="106" rx="14" fill="#fff1f2" stroke="#dc2626" stroke-width="2.2" filter="url(#shadow)"/>
  <text x="540" y="766" text-anchor="middle" font-size="19.5" font-weight="800" fill="#b91c1c">ข้อควรระวังสำคัญด้านความปลอดภัยผู้ป่วย (Patient Safety) และการใช้งานเพิ่มเติม</text>
  <text x="540" y="794" text-anchor="middle" font-size="16.5" font-weight="700" fill="#7f1d1d">• ห้ามนำวัสดุสิ้นเปลืองป้าย "สำหรับฝึกกับหุ่นจำลองเท่านั้น (For Simulation Only)" ไปใช้กับผู้ป่วยจริงโดยเด็ดขาด</text>
  <text x="540" y="820" text-anchor="middle" font-size="16" font-weight="600" fill="#334155">• พบอุปกรณ์ชำรุดระหว่างฝึก: กดปุ่มกล้องสแกน QR Code บนตัวเครื่อง แล้วกดแจ้งซ่อมพร้อมแนบรูปถ่ายส่งถึงเจ้าหน้าที่ได้ทันที</text>

  <!-- Finish Capsule -->
  ${arrow([[540, 840], [540, 868]])}
  <rect x="290" y="872" width="500" height="52" rx="26" fill="#0f766e" filter="url(#shadow)"/>
  <text x="540" y="904" text-anchor="middle" font-size="18.5" font-weight="800" fill="#ffffff">เสร็จสิ้น: ระบบบันทึกประวัติและชั่วโมงฝึกปฏิบัติครบถ้วนอัตโนมัติ</text>

  <text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="14" font-weight="600" fill="#64748b">
    คู่มือการใช้งานสำหรับนิสิตพยาบาล • KUNurse+Lab รุ่น v2.14.0 คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
  </text>
</svg>`;

const svgPath = path.join(FLOW_DIR, 'flowchart_summary_1page_v214.svg');
const pngPath = path.join(FLOW_DIR, 'flowchart_summary_1page_v214.png');
const pubPngPath = path.join(PUBLIC_IMG_DIR, 'flowchart_summary_1page_v214.png');
fs.writeFileSync(svgPath, svg, 'utf8');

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
    try { this.ws?.close(); } catch {}
  }
}

async function renderPng() {
  const port = 9450 + Math.floor(Math.random() * 200);
  const userDataDir = path.join(ROOT_DIR, `.tmp-chrome-sumflow-${Date.now()}`);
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
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false });
    await cdp.send('Page.navigate', { url: 'file:///' + svgPath.replace(/\\/g, '/') });
    await new Promise((r) => setTimeout(r, 600));
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const buf = Buffer.from(data, 'base64');
    fs.writeFileSync(pngPath, buf);
    fs.writeFileSync(pubPngPath, buf);
    console.log(`✅ Rendered flowchart_summary_1page_v214.png (${(buf.length / 1024).toFixed(0)} KB)`);
  } finally {
    cdp.close();
    try { proc.kill('SIGKILL'); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
}

renderPng().catch((e) => {
  console.error(e);
  process.exit(1);
});
