#!/usr/bin/env node
/**
 * Build Reader-Friendly Task-First Student Manuals for KUNurse+Lab v2.14.0
 *
 * Outputs:
 * 1) Complete Official Manual (~14 balanced A4 pages, TH Sarabun New 16pt):
 *    - manual/STUDENT_USER_MANUAL.md
 *    - manual/STUDENT_USER_MANUAL.html
 *    - manual/คู่มือการใช้งานระบบสำหรับนิสิตพยาบาล_ฉบับสมบูรณ์_v2.14.pdf
 *    - manual/student_user_manual.pdf
 *    - public/manuals/student-manual-complete-v2.14.pdf (+ legacy student_user_manual.pdf)
 * 2) Mobile Quick Start Infographic (5 airy A4 pages for smartphone/LINE):
 *    - manual/STUDENT_QUICK_START.html
 *    - manual/คู่มือฉบับย่อสำหรับนิสิต_QuickStart_v2.14.pdf
 *    - public/manuals/student-manual-quickstart-v2.14.pdf
 *
 * Typography & Readability Standards:
 * - Zero URLs or developer jargon in prose (keeps real UI button labels in parentheses)
 * - Smart Thai word-boundary segmentation via Intl.Segmenter('th') + nowrap compound protection
 *   (eliminates ugly mid-word Thai splits and stretched justify gaps!)
 * - Zoom-cropped high-res focus screenshots (focus_*.png)
 * - Strictly uses "นิสิต" 100% and ends cleanly at Safety Guidelines & FAQ (no contact box)
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MANUAL_DIR = path.join(ROOT_DIR, 'manual');
const PUBLIC_MANUALS_DIR = path.join(ROOT_DIR, 'public', 'manuals');
const FOCUS_DIR = path.join(MANUAL_DIR, 'images', 'student_v214_focus');
const FLOW_DIR = path.join(MANUAL_DIR, 'flowcharts', 'student_v214');

fs.mkdirSync(MANUAL_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_MANUALS_DIR, { recursive: true });

const BROWSER_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

if (!BROWSER_PATH) {
  throw new Error('Could not locate Chrome or Edge binary for PDF generation.');
}

const VERSION = '2.14.0';
const UPDATED_TH = 'ธันวาคม พ.ศ. 2569';

function toDataUri(absPath) {
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing required asset: ${absPath}`);
  }
  const ext = path.extname(absPath).toLowerCase();
  const mime = ext === '.svg' ? 'image/svg+xml' : 'image/png';
  return `data:${mime};base64,${fs.readFileSync(absPath).toString('base64')}`;
}

const focusUri = (name) => toDataUri(path.join(FOCUS_DIR, name));
const flowUri = (name) => toDataUri(path.join(FLOW_DIR, name));
const KU_SEAL_URI = toDataUri(path.join(ROOT_DIR, 'public', 'images', 'ku-seal.png'));
const MASCOT_URI = toDataUri(path.join(ROOT_DIR, 'public', 'images', 'nurse_mascot_with_shadow.png'));

// ============================================================================
// SMART THAI TYPOGRAPHY & WORD-BREAK PROTECTION ENGINE
// ============================================================================
const PROTECTED_PHRASES = [
  'KUNurse+Lab v2.14.0',
  'ธันวาคม พ.ศ. 2569',
  'For Simulation Only',
  'Patient Safety Warning',
  '(Practice Kits)',
  'Practice Kits',
  'Patient Safety',
  'Google (@ku.th)',
  '(Safari / Chrome)',
  'Safari / Chrome',
  '(Sign In)',
  '(E-Ticket)',
  '(Sim-Lab)',
  '(OTP)',
  '(Sec)',
  '(Kits)',
  '(FAQ)',
  '(ใช้บ่อยมาก)',
  '(เตรียมสอบ OSCE)',
  '(ทางลัดไวสุด)',
  '(ถ้ามี)',
  'KUNurse+Lab',
  'QR Check-in',
  'QR Code',
  'E-Ticket',
  'Sim-Lab',
  'Sign In',
  'Check-in',
  'Check-out',
  'Quick Start',
  '16.30 น.',
  '@ku.th',
  '@gmail.com',
  'v2.14.0',
  'OSCE',
  'OTP',
  'Sec',
  'LINE',
  'นางสาวณัฐธิดา ใจดี',
  'นางสาวณัฐธิดา',
  'มหาวิทยาลัยเกษตรศาสตร์',
  'คณะพยาบาลศาสตร์',
  'ชุดฝึกปฏิบัติการสำเร็จรูป',
  'ห้องปฏิบัติการ',
  'ปฏิบัติการ',
  'เวชภัณฑ์สิ้นเปลือง',
  'วัสดุสิ้นเปลือง',
  'ครุภัณฑ์คงทน',
  'สิ้นเปลือง',
  'เจ้าหน้าที่',
  'หุ่นจำลอง',
  'ครุภัณฑ์',
  'เวชภัณฑ์',
  'แคตตาล็อกภาพ',
  'สมาร์ทโฟน',
  'คอมพิวเตอร์',
  'อัตโนมัติ',
  'เรียลไทม์',
  'รออนุมัติ',
  'อนุมัติแล้ว',
  'รับอุปกรณ์แล้ว',
  'คืนแล้ว',
  'รหัสนิสิต',
  'รหัสผ่าน',
  'กลุ่มย่อย/หมู่เรียน',
  'กลุ่มย่อย',
  'หมู่เรียน',
  'เคาน์เตอร์',
  'หัตถการ',
  'ปลอดภัย',
  'ชั่วโมงฝึก',
  'หน้าจอ',
  'แท็บรายการคำขอ',
  'แท็บ',
  'คัดเฉพาะ',
  'เฉพาะ',
  'บนมือถือ',
  'มือถือ',
  'งบประมาณ',
  'ไม่ต้อง',
  'ความเป็นจริง',
  'ปรับจำนวน',
  'ส่งคืน',
  'ห้องจัดเก็บ',
  'จัดเก็บ',
  'ฝึกเดี่ยว',
  'ที่นั่งว่าง',
  'ชุดฝึก',
  '5 ปุ่ม',
];

const thSegmenter = new Intl.Segmenter('th', { granularity: 'word' });
const NO_BREAK_BEFORE = /^[\s)"”’.,:;/?!\]-]/;

function segmentThaiChunk(text, nextCharAfterChunk = '') {
  const segs = Array.from(thSegmenter.segment(text)).map((s) => s.segment).filter(Boolean);
  let out = '';
  for (let i = 0; i < segs.length; i++) {
    const w = segs[i];
    const nextSeg = i + 1 < segs.length ? segs[i + 1] : nextCharAfterChunk;
    if (/[\u0E00-\u0E7F]/.test(w) && w.length >= 2) {
      const addZws = nextSeg && !NO_BREAK_BEFORE.test(nextSeg) ? '\u200B' : '';
      out += `<span class="nw">${w}</span>${addZws}`;
    } else {
      out += w;
    }
  }
  return out;
}

/**
 * Applies Thai word-break protection strictly to text nodes (skipping HTML tags, <style>, <script>, <title>).
 */
function applyThaiTypography(html) {
  // Split out <style>...</style> and <title>...</title> blocks intact
  const parts = html.split(/(<style[\s\S]*?<\/style>|<title[\s\S]*?<\/title>|<[^>]+>)/g);
  const phraseRegex = new RegExp(
    '(' + PROTECTED_PHRASES.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')',
    'g'
  );

  return parts
    .map((part) => {
      if (!part || part.startsWith('<')) return part;
      // Protect known compound phrases first, then segment remaining Thai text cleanly
      const subParts = part.split(phraseRegex);
      return subParts
        .map((sp, idx) => {
          if (!sp) return '';
          const nextSp = idx + 1 < subParts.length ? subParts[idx + 1] : '';
          if (idx % 2 === 1) {
            const addZws = nextSp && !NO_BREAK_BEFORE.test(nextSp) ? '\u200B' : '';
            return `<span class="nw">${sp}</span>${addZws}`;
          }
          if (/[\u0E00-\u0E7F]/.test(sp)) {
            return segmentThaiChunk(sp, nextSp);
          }
          return sp;
        })
        .join('');
    })
    .join('');
}

const FAQS = [
  {
    q: '1. เข้าสู่ระบบด้วยปุ่ม Google (@ku.th) ไม่ได้ ต้องทำอย่างไร?',
    a: 'ตรวจสอบว่าเลือกอีเมล @ku.th ของมหาวิทยาลัย (ไม่ใช่ @gmail.com ส่วนตัว) หากยังเข้าไม่ได้ให้ลองกรอกรหัสนิสิต 10 หลักและรหัสผ่าน หรือแจ้งเจ้าหน้าที่ตรวจสอบสิทธิ์บัญชี',
  },
  {
    q: '2. ลืมรหัสผ่านเข้าสู่ระบบ ต้องทำอย่างไร?',
    a: 'หากลืมรหัสผ่านหรือเข้าสู่ระบบไม่ได้ กรุณาติดต่อผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเพื่อช่วยตรวจสอบบัญชีและรีเซ็ตรหัสผ่านให้ (หรือเลือกเข้าสู่ระบบด้วยบัญชี Google @ku.th แทนได้ทันที)',
  },
  {
    q: '3. ทำไมเลือกรายวิชาในหน้ายืม-เบิกไม่เจอวิชาที่กำลังเรียน?',
    a: 'ระบบแสดงเฉพาะรายวิชาที่เปิดในภาคเรียนปัจจุบันและมีรายชื่อนิสิตลงทะเบียนอยู่ในระบบ หากไม่พบให้แจ้งอาจารย์ประจำวิชาหรือเจ้าหน้าที่เพิ่มชื่อเข้ารายวิชา',
  },
  {
    q: '4. ช่อง "หัวข้อแล็บ / กลุ่มย่อย" และ "หมู่เรียน (Sec)" จำเป็นต้องเลือกไหม?',
    a: 'หากรายวิชามีการแบ่งกลุ่มย่อยหรือหมู่เรียน (Sec) แนะนำให้เลือกให้ตรงกับกลุ่มของตนเองทุกครั้ง เพื่อให้อาจารย์และเจ้าหน้าที่จัดเตรียมอุปกรณ์แยกตามฐานฝึกได้อย่างถูกต้อง',
  },
  {
    q: '5. ส่งคำขอไปแล้วแต่อยากแก้จำนวน หรืออยากเพิ่มเบิกวัสดุพ่วง ทำได้ไหม?',
    a: 'ทำได้โดยไม่ต้องยกเลิกใบเดิม หากคำขอยังอยู่ในสถานะ "รออนุมัติ" ให้กดปุ่ม "แก้ไข" เพื่อปรับจำนวน เปลี่ยนวันนัดรับ หรือเพิ่มพ่วงรายการยืม-เบิกในใบเดียวกันได้ทันที',
  },
  {
    q: '6. โหมด "หุ่นจำลอง (Sim-Lab)" กับ "ใช้งานกับคนจริง / คลินิก" ต่างกันอย่างไร?',
    a: 'โหมดหุ่นจำลองอนุญาตเบิกวัสดุสิ้นเปลืองสำหรับฝึกซ้อมเพื่อประหยัดงบประมาณคณะ ส่วนโหมดคนจริงจะล็อกความปลอดภัยคัดเฉพาะล็อตที่ยังไม่หมดอายุ 100% เพื่อความปลอดภัยสูงสุดของผู้ป่วย',
  },
  {
    q: '7. จองห้องฝึกปฏิบัติด้วยตนเองแล้ว เพิ่มชื่อเพื่อนมาฝึกด้วยกันได้ไหม?',
    a: 'ได้ ในหน้ากรอกจองรอบฝึกปฏิบัติ สามารถพิมพ์ชื่อหรืออีเมลเพื่อเพิ่มเพื่อนร่วมกลุ่มฝึกได้ตามจำนวนที่นั่งว่าง เพื่อให้ทุกคนได้รับบัตร QR Code และชั่วโมงฝึกสะสม',
  },
  {
    q: '8. ลืมสแกน QR Check-in หรือ Check-out หน้าห้องฝึก ต้องทำอย่างไร?',
    a: 'การสแกนเข้า-ออกเป็นหลักฐานคำนวณชั่วโมงฝึกสะสมอัตโนมัติ หากลืมสแกนหรือสแกนไม่ติด ให้รีบแจ้งเจ้าหน้าที่ประจำห้องปฏิบัติการในวันนั้นเพื่อบันทึกเวลาให้ถูกต้อง',
  },
  {
    q: '9. เปิดกล้องสแกน QR Code บนมือถือแล้วภาพไม่ขึ้น แก้ไขอย่างไร?',
    a: 'ตรวจสอบว่ากดอนุญาตสิทธิ์กล้องให้เบราว์เซอร์ (Safari / Chrome) แล้ว และแนะนำให้เปิดเว็บผ่านเบราว์เซอร์หลักโดยตรงแทนการเปิดผ่านหน้าต่างแชทในแอป LINE',
  },
  {
    q: '10. หากจำเป็นต้องส่งคืนครุภัณฑ์ล่าช้ากว่ากำหนด หรือทำอุปกรณ์ชำรุด ต้องทำอย่างไร?',
    a: 'หากต้องการใช้งานต่อให้แจ้งเจ้าหน้าที่ก่อนครบกำหนดคืนเพื่อขอขยายเวลา ส่วนกรณีพบอุปกรณ์ชำรุดให้สแกน QR Code บนตัวเครื่องแล้วกดแจ้งซ่อมพร้อมแนบรูปถ่ายทันที',
  },
];

// ============================================================================
// 1. CLEAN TASK-FIRST MARKDOWN (manual/STUDENT_USER_MANUAL.md)
// ============================================================================
function buildMarkdown() {
  const faqMd = FAQS.map((f) => `### ${f.q}\n${f.a}\n`).join('\n');
  return `# คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล (KUNurse+Lab)
## สำหรับนิสิตพยาบาลศาสตร์ — ฉบับอ่านง่าย เน้นหัวข้อที่ใช้บ่อย (v${VERSION})

> **หน่วยงาน**: คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์  
> **รูปแบบเอกสาร**: ฟอนต์ TH Sarabun New ขนาด 16 pt • 5 หัวข้อหลักที่ใช้บ่อย + ภาพครอบเจาะจุดสำคัญ • แผนภาพสรุป 1 หน้า  
> **ปรับปรุงล่าสุด**: ${UPDATED_TH}

---

## สารบัญเนื้อหา

- **แผนภาพสรุป 5 หัวข้อหลักในหน้าเดียว**
1. **หัวข้อที่ 1**: การเข้าสู่ระบบและใช้งานหน้าหลักบนมือถือ
2. **หัวข้อที่ 2**: การขอยืมครุภัณฑ์และเบิกวัสดุ (รวมในคำขอเดียว) *(ใช้บ่อยมาก)*
3. **หัวข้อที่ 3**: การติดตามสถานะ แก้ไขคำขอ และรับ-คืนอุปกรณ์ *(ใช้บ่อยมาก)*
4. **หัวข้อที่ 4**: การจองห้องฝึกปฏิบัติด้วยตนเองและสแกน QR Check-in
5. **หัวข้อที่ 5**: การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits)
6. **เพิ่มเติม**: การเช็กสต็อกล่วงหน้า แจ้งชำรุด และข้อปฏิบัติความปลอดภัยผู้ป่วย
7. **คำถามที่พบบ่อยสำหรับนิสิต (FAQ 10 ข้อ)**

---

## แผนภาพสรุป 5 หัวข้อหลักสำหรับนิสิตในหน้าเดียว

![แผนภาพสรุป 5 หัวข้อหลัก](./flowcharts/student_v214/flowchart_summary_1page_v214.png)

---

## หัวข้อที่ 1: การเข้าสู่ระบบและใช้งานหน้าหลักบนมือถือ

1. **เข้าสู่ระบบด้วยบัญชี Google (@ku.th) หรือรหัสนิสิต:** กดปุ่ม "ลงชื่อเข้าใช้ด้วย Google" ด้วยอีเมล @ku.th หรือกรอกรหัสนิสิต 10 หลักและรหัสผ่าน แล้วกดปุ่มเข้าสู่ระบบ (Sign In)
2. **กรณีลืมรหัสผ่านให้ติดต่อผู้ดูแลระบบ:** หากลืมรหัสผ่านหรือไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเพื่อช่วยตรวจสอบและรีเซ็ตรหัสผ่านให้
3. **ดูแถบเตือนวันส่งคืนบนหน้าหลัก:** หน้าแรกแสดงปุ่มทางลัดที่ใช้บ่อยและกล่องเตือนกำหนดคืนอุปกรณ์ (สีฟ้า = ปกติ, สีเหลือง = ครบกำหนดวันนี้, สีแดง = เกินกำหนด)
4. **แถบเมนูมือถือ 5 ปุ่มด้านล่าง:** ประกอบด้วย ภาพรวม, ยืม-คืน, ปุ่มกล้องสแกน QR Code ตรงกลางจอ, จองห้อง และเมนูแอปย่อย

![รูปที่ 1.1 หน้าเข้าสู่ระบบ](./images/student_v214_focus/focus_01_login.png)
![รูปที่ 1.2 หน้าหลักของนิสิต](./images/student_v214_focus/focus_02_dashboard.png)
![รูปที่ 1.3 เมนูบนสมาร์ทโฟน](./images/student_v214_focus/focus_03_mobile_nav.png)

---

## หัวข้อที่ 2: การขอยืมครุภัณฑ์และเบิกวัสดุ (รวมในคำขอเดียว)

1. **เลือกอุปกรณ์จากแคตตาล็อกภาพแล้วหยิบใส่ตะกร้า:** ค้นหาชื่ออุปกรณ์หรือกรองตามหมวดหมู่ พิมพ์จำนวนที่ต้องการแล้วกดเพิ่มลงตะกร้า (หรือสลับเป็นแบบตารางรายการได้)
2. **เลือกรายวิชา พร้อมกลุ่มย่อยและหมู่เรียน (Sec):** เมื่อเลือกรายวิชา ระบบดึงชื่ออาจารย์ประจำวิชาให้อัตโนมัติ จากนั้นเลือกหัวข้อแล็บ/กลุ่มย่อย และหมู่เรียน (Sec) ให้ตรงกลุ่ม
3. **เลือกเป้าหมายการใช้งานให้ตรงกับความจริง:** เลือก "ฝึกปฏิบัติการกับหุ่นจำลอง (Sim-Lab)" สำหรับซ้อมในห้องแล็บ หรือเลือก "ใช้งานกับคนจริง / คลินิก" เพื่อคัดเฉพาะวัสดุสิ้นเปลืองที่ไม่หมดอายุ 100%
4. **ระบุวัน-เวลารับของ กำหนดส่งคืน และกดส่งคำขอ:** กรอกวัตถุประสงค์และวันนัดรับ-คืนให้ครบถ้วนแล้วกดยืนยัน (หากเผลอปิดหน้าจอ ระบบจะจำข้อมูลร่างไว้ให้)

![รูปที่ 2.1 หน้าแคตตาล็อกภาพ](./images/student_v214_focus/focus_04_catalog.png)
![รูปที่ 2.2 เลือกรายวิชา กลุ่มย่อย Sec และเป้าหมายใช้งาน](./images/student_v214_focus/focus_05_borrow_form.png)

---

## หัวข้อที่ 3: การติดตามสถานะ แก้ไขคำขอ และรับ-คืนอุปกรณ์

1. **เข้าใจ 4 สถานะคำขอจากแถบสี:** สีเหลือง (รออนุมัติ) • สีฟ้า (อนุมัติแล้ว — พร้อมรับของ) • สีเขียว (รับอุปกรณ์แล้ว — กำลังใช้งาน) • สีเทา (คืนแล้ว — เสร็จสมบูรณ์)
2. **แก้ไขรายการหรือเพิ่มพ่วงยืม-เบิกขณะ "รออนุมัติ":** กดปุ่ม "แก้ไข" เพื่อปรับจำนวน เปลี่ยนกลุ่มย่อย/หมู่เรียน (Sec) หรือเพิ่มรายการครุภัณฑ์/วัสดุสิ้นเปลืองพ่วงในใบเดียวกันได้โดยไม่ต้องยกเลิกใบเดิม
3. **เปิดใบยืม/ใบเบิก (QR Code) ไปแสดงหน้าเคาน์เตอร์:** เมื่อสถานะเป็น "อนุมัติแล้ว" ให้เปิด QR Code บนมือถือให้เจ้าหน้าที่สแกนจ่ายอุปกรณ์ได้ทันที
4. **ทำความสะอาดและส่งคืนครุภัณฑ์ภายในวันและเวลาที่กำหนดส่งคืน:** ตรวจชิ้นส่วนให้ครบก่อนส่งคืนหน้าเคาน์เตอร์ (วัสดุสิ้นเปลืองที่ยังไม่เปิดซองสามารถนำส่งคืนได้) และรอสถานะเปลี่ยนเป็น "คืนแล้ว"

![รูปที่ 3.1 หน้ารายการคำขอและสถานะ](./images/student_v214_focus/focus_06_borrow_status.png)
![รูปที่ 3.2 หน้าต่างแก้ไขคำขอ](./images/student_v214_focus/focus_07_edit_modal.png)

---

## หัวข้อที่ 4: การจองห้องฝึกปฏิบัติด้วยตนเองและสแกน QR Check-in

1. **ตรวจสอบห้องที่เปิดให้จองและรอบเวลาว่าง:** เข้าเมนู "ขอเข้าฝึกปฏิบัติด้วยตนเอง" ดูห้องและรอบเวลาที่ยังมีที่นั่งว่าง (ป้ายสีเขียว)
2. **เลือกหัวข้อทักษะ รายวิชา และเพิ่มเพื่อนร่วมกลุ่ม:** ระบุหัตถการ รายวิชาพร้อมกลุ่มย่อย/หมู่เรียน (Sec) เพิ่มรายชื่อเพื่อนร่วมกลุ่มฝึก (ถ้ามี) แล้วกดยืนยันการจอง
3. **เปิดบัตรเข้าห้อง (E-Ticket) ที่มี QR Code บนมือถือ:** เข้าแท็บ "รายการคำขอ & การอนุมัติ" เพื่อเปิดบัตร E-Ticket เตรียมไว้ก่อนเข้าฝึก
4. **สแกน QR Check-in และ Check-out หน้าห้อง:** มาถึงก่อนเวลา 5–10 นาที สแกนเข้าและออกเพื่อให้ระบบสะสมชั่วโมงฝึกปฏิบัติให้อัตโนมัติ

![รูปที่ 4.1 ตารางห้องฝึกปฏิบัติ](./images/student_v214_focus/focus_09_practice_rooms.png)
![รูปที่ 4.2 หน้ากรอกจองรอบฝึก](./images/student_v214_focus/focus_10_practice_book.png)
![รูปที่ 4.3 บัตรเข้าห้อง E-Ticket](./images/student_v214_focus/focus_11_eticket_qr.png)

---

## หัวข้อที่ 5: การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits)

1. **ค้นหาชุดฝึกตามชื่อหัตถการหรือรายวิชา:** พิมพ์ชื่อหัตถการ เช่น ทำแผลปลอดเชื้อ สวนปัสสาวะ หรือสัญญาณชีพ
2. **ตรวจสอบรายการส่วนประกอบและจำนวนชุดพร้อมจัด:** ดูรายการครุภัณฑ์และวัสดุสิ้นเปลืองครบชุดพร้อมตัวเลขชุดที่คลังพร้อมจัด
3. **กดปุ่ม "ขอยืม/เบิกชุดนี้" เพื่อส่งคำขอครบชุด:** ระบุจำนวนชุด รายวิชา และวันรับ-คืน ระบบดึงรายการทั้งชุดเข้าคำขอให้อัตโนมัติ

![รูปที่ 5.1 ชุดฝึกปฏิบัติการสำเร็จรูป](./images/student_v214_focus/focus_08_kits.png)

---

## เพิ่มเติม: เช็กสต็อกล่วงหน้า แจ้งชำรุด และความปลอดภัยผู้ป่วย

- **เช็กสต็อกล่วงหน้า:** ค้นหาชื่อหรือรหัสในเมนูทะเบียนพัสดุ และกรองแยกครุภัณฑ์คงทนกับวัสดุสิ้นเปลืองได้ทันที
- **พบอุปกรณ์ชำรุดระหว่างฝึก:** กดปุ่มกล้องสแกน QR Code บนตัวเครื่อง แตะเลือกอาการเสียด่วน แนบรูปถ่าย แล้วกดส่งใบแจ้งซ่อมถึงเจ้าหน้าที่ได้ทันที
- **คำเตือนความปลอดภัยผู้ป่วย (Patient Safety Warning):** ห้ามนำวัสดุสิ้นเปลืองที่มีป้ายกำกับ **"สำหรับฝึกกับหุ่นจำลองเท่านั้น (For Simulation Only)"** ไปใช้กับผู้ป่วยจริงโดยเด็ดขาด

![รูปที่ 6.1 หน้าทะเบียนพัสดุ](./images/student_v214_focus/focus_12_inventory.png)
![รูปที่ 6.2 หน้าแจ้งซ่อมครุภัณฑ์](./images/student_v214_focus/focus_13_report.png)

---

## คำถามที่พบบ่อยสำหรับนิสิต (FAQ)

${faqMd}
`;
}

// ============================================================================
// 2. COMPACT 14-PAGE COMPLETE MANUAL HTML -> PDF (TH Sarabun New 16pt)
//    Zero orphan pages • Zero justify gaps • Protected Thai word breaks!
// ============================================================================
function buildCompleteHtml() {
  const faqCards = FAQS.map(
    (f) => `
      <div class="faq-card">
        <div class="faq-q">${f.q}</div>
        <div class="faq-a">${f.a}</div>
      </div>`
  ).join('\n');

  const rawHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>คู่มือการใช้งานระบบ KUNurse+Lab สำหรับนิสิตพยาบาล ฉบับสมบูรณ์ (v${VERSION})</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'TH Sarabun New', 'TH Sarabun PSK', 'Sarabun', sans-serif;
      font-size: 16pt;
      line-height: 1.44;
      color: #0f172a;
      background: #ffffff;
    }
    .nw { white-space: nowrap; }

    /* Fixed A4 Page Canvas = Zero Orphan / Half-Empty Pages! */
    .page {
      width: 210mm;
      height: 297mm;
      padding: 15mm 17mm 14mm 19mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
      page-break-after: always;
      overflow: hidden;
    }
    .page:last-child { page-break-after: auto; }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5pt;
      color: #64748b;
      padding-bottom: 2mm;
      border-bottom: 0.7pt solid #e2e8f0;
      margin-bottom: 3.5mm;
      flex-shrink: 0;
    }
    .page-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3.2mm;
      min-height: 0;
    }
    .page-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5pt;
      color: #64748b;
      padding-top: 2mm;
      border-top: 0.7pt solid #e2e8f0;
      margin-top: 3mm;
      flex-shrink: 0;
    }
    .page-num {
      font-weight: 800;
      color: #0f766e;
    }

    /* COVER PAGE */
    .cover-page {
      width: 210mm;
      height: 297mm;
      padding: 20mm 20mm 18mm 20mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: linear-gradient(165deg, #f0fdfa 0%, #ffffff 46%, #ecfeff 100%);
      page-break-after: always;
      overflow: hidden;
    }
    .cover-bar-top {
      position: absolute; top: 0; left: 0; right: 0; height: 9mm;
      background: linear-gradient(90deg, #0f766e 0%, #0d9488 55%, #0284c7 100%);
    }
    .cover-bar-bot {
      position: absolute; bottom: 0; left: 0; right: 0; height: 6mm;
      background: linear-gradient(90deg, #0f766e 0%, #0284c7 100%);
    }
    .cover-center { text-align: center; margin-top: 4mm; }
    .cover-seal { width: 32mm; height: auto; display: block; margin: 0 auto 4mm auto; }
    .cover-faculty { font-size: 19pt; font-weight: 800; color: #115e59; }
    .cover-pill {
      display: inline-block; margin-top: 5mm; padding: 1.5mm 8mm; border-radius: 999px;
      background: #0f766e; color: #ffffff; font-size: 15pt; font-weight: 700;
    }
    .cover-hero-box {
      padding: 8mm 9mm; border-radius: 5mm; background: #ffffff;
      border: 1.5pt solid #99f6e4; border-left: 5pt solid #0f766e;
      box-shadow: 0 8px 22px rgba(15, 118, 110, 0.08); text-align: center;
    }
    .cover-title { font-size: 27pt; font-weight: 800; color: #0f172a; line-height: 1.24; }
    .cover-sub { font-size: 20pt; font-weight: 700; color: #0f766e; margin-top: 2mm; }
    .cover-desc { font-size: 15.5pt; color: #475569; margin-top: 2mm; }

    .cover-missions {
      display: flex; flex-direction: column; gap: 2.4mm;
    }
    .cm-row {
      display: flex; align-items: center; gap: 3.5mm;
      background: #ffffff; border: 1pt solid #cbd5e1; border-radius: 3mm;
      padding: 2.5mm 4mm;
    }
    .cm-badge {
      width: 22mm; text-align: center; padding: 0.6mm 2mm; border-radius: 999px;
      background: #0f766e; color: #ffffff; font-size: 13.5pt; font-weight: 800; flex-shrink: 0;
    }
    .cm-badge.indigo { background: #4338ca; }
    .cm-badge.sky { background: #0284c7; }
    .cm-badge.rose { background: #be123c; }
    .cm-badge.violet { background: #6d28d9; }
    .cm-text { font-size: 15.5pt; color: #1e293b; text-align: left; }

    .cover-meta {
      border-top: 1pt solid #cbd5e1; padding-top: 4mm;
      display: flex; justify-content: space-between; align-items: flex-end;
      font-size: 14.5pt; color: #334155;
    }

    /* MISSION BANNER */
    .mission-banner {
      background: linear-gradient(90deg, #0f766e 0%, #0d9488 68%, #0284c7 100%);
      color: #ffffff;
      padding: 2.8mm 5mm;
      border-radius: 3mm;
    }
    .mission-banner.indigo { background: linear-gradient(90deg, #4338ca 0%, #4f46e5 65%, #0284c7 100%); }
    .mission-banner.sky    { background: linear-gradient(90deg, #0369a1 0%, #0284c7 65%, #0d9488 100%); }
    .mission-banner.rose   { background: linear-gradient(90deg, #be123c 0%, #e11d48 65%, #f43f5e 100%); }
    .mission-banner.violet { background: linear-gradient(90deg, #5b21b6 0%, #7c3aed 65%, #4f46e5 100%); }
    .mission-banner.amber  { background: linear-gradient(90deg, #b45309 0%, #d97706 68%, #ea580c 100%); }
    .mission-banner .tag { font-size: 13pt; font-weight: 700; color: rgba(255,255,255,0.9); display: block; line-height: 1.15; }
    .mission-banner h2 { font-size: 19.5pt; font-weight: 800; line-height: 1.2; margin-top: 0.4mm; }

    .lead {
      font-size: 16pt;
      line-height: 1.44;
      color: #334155;
      text-align: left;
    }

    h3 {
      font-size: 17pt;
      font-weight: 800;
      color: #0f766e;
      border-bottom: 1pt solid #ccfbf1;
      padding-bottom: 0.8mm;
    }

    /* STEPS */
    .steps-grid { display: flex; flex-direction: column; gap: 2.2mm; }
    .step-item {
      display: flex; align-items: flex-start; gap: 3.2mm;
      padding: 2.4mm 3.6mm;
      background: #f8fafc;
      border: 0.8pt solid #e2e8f0;
      border-radius: 2.8mm;
      text-align: left;
    }
    .step-num {
      width: 7mm; height: 7mm; border-radius: 50%;
      background: #0f766e; color: #ffffff;
      font-size: 14pt; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; margin-top: 0.4mm;
    }
    .step-num.indigo { background: #4338ca; }
    .step-num.sky    { background: #0284c7; }
    .step-num.rose   { background: #e11d48; }
    .step-num.violet { background: #6d28d9; }
    .step-num.amber  { background: #d97706; }
    .step-content { font-size: 15.8pt; line-height: 1.4; color: #1e293b; text-align: left; }
    .step-title { font-weight: 800; color: #0f172a; }

    /* FIGURES */
    .fig-card {
      padding: 2.2mm;
      border: 1pt solid #cbd5e1;
      border-radius: 3mm;
      background: #ffffff;
      text-align: center;
    }
    .fig-card img {
      max-width: 100%;
      width: auto;
      height: auto;
      display: block;
      margin: 0 auto;
      border-radius: 2mm;
      border: 0.5pt solid #e2e8f0;
    }
    .fig-cap {
      margin-top: 1.6mm;
      font-size: 14pt;
      font-weight: 700;
      color: #334155;
      text-align: center;
      line-height: 1.3;
    }

    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; align-items: stretch; }
    .two-col-mob { display: grid; grid-template-columns: 1.45fr 0.85fr; gap: 3.5mm; align-items: center; }

    /* CALLOUTS */
    .callout {
      padding: 3mm 4mm;
      border-radius: 3mm;
      border: 1pt solid #99f6e4;
      border-left: 4pt solid #0f766e;
      background: #f0fdfa;
      font-size: 15.5pt;
      line-height: 1.4;
      text-align: left;
    }
    .callout.danger { border-color: #fecdd3; border-left-color: #dc2626; background: #fff1f2; }
    .callout.info   { border-color: #bae6fd; border-left-color: #0284c7; background: #f0f9ff; }
    .callout-title  { font-weight: 800; font-size: 16pt; color: #0f766e; margin-bottom: 0.8mm; }
    .callout.danger .callout-title { color: #b91c1c; }
    .callout.info .callout-title   { color: #0369a1; }

    /* TOC & STATUS TABLES */
    table.clean-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 15.5pt;
      text-align: left;
    }
    table.clean-tbl th {
      background: #0f766e; color: #ffffff; font-weight: 700;
      padding: 2.2mm 3mm; border: 0.8pt solid #0f766e;
    }
    table.clean-tbl td {
      padding: 2.2mm 3mm; border: 0.8pt solid #cbd5e1; vertical-align: top; line-height: 1.38;
    }
    table.clean-tbl tr:nth-child(even) td { background: #f8fafc; }

    .st-pill {
      display: inline-block; padding: 0.4mm 2.8mm; border-radius: 999px;
      font-weight: 800; font-size: 14pt; white-space: nowrap;
    }
    .st-y { background: #fef3c7; color: #92400e; }
    .st-b { background: #dbeafe; color: #1e40af; }
    .st-g { background: #d1fae5; color: #065f46; }
    .st-s { background: #f1f5f9; color: #334155; }

    /* FAQ GRID */
    .faq-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.1mm; }
    .faq-card {
      padding: 2mm 3.1mm;
      border: 0.8pt solid #cbd5e1;
      border-left: 3pt solid #0284c7;
      border-radius: 2.4mm;
      background: #ffffff;
      text-align: left;
    }
    .faq-q { font-size: 13.8pt; font-weight: 800; color: #0f172a; line-height: 1.24; margin-bottom: 0.6mm; }
    .faq-a { font-size: 13.1pt; color: #334155; line-height: 1.28; }
  </style>
</head>
<body>

  <!-- PAGE 1: OFFICIAL COVER -->
  <section class="cover-page">
    <div class="cover-bar-top"></div>
    <div class="cover-center">
      <img src="${KU_SEAL_URI}" alt="ตราประจำมหาวิทยาลัยเกษตรศาสตร์" class="cover-seal" />
      <div class="cover-faculty">คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</div>
      <span class="cover-pill">คู่มือฉบับสมบูรณ์ • เน้น 5 หัวข้อที่ใช้บ่อย (รุ่น v${VERSION})</span>
    </div>

    <div class="cover-hero-box">
      <h1 class="cover-title">คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล<br/>KUNurse+Lab</h1>
      <div class="cover-sub">สำหรับนิสิตพยาบาลศาสตร์ (Student User Manual)</div>
      <div class="cover-desc">อ่านง่าย เข้าใจไว พร้อมภาพขยายจุดสำคัญและแผนภาพสรุปในหน้าเดียว</div>
    </div>

    <div class="cover-missions">
      <div class="cm-row"><span class="cm-badge">หัวข้อที่ 1</span><div class="cm-text"><strong>เข้าสู่ระบบ &amp; หน้าหลักบนมือถือ</strong> — ล็อกอินด้วย Google (@ku.th) และดูแถบเตือนวันคืนอุปกรณ์</div></div>
      <div class="cm-row"><span class="cm-badge indigo">หัวข้อที่ 2</span><div class="cm-text"><strong>ยืมครุภัณฑ์ &amp; เบิกวัสดุ (ใบเดียวจบ)</strong> — เลือกจากแคตตาล็อกภาพ ระบุกลุ่มย่อย/Sec และแยกหุ่นจำลอง/คนจริง</div></div>
      <div class="cm-row"><span class="cm-badge sky">หัวข้อที่ 3</span><div class="cm-text"><strong>ติดตามสถานะ แก้ไข และรับ-คืน</strong> — แก้ไขก่อนอนุมัติ เปิด QR Code รับของ และส่งคืนตามกำหนด</div></div>
      <div class="cm-row"><span class="cm-badge rose">หัวข้อที่ 4</span><div class="cm-text"><strong>จองห้องฝึกด้วยตนเอง &amp; QR Check-in</strong> — เพิ่มเพื่อนร่วมกลุ่ม รับบัตร E-Ticket และสะสมชั่วโมงฝึก</div></div>
      <div class="cm-row"><span class="cm-badge violet">หัวข้อที่ 5</span><div class="cm-text"><strong>เบิกชุดฝึกสำเร็จรูป (Practice Kits)</strong> — กดขอเบิกอุปกรณ์ครบชุดตามหัตถการได้ในคลิกเดียว</div></div>
    </div>

    <div class="cover-meta">
      <div>
        <strong>กลุ่มผู้ใช้งาน:</strong> นิสิตคณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์<br/>
        <strong>มาตรฐานการจัดหน้า:</strong> ฟอนต์ TH Sarabun New 16 pt • ภาพจากระบบจริงปลอดข้อมูลส่วนบุคคล
      </div>
      <div style="text-align:right;white-space:nowrap;flex-shrink:0;">
        <strong>รุ่นระบบ:</strong> KUNurse+Lab v${VERSION}<br/>
        <strong>ปรับปรุงล่าสุด:</strong> ${UPDATED_TH}
      </div>
    </div>
    <div class="cover-bar-bot"></div>
  </section>

  <!-- PAGE 2: TABLE OF CONTENTS (100% fits cleanly on Page 2) -->
  <section class="page">
    <div class="page-header"><span>สารบัญเนื้อหา</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner">
        <span class="tag">สารบัญคู่มือ • TABLE OF CONTENTS</span>
        <h2>โครงสร้างเนื้อหาเรียงตามการใช้งานที่นิสิตใช้บ่อย</h2>
      </div>
      <p class="lead">คู่มือฉบับนี้จัดเรียงเนื้อหาตามลำดับงานที่นิสิตพยาบาลใช้งานจริงเป็นประจำ เพื่อให้เปิดอ่านและทำตามได้ทันทีโดยไม่ต้องจำศัพท์เทคนิค</p>

      <table class="clean-tbl">
        <thead>
          <tr><th style="width:26%;">หมวด / หัวข้อ</th><th>สาระสำคัญที่ครอบคลุม</th><th style="width:11%;text-align:center;">หน้า</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>แผนภาพสรุป 1 หน้า</strong></td><td>ภาพรวมขั้นตอนการทำงานทั้ง 5 หัวข้อตั้งแต่เข้าสู่ระบบจนถึงส่งคืนอุปกรณ์</td><td style="text-align:center;font-weight:800;">3</td></tr>
          <tr><td><strong>หัวข้อที่ 1</strong></td><td>การเข้าสู่ระบบด้วย Google (@ku.th) / รหัสนิสิต หน้าหลัก และเมนูมือถือ 5 ปุ่ม</td><td style="text-align:center;font-weight:800;">4–5</td></tr>
          <tr><td><strong>หัวข้อที่ 2 (ใช้บ่อยมาก)</strong></td><td>การยืมครุภัณฑ์และเบิกวัสดุในใบเดียว แคตตาล็อกภาพ กลุ่มย่อย/Sec และหุ่นจำลอง vs คนจริง</td><td style="text-align:center;font-weight:800;">6–7</td></tr>
          <tr><td><strong>หัวข้อที่ 3 (ใช้บ่อยมาก)</strong></td><td>การดู 4 สถานะคำขอ การแก้ไข/เพิ่มพ่วงรายการก่อนอนุมัติ และการรับ-คืนด้วย QR Code</td><td style="text-align:center;font-weight:800;">8–9</td></tr>
          <tr><td><strong>หัวข้อที่ 4 (เตรียมสอบ OSCE)</strong></td><td>การจองห้องฝึกปฏิบัติด้วยตนเอง เพิ่มเพื่อนร่วมกลุ่ม บัตรเข้าห้อง (E-Ticket) และ QR Check-in</td><td style="text-align:center;font-weight:800;">10–11</td></tr>
          <tr><td><strong>หัวข้อที่ 5 (ทางลัดไวสุด)</strong></td><td>การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits) ครบชุดในคลิกเดียว</td><td style="text-align:center;font-weight:800;">12</td></tr>
          <tr><td><strong>เพิ่มเติม &amp; ความปลอดภัย</strong></td><td>การเช็กสต็อกล่วงหน้า การแจ้งอุปกรณ์ชำรุดผ่าน QR Code และกฎเหล็กความปลอดภัยผู้ป่วย</td><td style="text-align:center;font-weight:800;">13</td></tr>
          <tr><td><strong>คำถามที่พบบ่อย (FAQ)</strong></td><td>รวมคำตอบสั้นกระชับสำหรับ 10 ปัญหาที่นิสิตพบบ่อยที่สุด</td><td style="text-align:center;font-weight:800;">14</td></tr>
        </tbody>
      </table>

      <div class="callout info">
        <div class="callout-title">หมายเหตุด้านการคุ้มครองข้อมูลส่วนบุคคล</div>
        ภาพหน้าจอประกอบในคู่มือฉบับนี้บันทึกจากระบบจริง KUNurse+Lab รุ่น v${VERSION} โดยใช้บัญชีนิสิตจำลอง (นางสาวณัฐธิดา ใจดี รหัสนิสิต 6711700123) และรายชื่ออาจารย์จำลอง เพื่อคุ้มครองข้อมูลส่วนบุคคลของนิสิตและบุคลากรทั้งหมด
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 2 / 14</span></div>
  </section>

  <!-- PAGE 3: 1-PAGE SUMMARY FLOWCHART -->
  <section class="page">
    <div class="page-header"><span>แผนภาพสรุปภาพรวม</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body" style="justify-content:center;">
      <div class="fig-card" style="padding:3mm;">
        <img src="${flowUri('flowchart_summary_1page_v214.png')}" style="max-height:230mm;" alt="แผนภาพสรุป 5 หัวข้อหลัก" />
        <div class="fig-cap">แผนภาพที่ 1: สรุปขั้นตอน 5 หัวข้อหลักสำหรับนิสิตพยาบาลในหน้าเดียว</div>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 3 / 14</span></div>
  </section>

  <!-- PAGE 4: MISSION 1 PART 1 — LOGIN -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 1: การเข้าสู่ระบบและใช้งานหน้าหลัก</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner">
        <span class="tag">หัวข้อที่ 1 • เริ่มต้นใช้งานระบบ</span>
        <h2>การเข้าสู่ระบบและจัดการบัญชีนิสิต</h2>
      </div>
      <p class="lead">นิสิตสามารถเข้าใช้งานระบบได้ทั้งจากคอมพิวเตอร์ แท็บเล็ต และสมาร์ทโฟน โดยแนะนำให้เข้าสู่ระบบด้วยบัญชี Google ของมหาวิทยาลัย (@ku.th) เพื่อความสะดวกรวดเร็ว</p>

      <div class="fig-card">
        <img src="${focusUri('focus_01_login.png')}" style="max-height:95mm;" alt="หน้าเข้าสู่ระบบ" />
        <div class="fig-cap">รูปที่ 1.1: หน้าเข้าสู่ระบบ (Sign In) กรอกรหัสนิสิต หรือกดลงชื่อเข้าใช้ด้วย Google (@ku.th)</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num">1</span><div class="step-content"><span class="step-title">เข้าสู่ระบบด้วยบัญชี Google (@ku.th) หรือรหัสนิสิต:</span> กดปุ่ม "ลงชื่อเข้าใช้ด้วย Google" ด้วยอีเมล @ku.th หรือกรอกรหัสนิสิต 10 หลักและรหัสผ่าน แล้วกดปุ่มเข้าสู่ระบบ (Sign In)</div></div>
        <div class="step-item"><span class="step-num">2</span><div class="step-content"><span class="step-title">กรณีลืมรหัสผ่านให้ติดต่อผู้ดูแลระบบ:</span> หากลืมรหัสผ่านหรือไม่สามารถเข้าสู่ระบบได้ กรุณาติดต่อผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเพื่อช่วยตรวจสอบและรีเซ็ตรหัสผ่านให้</div></div>
      </div>

      <div class="callout">
        <div class="callout-title">คำแนะนำหลังเข้าสู่ระบบครั้งแรก</div>
        กดอนุญาตการแจ้งเตือนเมื่อระบบสอบถาม เพื่อไม่พลาดข้อความแจ้งผลอนุมัติคำขอและแจ้งเตือนวันใกล้ครบกำหนดส่งคืนอุปกรณ์ โดยเมื่อเข้าสู่ระบบแล้วสามารถเปิดคู่มือนี้ได้ตลอดเวลาจากเมนูด้านซ้าย (Sidebar) หรือหน้าหลักนิสิต
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 4 / 14</span></div>
  </section>

  <!-- PAGE 5: MISSION 1 PART 2 — DASHBOARD & MOBILE BOTTOM NAV -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 1: หน้าหลักและเมนูบนมือถือ</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <h3>หน้าหลักของนิสิตและการใช้งานบนสมาร์ทโฟน</h3>
      <p class="lead">เมื่อเข้าสู่ระบบ หน้าหลักจะแสดงปุ่มทางลัดที่ใช้บ่อย แถบแจ้งเตือนวันครบกำหนดส่งคืนอุปกรณ์ และแถบเมนูด้านล่าง 5 ปุ่มที่ออกแบบให้กดใช้งานได้สะดวกด้วยมือเดียวบนสมาร์ทโฟน</p>

      <div class="two-col-mob">
        <div class="fig-card">
          <img src="${focusUri('focus_02_dashboard.png')}" style="max-height:112mm;" alt="หน้าหลักบนคอมพิวเตอร์" />
          <div class="fig-cap">รูปที่ 1.2: หน้าหลักของนิสิต แสดงปุ่มทางลัดและกล่องเตือนวันคืนอุปกรณ์</div>
        </div>
        <div class="fig-card">
          <img src="${focusUri('focus_03_mobile_nav.png')}" style="max-height:112mm;" alt="เมนูมือถือ 5 ปุ่มล่าง" />
          <div class="fig-cap">รูปที่ 1.3: แถบเมนูมือถือ 5 ปุ่มและปุ่มสแกน QR Code</div>
        </div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num">3</span><div class="step-content"><span class="step-title">ติดตามแถบสีเตือนกำหนดคืนอุปกรณ์บนหน้าหลัก:</span> ระบบคำนวณวันคงเหลือให้อัตโนมัติ (สีฟ้า = ยังไม่ครบกำหนด, สีเหลือง = ครบกำหนดวันนี้, สีแดง = เกินกำหนดคืน)</div></div>
        <div class="step-item"><span class="step-num">4</span><div class="step-content"><span class="step-title">รู้จัก 5 ปุ่มลัดด้านล่างบนมือถือ:</span> ปุ่มภาพรวม, ปุ่มยืม-คืน, ปุ่มกล้องสแกน QR Code วงกลมตรงกลางจอ, ปุ่มจองห้อง และปุ่มเมนูแอปย่อย พร้อมเมนู "คู่มือการใช้งานสำหรับนิสิต" ในแถบด้านซ้าย (Sidebar) ที่เปิดอ่านได้จากทุกหน้า</div></div>
      </div>

      <div class="callout info">
        <div class="callout-title">การสลับธีมและการปรับปรุงข้อมูลส่วนตัว</div>
        นิสิตสามารถสลับโหมดสว่างหรือโหมดมืดได้จากปุ่มด้านบน และสามารถอัปเดตหมายเลขโทรศัพท์ติดต่อได้ที่ปุ่ม "แก้ไขบัญชี" มุมขวาบนเพื่อให้เจ้าหน้าที่ติดต่อประสานงานได้สะดวก
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 5 / 14</span></div>
  </section>

  <!-- PAGE 6: MISSION 2 PART 1 — VISUAL CATALOG -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 2: การยืมครุภัณฑ์และเบิกวัสดุ (ใบเดียวจบ)</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner indigo">
        <span class="tag">หัวข้อที่ 2 • ใช้งานบ่อยมาก (อัปเดตใหม่ v${VERSION})</span>
        <h2>การขอยืมครุภัณฑ์และเบิกวัสดุรวมในคำขอเดียว</h2>
      </div>
      <p class="lead">นิสิตสามารถเลือกครุภัณฑ์ที่ต้องส่งคืนและวัสดุสิ้นเปลืองที่ต้องการเบิกรวมไว้ในคำขอเดียวได้ทันที โดยเริ่มต้นจากกดปุ่ม <strong>"ขอยืมครุภัณฑ์"</strong> หรือ <strong>"ขอเบิกวัสดุรายวิชา"</strong> บนหน้าหลัก</p>

      <div class="fig-card">
        <img src="${focusUri('focus_04_catalog.png')}" style="max-height:94mm;" alt="หน้าแคตตาล็อกภาพเลือกอุปกรณ์" />
        <div class="fig-cap">รูปที่ 2.1: หน้าเลือกอุปกรณ์แบบแคตตาล็อกภาพ เห็นรูปสินค้าจริง จำนวนคงเหลือ และปุ่มกดใส่ตะกร้า</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num indigo">1</span><div class="step-content"><span class="step-title">ค้นหาและหยิบอุปกรณ์ใส่ตะกร้าจากแคตตาล็อกภาพ:</span> พิมพ์ชื่ออุปกรณ์หรือกรองตามหมวดหมู่และห้องจัดเก็บ ระบุจำนวนที่ต้องการแล้วกดเพิ่มลงตะกร้า (หรือสลับเป็นแบบตารางรายการได้ตามถนัด)</div></div>
        <div class="step-item"><span class="step-num indigo">2</span><div class="step-content"><span class="step-title">ตรวจสอบรายการในตะกร้าก่อนกรอกรายละเอียด:</span> กดแถบตะกร้าด้านขวาเพื่อดูสรุปรายการครุภัณฑ์ที่ขอยืมและวัสดุสิ้นเปลืองที่ขอเบิกทั้งหมดรวมกันในคำขอเดียว</div></div>
      </div>

      <div class="callout info">
        <div class="callout-title">ระบบช่วยจำข้อมูลร่างอัตโนมัติ</div>
        หากเผลอปิดหน้าจอหรือสลับไปดูหน้าอื่นระหว่างเลือกอุปกรณ์ ระบบจะบันทึกข้อมูลร่างไว้ในเบราว์เซอร์ให้ เมื่อกลับเข้ามาใหม่สามารถกรอกต่อได้ทันทีโดยไม่ต้องเริ่มใหม่
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 6 / 14</span></div>
  </section>

  <!-- PAGE 7: MISSION 2 PART 2 — SUBGROUP/SEC & PATIENT SAFETY LOCK -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 2: การเลือกรายวิชา กลุ่มย่อย/Sec และเป้าหมายใช้งาน</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <h3>การระบุรายวิชา กลุ่มย่อย/หมู่เรียน (Sec) และเป้าหมายการใช้งาน</h3>
      <div class="fig-card">
        <img src="${focusUri('focus_05_borrow_form.png')}" style="max-height:102mm;" alt="แถบตะกร้าด้านขวา เลือกรายวิชาและเป้าหมายใช้งาน" />
        <div class="fig-cap">รูปที่ 2.2: แถบตะกร้าด้านขวาสำหรับเลือกรายวิชา (ดึงอาจารย์อัตโนมัติ), หัวข้อแล็บ/กลุ่มย่อย, หมู่เรียน (Sec) และเป้าหมายการใช้งาน</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num indigo">3</span><div class="step-content"><span class="step-title">เลือกรายวิชา พร้อมกลุ่มย่อยและหมู่เรียน (Sec):</span> ระบบแสดงรายวิชาที่นิสิตลงทะเบียนและดึงชื่ออาจารย์ประจำวิชาให้อัตโนมัติ จากนั้นเลือกหัวข้อแล็บ/กลุ่มย่อย และหมู่เรียน (Sec) ให้ตรงกับกลุ่มฝึก</div></div>
        <div class="step-item"><span class="step-num indigo">4</span><div class="step-content"><span class="step-title">เลือกเป้าหมายใช้งาน ระบุวันนัดรับ-คืน แล้วกดส่งคำขอ:</span> เลือกระหว่างหุ่นจำลอง (Sim-Lab) หรือคนจริง ระบุวัตถุประสงค์ วันรับของ และกำหนดคืนครุภัณฑ์ให้ครบถ้วนแล้วกดยืนยัน</div></div>
      </div>

      <div class="callout danger">
        <div class="callout-title">กฎเหล็กความปลอดภัยผู้ป่วย (Patient Safety): แยกหุ่นจำลองกับคนจริงให้ชัดเจน</div>
        • <strong>โหมดหุ่นจำลอง (Sim-Lab):</strong> สำหรับฝึกซ้อมในห้องแล็บ อนุญาตเบิกวัสดุสิ้นเปลืองสำหรับฝึกซ้อมเพื่อประหยัดงบประมาณคณะ (ติดป้าย "For Simulation Only")<br/>
        • <strong>โหมดคนจริง / คลินิก:</strong> ระบบล็อกความปลอดภัย 100% คัดเฉพาะวัสดุสิ้นเปลืองล็อตที่ยังไม่หมดอายุเท่านั้น <strong>ห้ามนำวัสดุสิ้นเปลืองสำหรับฝึกหุ่นจำลองไปใช้กับผู้ป่วยจริงโดยเด็ดขาด</strong>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 7 / 14</span></div>
  </section>

  <!-- PAGE 8: MISSION 3 PART 1 — STATUS & TRACKING -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 3: การติดตามสถานะ แก้ไข และรับ-คืนอุปกรณ์</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner sky">
        <span class="tag">หัวข้อที่ 3 • ใช้งานบ่อยมาก (อัปเดตใหม่ v${VERSION})</span>
        <h2>การติดตามสถานะคำขอและการแก้ไขก่อนอนุมัติ</h2>
      </div>
      <p class="lead">นิสิตสามารถตรวจสอบความคืบหน้าของคำขอทั้งหมดได้ในเมนู <strong>"ยืม-คืนครุภัณฑ์ &amp; เบิกพัสดุ"</strong> โดยดูความหมายจากแถบสี 4 สถานะดังนี้</p>

      <table class="clean-tbl">
        <thead>
          <tr><th style="width:27%;">สถานะคำขอ</th><th>ความหมายและสิ่งที่นิสิตทำได้</th></tr>
        </thead>
        <tbody>
          <tr><td><span class="st-pill st-y">รออนุมัติ</span></td><td>ส่งคำขอแล้ว อยู่ระหว่างรออาจารย์และเจ้าหน้าที่ตรวจ — <strong>กดแก้ไขหรือเพิ่มพ่วงรายการได้</strong></td></tr>
          <tr><td><span class="st-pill st-b">อนุมัติแล้ว</span></td><td>ได้รับการอนุมัติเรียบร้อย — เปิดใบยืม/ใบเบิก (QR Code) ไปรับอุปกรณ์หน้าเคาน์เตอร์</td></tr>
          <tr><td><span class="st-pill st-g">รับอุปกรณ์แล้ว</span></td><td>รับอุปกรณ์ไปใช้งานแล้ว — ดูแลรักษาและนำครุภัณฑ์มาส่งคืนภายในกำหนดเวลา</td></tr>
          <tr><td><span class="st-pill st-s">คืนแล้ว</span></td><td>ส่งคืนครุภัณฑ์ครบถ้วนและเจ้าหน้าที่ตรวจรับเรียบร้อย ปิดรายการสมบูรณ์</td></tr>
        </tbody>
      </table>

      <div class="fig-card">
        <img src="${focusUri('focus_06_borrow_status.png')}" style="max-height:112mm;" alt="หน้ารายการคำขอและสถานะ" />
        <div class="fig-cap">รูปที่ 3.1: หน้ารายการคำขอ แสดงปุ่มกรองสถานะ ปุ่มแก้ไขสำหรับรายการรออนุมัติ และรายการพ่วงยืม-เบิก</div>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 8 / 14</span></div>
  </section>

  <!-- PAGE 9: MISSION 3 PART 2 — EDIT MODAL + QR PICKUP & RETURN -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 3: การแก้ไขคำขอและการรับ-คืนอุปกรณ์</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <h3>การแก้ไขคำขอขณะ "รออนุมัติ" และการรับ-คืนอุปกรณ์</h3>
      <div class="fig-card">
        <img src="${focusUri('focus_07_edit_modal.png')}" style="max-height:118mm;" alt="หน้าต่างแก้ไขคำขอ" />
        <div class="fig-cap">รูปที่ 3.2: หน้าต่างแก้ไขคำขอ สามารถปรับจำนวน เปลี่ยนกลุ่มย่อย/Sec และเพิ่มพ่วงรายการยืม-เบิกได้ก่อนอนุมัติ</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num sky">1</span><div class="step-content"><span class="step-title">แก้ไขหรือเพิ่มพ่วงรายการได้โดยไม่ต้องยกเลิกใบเดิม:</span> เมื่อคำขอยังเป็น "รออนุมัติ" กดปุ่ม "แก้ไข" เพื่อปรับจำนวน เปลี่ยนกลุ่มย่อย/หมู่เรียน (Sec) หรือเพิ่มพ่วงครุภัณฑ์/วัสดุสิ้นเปลืองในคำขอเดียวกันได้ทันที</div></div>
        <div class="step-item"><span class="step-num sky">2</span><div class="step-content"><span class="step-title">แสดง QR Code หน้าเคาน์เตอร์เพื่อรับอุปกรณ์:</span> เมื่อสถานะเป็น "อนุมัติแล้ว" กดเปิดใบยืม/ใบเบิกบนมือถือให้เจ้าหน้าที่สแกนจ่ายอุปกรณ์ได้อย่างรวดเร็ว</div></div>
        <div class="step-item"><span class="step-num sky">3</span><div class="step-content"><span class="step-title">ทำความสะอาดและส่งคืนครุภัณฑ์ภายในวันและเวลาที่กำหนดส่งคืน:</span> ตรวจชิ้นส่วนให้ครบ จัดเก็บลงกล่องตามเดิม ส่งคืนหน้าเคาน์เตอร์ (วัสดุสิ้นเปลืองที่ยังไม่เปิดซองสามารถนำส่งคืนได้) และรอสถานะเปลี่ยนเป็น "คืนแล้ว"</div></div>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 9 / 14</span></div>
  </section>

  <!-- PAGE 10: MISSION 4 PART 1 — SELF-PRACTICE TIMETABLE & BOOKING -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 4: การจองห้องฝึกปฏิบัติด้วยตนเอง</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner rose">
        <span class="tag">หัวข้อที่ 4 • เตรียมความพร้อมสอบ OSCE</span>
        <h2>การจองห้องฝึกปฏิบัติด้วยตนเองและเพิ่มเพื่อนร่วมกลุ่ม</h2>
      </div>
      <p class="lead">นิสิตสามารถจองรอบเข้าฝึกซ้อมทักษะนอกเวลาเรียนได้ด้วยตนเองผ่านเมนู <strong>"ขอเข้าฝึกปฏิบัติด้วยตนเอง"</strong> ทั้งแบบฝึกเดี่ยวและแบบกลุ่มเพื่อน</p>

      <div class="two-col">
        <div class="fig-card">
          <img src="${focusUri('focus_09_practice_rooms.png')}" style="max-height:92mm;" alt="หน้าตารางห้องฝึกปฏิบัติ" />
          <div class="fig-cap">รูปที่ 4.1: ดูห้องที่เปิดให้จองและเลือกรอบเวลาว่าง</div>
        </div>
        <div class="fig-card">
          <img src="${focusUri('focus_10_practice_book.png')}" style="max-height:92mm;" alt="หน้ากรอกจองรอบฝึกปฏิบัติ" />
          <div class="fig-cap">รูปที่ 4.2: เลือกหัตถการ เพิ่มเพื่อนร่วมกลุ่ม และกดยืนยัน</div>
        </div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num rose">1</span><div class="step-content"><span class="step-title">ตรวจสอบห้องที่เปิดให้จองและรอบเวลาว่าง:</span> ดูห้องปฏิบัติการที่เปิดรับจองและคลิกเลือกรอบเวลาที่ยังมีที่นั่งว่าง (ป้ายสีเขียว) บนปฏิทิน</div></div>
        <div class="step-item"><span class="step-num rose">2</span><div class="step-content"><span class="step-title">เลือกหัวข้อหัตถการ รายวิชา และเพิ่มเพื่อนร่วมกลุ่ม:</span> ระบุทักษะที่ต้องการฝึก เลือกรายวิชาพร้อมกลุ่มย่อย/หมู่เรียน (Sec) พิมพ์ชื่อเพิ่มเพื่อนร่วมกลุ่ม (ถ้ามี) แล้วกดปุ่ม "ยืนยันการจองรอบฝึกปฏิบัติ"</div></div>
      </div>

      <div class="callout info">
        <div class="callout-title">ประโยชน์ของการเพิ่มรายชื่อเพื่อนร่วมกลุ่มในใบจองเดียวกัน</div>
        เพื่อนทุกคนที่ถูกเพิ่มในรายการจองจะได้รับบัตรเข้าห้อง (E-Ticket) และ QR Code ประจำตัวครบทุกคน เพื่อสแกนบันทึกชั่วโมงฝึกปฏิบัติสะสมเข้าบัญชีของแต่ละคนได้อย่างถูกต้อง
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 10 / 14</span></div>
  </section>

  <!-- PAGE 11: MISSION 4 PART 2 — DIGITAL E-TICKET & QR CHECK-IN -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 4: บัตรเข้าห้อง (E-Ticket) และสแกน QR Check-in</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <h3>การเปิดบัตรเข้าห้อง (E-Ticket) และสแกน QR Check-in สะสมชั่วโมง</h3>
      <div class="fig-card">
        <img src="${focusUri('focus_11_eticket_qr.png')}" style="max-height:126mm;" alt="บัตรเข้าห้อง E-Ticket พร้อม QR Code" />
        <div class="fig-cap">รูปที่ 4.3: บัตรเข้าห้องปฏิบัติการ (E-Ticket) พร้อม QR Code สำหรับสแกน Check-in หน้าห้องแล็บ</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num rose">3</span><div class="step-content"><span class="step-title">เปิดบัตรเข้าห้อง (E-Ticket) ในแท็บ "รายการคำขอ &amp; การอนุมัติ":</span> กดเปิดบัตรบนสมาร์ทโฟนก่อนถึงเวลาเข้าฝึก และสามารถกดปุ่ม "เปิดโหมดสแกนเต็มจอ" เพื่อปรับความสว่างให้สแกนติดง่าย</div></div>
        <div class="step-item"><span class="step-num rose">4</span><div class="step-content"><span class="step-title">สแกน QR Check-in ก่อนเข้าฝึก และ Check-out เมื่อฝึกเสร็จ:</span> มาถึงหน้าห้องก่อนเวลา 5–10 นาที สแกนทั้งตอนเข้าและตอนออกหลังจัดเก็บอุปกรณ์เรียบร้อย เพื่อให้ระบบสะสมชั่วโมงฝึกปฏิบัติให้อัตโนมัติ</div></div>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 11 / 14</span></div>
  </section>

  <!-- PAGE 12: MISSION 5 — PRACTICE KITS -->
  <section class="page">
    <div class="page-header"><span>หัวข้อที่ 5: การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner violet">
        <span class="tag">หัวข้อที่ 5 • ทางลัดเบิกครบเซ็ตในคลิกเดียว</span>
        <h2>การขอเบิกชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits)</h2>
      </div>
      <p class="lead">สำหรับหัตถการที่ต้องใช้ครุภัณฑ์และวัสดุสิ้นเปลืองหลายอย่างร่วมกัน ระบบได้จัดชุดฝึกสำเร็จรูปไว้ให้พร้อมเบิกในเมนู <strong>"ชุดฝึกปฏิบัติการสำเร็จรูป (Kits)"</strong> ช่วยประหยัดเวลาและลดการเลือกอุปกรณ์ตกหล่น</p>

      <div class="fig-card">
        <img src="${focusUri('focus_08_kits.png')}" style="max-height:112mm;" alt="หน้าชุดฝึกปฏิบัติการสำเร็จรูป" />
        <div class="fig-cap">รูปที่ 5.1: หน้าชุดฝึกปฏิบัติการสำเร็จรูป (Practice Kits) แสดงส่วนประกอบในชุดและปุ่มขอยืม/เบิกในคลิกเดียว</div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num violet">1</span><div class="step-content"><span class="step-title">ค้นหาชุดฝึกตามชื่อหัตถการหรือรายวิชา:</span> พิมพ์ชื่อหัตถการ เช่น ทำแผลปลอดเชื้อ สวนปัสสาวะ หรือสัญญาณชีพ หรือเลือกจากปุ่มหมวดหมู่ด้านบน</div></div>
        <div class="step-item"><span class="step-num violet">2</span><div class="step-content"><span class="step-title">ตรวจสอบส่วนประกอบและจำนวนชุดพร้อมจัด:</span> ดูรายชื่ออุปกรณ์ครบชุดและตัวเลขสีเขียวที่ระบุจำนวนชุดที่คลังพร้อมจัดเตรียมให้ได้</div></div>
        <div class="step-item"><span class="step-num violet">3</span><div class="step-content"><span class="step-title">กดปุ่ม "ขอยืม/เบิกชุดนี้" เพื่อส่งคำขอครบชุด:</span> ระบุจำนวนชุด รายวิชา และวันรับ-คืน ระบบจะดึงรายการทั้งหมดเข้าคำขอให้อัตโนมัติ</div></div>
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 12 / 14</span></div>
  </section>

  <!-- PAGE 13: EXTRA FEATURES & PATIENT SAFETY -->
  <section class="page">
    <div class="page-header"><span>เพิ่มเติม: เช็กสต็อก แจ้งซ่อม และความปลอดภัยผู้ป่วย</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner amber">
        <span class="tag">การใช้งานเพิ่มเติม &amp; ข้อปฏิบัติสำคัญ</span>
        <h2>เช็กสต็อกล่วงหน้า แจ้งชำรุดผ่าน QR Code และความปลอดภัยผู้ป่วย</h2>
      </div>

      <div class="two-col">
        <div class="fig-card">
          <img src="${focusUri('focus_12_inventory.png')}" style="max-height:84mm;" alt="หน้าทะเบียนพัสดุ" />
          <div class="fig-cap">รูปที่ 6.1: ตรวจยอดคงเหลือพร้อมใช้ในเมนูทะเบียนพัสดุ</div>
        </div>
        <div class="fig-card">
          <img src="${focusUri('focus_13_report.png')}" style="max-height:84mm;" alt="หน้าเปิดใบแจ้งซ่อม" />
          <div class="fig-cap">รูปที่ 6.2: แจ้งอุปกรณ์ชำรุดพร้อมแนบรูปถ่ายส่งเจ้าหน้าที่</div>
        </div>
      </div>

      <div class="steps-grid">
        <div class="step-item"><span class="step-num amber">1</span><div class="step-content"><span class="step-title">เช็กสต็อกล่วงหน้าในเมนูทะเบียนพัสดุ:</span> ค้นหาชื่อหรือรหัสอุปกรณ์ และกรองแยก "ครุภัณฑ์คงทน" กับ "วัสดุสิ้นเปลือง" เพื่อตรวจสอบจำนวนคงเหลือและสถานที่จัดเก็บก่อนยื่นคำขอ</div></div>
        <div class="step-item"><span class="step-num amber">2</span><div class="step-content"><span class="step-title">พบอุปกรณ์ชำรุดระหว่างฝึก ให้สแกน QR Code แล้วกดแจ้งซ่อม:</span> กดปุ่มกล้องสแกน QR Code บนครุภัณฑ์ แตะเลือกอาการเสียด่วน แนบรูปถ่ายจุดชำรุด แล้วกดส่งถึงเจ้าหน้าที่ได้ทันที</div></div>
      </div>

      <div class="callout danger">
        <div class="callout-title">คำเตือนความปลอดภัยผู้ป่วยสูงสุด (Patient Safety Warning)</div>
        • ห้ามนำวัสดุสิ้นเปลืองที่มีป้ายกำกับ <strong>"สำหรับฝึกกับหุ่นจำลองเท่านั้น (For Simulation Only)"</strong> ไปใช้กับผู้ป่วยจริงบนหอผู้ป่วยหรือในคลินิกโดยเด็ดขาด<br/>
        • ก่อนทำหัตถการกับผู้ป่วยจริงทุกครั้ง ต้องตรวจสอบวันหมดอายุ สภาพซองปลอดเชื้อ และยืนยันว่าเบิกผ่านโหมด <strong>"ใช้งานกับคนจริง / คลินิก"</strong> เท่านั้น<br/>
        • ห้ามเก็บอุปกรณ์ที่ชำรุดหรือชิ้นส่วนไม่ครบลงกล่องโดยไม่แจ้ง ให้แจ้งเจ้าหน้าที่หรือส่งใบแจ้งซ่อมในระบบทันที
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 13 / 14</span></div>
  </section>

  <!-- PAGE 14: 10 CONCISE FAQS (Final page — NO contact box per specification) -->
  <section class="page">
    <div class="page-header"><span>คำถามที่พบบ่อยสำหรับนิสิต (FAQ)</span><span>คู่มือการใช้งานสำหรับนิสิต (v${VERSION})</span></div>
    <div class="page-body">
      <div class="mission-banner">
        <span class="tag">FREQUENTLY ASKED QUESTIONS</span>
        <h2>10 คำถามที่พบบ่อยสำหรับนิสิต</h2>
      </div>
      <div class="faq-grid">
        ${faqCards}
      </div>
    </div>
    <div class="page-footer"><span>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span class="page-num">หน้า 14 / 14</span></div>
  </section>

</body>
</html>`;

  return applyThaiTypography(rawHtml);
}

// ============================================================================
// 3. AIRY 5-PAGE MOBILE QUICK START PDF (Infographic for LINE / Smartphone)
// ============================================================================
function buildQuickStartHtml() {
  const rawHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>คู่มือฉบับย่อสำหรับนิสิต KUNurse+Lab Quick Start 5 หน้า (v${VERSION})</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Prompt', 'TH Sarabun New', 'Sarabun', 'Segoe UI', sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .nw { white-space: nowrap; }

    .sheet {
      width: 210mm;
      height: 297mm;
      padding: 12mm 13mm 11mm 13mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: linear-gradient(180deg, #f8fafc 0%, #ffffff 38%, #f0fdfa 100%);
      page-break-after: always;
      overflow: hidden;
    }
    .sheet:last-child { page-break-after: auto; }

    .top-pill {
      display: flex; align-items: center; justify-content: space-between;
      padding: 3.6mm 5mm; border-radius: 4mm; color: #ffffff;
      background: linear-gradient(90deg, #0f766e 0%, #0d9488 55%, #0284c7 100%);
      box-shadow: 0 4px 14px rgba(15, 118, 110, 0.2);
      margin-bottom: 4mm;
    }
    .top-pill.indigo { background: linear-gradient(90deg, #4338ca 0%, #6366f1 60%, #0284c7 100%); }
    .top-pill.sky    { background: linear-gradient(90deg, #0369a1 0%, #0284c7 60%, #0d9488 100%); }
    .top-pill.rose   { background: linear-gradient(90deg, #be123c 0%, #e11d48 58%, #f43f5e 100%); }
    .top-pill h2 { font-size: 15.5pt; font-weight: 800; line-height: 1.25; }
    .top-pill .pg-tag {
      font-size: 10.5pt; font-weight: 800; background: rgba(255,255,255,0.22);
      padding: 1mm 3.6mm; border-radius: 999px; border: 1px solid rgba(255,255,255,0.35);
      white-space: nowrap;
    }

    .content-area { flex: 1; display: flex; flex-direction: column; gap: 3.8mm; }

    .hero-cover {
      border-radius: 5.5mm;
      background: linear-gradient(135deg, #0f766e 0%, #0d9488 55%, #0284c7 100%);
      color: #ffffff; padding: 6.5mm 7mm;
      display: flex; align-items: center; justify-content: space-between; gap: 5mm;
      box-shadow: 0 10px 24px rgba(15, 118, 110, 0.22);
    }
    .hero-cover h1 { font-size: 21pt; font-weight: 900; line-height: 1.24; margin: 1.5mm 0; }
    .hero-cover p { font-size: 11.2pt; color: #e0f2fe; line-height: 1.45; }
    .hero-mascot { width: 32mm; height: auto; filter: drop-shadow(0 8px 14px rgba(0,0,0,0.22)); flex-shrink: 0; }

    .card {
      background: #ffffff; border: 1.2pt solid #cbd5e1; border-radius: 4.5mm;
      padding: 4.2mm 4.8mm; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
      text-align: left;
    }
    .card.teal   { border-color: #99f6e4; background: linear-gradient(135deg, #f0fdfa 0%, #ffffff 70%); }
    .card.indigo { border-color: #c7d2fe; background: linear-gradient(135deg, #eef2ff 0%, #ffffff 70%); }
    .card.amber  { border-color: #fde68a; background: linear-gradient(135deg, #fffbeb 0%, #ffffff 70%); }
    .card.rose   { border-color: #fecdd3; background: linear-gradient(135deg, #fff1f2 0%, #ffffff 70%); }

    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 3.8mm; }
    .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 3mm; }

    .step-card {
      background: #ffffff; border: 1.1pt solid #e2e8f0; border-radius: 3.8mm;
      padding: 3.6mm; display: flex; flex-direction: column; gap: 1.5mm; text-align: left;
    }
    .step-num-big {
      display: inline-flex; align-items: center; justify-content: center;
      width: 8.5mm; height: 8.5mm; border-radius: 2.8mm;
      background: #0f766e; color: #ffffff; font-size: 12.5pt; font-weight: 900;
    }
    .step-num-big.indigo { background: #4f46e5; }
    .step-num-big.sky    { background: #0284c7; }
    .step-num-big.amber  { background: #d97706; }
    .step-num-big.rose   { background: #e11d48; }

    .card-title { font-size: 12.5pt; font-weight: 800; color: #0f172a; line-height: 1.3; }
    .card-body  { font-size: 10.6pt; color: #334155; line-height: 1.48; text-align: left; }

    .shot-frame {
      background: #f1f5f9; border: 1pt solid #cbd5e1; border-radius: 3.8mm;
      padding: 2.2mm; text-align: center;
    }
    .shot-frame img {
      max-width: 100%; width: auto; height: auto; border-radius: 2.4mm; display: block; margin: 0 auto;
    }
    .shot-cap { font-size: 10pt; font-weight: 700; color: #475569; margin-top: 1.6mm; }

    .status-chip {
      border-radius: 3.5mm; padding: 3.4mm; text-align: center; border: 1.2pt solid;
    }
    .status-chip .st-head { font-size: 11.8pt; font-weight: 900; margin-bottom: 1mm; }
    .status-chip .st-txt  { font-size: 9.8pt; line-height: 1.4; }

    .qfaq-box {
      background: #ffffff; border: 1pt solid #cbd5e1; border-left: 3.8pt solid #0f766e;
      border-radius: 3.2mm; padding: 4mm 4.6mm; text-align: left;
    }
    .qfaq-q { font-size: 11.4pt; font-weight: 800; color: #0f172a; margin-bottom: 1mm; line-height: 1.32; }
    .qfaq-a { font-size: 10.6pt; color: #334155; line-height: 1.46; }

    .footer-bar {
      margin-top: 3mm; padding-top: 2.4mm; border-top: 1pt solid #cbd5e1;
      display: flex; justify-content: space-between; align-items: center;
      font-size: 9.8pt; font-weight: 600; color: #64748b;
    }
  </style>
</head>
<body>

  <!-- PAGE 1: MINI COVER + MISSION 1 (LOGIN & MOBILE 5-BUTTON NAV) -->
  <section class="sheet">
    <div class="content-area">
      <div class="hero-cover">
        <div>
          <div style="display:inline-block;background:rgba(255,255,255,0.2);padding:1mm 3.5mm;border-radius:999px;font-size:10pt;font-weight:700;">
            Quick Start 5 หน้า • ฉบับพกพามือถือ (v${VERSION})
          </div>
          <h1>คู่มือฉบับย่อสำหรับนิสิต<br/>KUNurse+Lab</h1>
          <p>สรุป 5 หัวข้อที่นิสิตใช้บ่อยที่สุด อ่านจบใน 3 นาที<br/>คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</p>
        </div>
        <img src="${MASCOT_URI}" alt="KUNurse+Lab Mascot" class="hero-mascot" />
      </div>

      <div class="card teal">
        <div class="card-title" style="color:#0f766e;margin-bottom:2.5mm;">หัวข้อที่ 1: เข้าสู่ระบบง่ายๆ 2 วิธี</div>
        <div class="grid-2">
          <div class="step-card">
            <span class="step-num-big">A</span>
            <div class="card-title">บัญชี Google (@ku.th) [แนะนำ]</div>
            <div class="card-body">กดปุ่ม "ลงชื่อเข้าใช้ด้วย Google" แล้วเลือกอีเมล @ku.th ของมหาวิทยาลัย ไม่ต้องจำรหัสผ่านแยก</div>
          </div>
          <div class="step-card">
            <span class="step-num-big sky">B</span>
            <div class="card-title">รหัสนิสิต 10 หลัก + รหัสผ่าน</div>
            <div class="card-body">กรอกรหัสนิสิตและรหัสผ่าน แล้วกด Sign In หากลืมรหัสผ่านกรุณาติดต่อผู้ดูแลระบบเพื่อรีเซ็ตรหัสผ่านให้</div>
          </div>
        </div>
      </div>

      <div class="grid-2" style="align-items:stretch;">
        <div class="shot-frame" style="display:flex;flex-direction:column;justify-content:center;">
          <img src="${focusUri('focus_03_mobile_nav.png')}" style="max-height:115mm;" alt="เมนูมือถือ 5 ปุ่ม" />
          <div class="shot-cap">แผนที่เมนูบนสมาร์ทโฟน (กดง่ายด้วยมือเดียว)</div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div class="card-title" style="color:#4338ca;">รู้จัก 5 ปุ่มลัดด้านล่างบนมือถือ</div>
          <div class="step-card"><div class="card-title">1. ภาพรวม (หน้าหลัก)</div><div class="card-body">ดูครุภัณฑ์ที่ถือครองและแถบสีนับถอยหลังวันคืน</div></div>
          <div class="step-card"><div class="card-title">2. ยืม-คืน</div><div class="card-body">ยื่นคำขอยืม-เบิก ดูสถานะ และเปิด QR Code รับของ</div></div>
          <div class="step-card" style="border-color:#0284c7;background:#f0f9ff;"><div class="card-title" style="color:#0369a1;">3. ปุ่มกล้องสแกน QR Code กลางจอ</div><div class="card-body">ส่องสแกนครุภัณฑ์ ดูข้อมูลเครื่อง หรือแจ้งชำรุดทันที</div></div>
          <div class="step-card"><div class="card-title">4. จองห้อง • 5. แอปย่อย</div><div class="card-body">จองห้องฝึกด้วยตนเอง ดูชุดฝึกสำเร็จรูป และเปิดคู่มือ</div></div>
        </div>
      </div>
    </div>
    <div class="footer-bar"><span>KUNurse+Lab Quick Start v${VERSION} • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span>หน้า 1 / 5</span></div>
  </section>

  <!-- PAGE 2: MISSION 2 (BORROW & REQUISITION + SAFETY LOCK) -->
  <section class="sheet">
    <div class="top-pill indigo">
      <h2>หัวข้อที่ 2: ยืมครุภัณฑ์ &amp; เบิกวัสดุ (รวมในคำขอเดียว)</h2>
      <span class="pg-tag">หน้า 2 / 5 • ใช้บ่อยมาก</span>
    </div>
    <div class="content-area">
      <div class="grid-4">
        <div class="step-card"><span class="step-num-big indigo">1</span><div class="card-title">เลือกจากแคตตาล็อกภาพ</div><div class="card-body">เห็นรูปสินค้าจริง ระบุจำนวนแล้วกดเพิ่มลงตะกร้า</div></div>
        <div class="step-card"><span class="step-num-big">2</span><div class="card-title">เลือกวิชา + กลุ่มย่อย/Sec</div><div class="card-body">ดึงชื่ออาจารย์อัตโนมัติ พร้อมเลือกกลุ่มย่อยและหมู่เรียน</div></div>
        <div class="step-card"><span class="step-num-big rose">3</span><div class="card-title">แยกหุ่นจำลอง vs คนจริง</div><div class="card-body">เลือกเป้าหมายใช้งานให้ตรงกับความเป็นจริงทุกครั้ง</div></div>
        <div class="step-card"><span class="step-num-big amber">4</span><div class="card-title">ระบุวันรับ-คืน &amp; ส่งคำขอ</div><div class="card-body">ตรวจรายการในตะกร้าให้ครบแล้วกดยืนยันส่งคำขอ</div></div>
      </div>

      <div class="grid-2">
        <div class="shot-frame">
          <img src="${focusUri('focus_04_catalog.png')}" style="max-height:84mm;" alt="แคตตาล็อกภาพ" />
          <div class="shot-cap">เลือกอุปกรณ์จากแคตตาล็อกภาพแล้วหยิบใส่ตะกร้า</div>
        </div>
        <div class="shot-frame">
          <img src="${focusUri('focus_05_borrow_form.png')}" style="max-height:84mm;" alt="แถบตะกร้าด้านขวา เลือกกลุ่มย่อย Sec และเป้าหมายใช้งาน" />
          <div class="shot-cap">แถบตะกร้าด้านขวา: ระบุกลุ่มย่อย/หมู่เรียน (Sec) และหุ่นจำลองหรือคนจริง</div>
        </div>
      </div>

      <div class="card rose">
        <div class="card-title" style="color:#be123c;margin-bottom:2.2mm;">กฎเหล็กความปลอดภัยผู้ป่วย (Patient Safety): หุ่นจำลอง vs คนจริง</div>
        <div class="grid-2">
          <div class="card teal" style="padding:3.4mm;">
            <div class="card-title" style="color:#0f766e;">โหมดหุ่นจำลอง (Sim-Lab)</div>
            <div class="card-body" style="margin-top:1mm;">ใช้ฝึกในห้องแล็บและสอบ OSCE อนุญาตเบิกวัสดุสิ้นเปลืองฝึกซ้อมเพื่อประหยัดงบฯ • <strong>ห้ามนำไปใช้กับผู้ป่วยจริงโดยเด็ดขาด</strong></div>
          </div>
          <div class="card rose" style="padding:3.4mm;border-color:#dc2626;">
            <div class="card-title" style="color:#b91c1c;">โหมดใช้งานกับคนจริง / คลินิก</div>
            <div class="card-body" style="margin-top:1mm;">ใช้บนหอผู้ป่วยหรือคลินิก ระบบล็อกความปลอดภัย 100% คัดเฉพาะวัสดุสิ้นเปลืองล็อตที่ <strong>ยังไม่หมดอายุ</strong> เท่านั้น</div>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-bar"><span>KUNurse+Lab Quick Start v${VERSION} • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span>หน้า 2 / 5</span></div>
  </section>

  <!-- PAGE 3: MISSION 3 (STATUS CHEAT SHEET + EDIT + QR PICKUP) -->
  <section class="sheet">
    <div class="top-pill sky">
      <h2>หัวข้อที่ 3: ติดตามสถานะ แก้ไขก่อนอนุมัติ และรับ-คืนด้วย QR Code</h2>
      <span class="pg-tag">หน้า 3 / 5 • ใช้บ่อยมาก</span>
    </div>
    <div class="content-area">
      <div class="grid-4">
        <div class="status-chip" style="background:#fffbeb;border-color:#f59e0b;color:#78350f;">
          <div class="st-head">รออนุมัติ</div>
          <div class="st-txt">รออาจารย์และเจ้าหน้าที่<br/><strong>กดแก้ไข/เพิ่มพ่วงได้</strong></div>
        </div>
        <div class="status-chip" style="background:#eff6ff;border-color:#3b82f6;color:#1e3a8a;">
          <div class="st-head">อนุมัติแล้ว</div>
          <div class="st-txt">พร้อมติดต่อรับของ<br/><strong>เปิด QR Code ไปเคาน์เตอร์</strong></div>
        </div>
        <div class="status-chip" style="background:#ecfdf5;border-color:#10b981;color:#065f46;">
          <div class="st-head">รับอุปกรณ์แล้ว</div>
          <div class="st-txt">กำลังถือครองใช้งาน<br/><strong>เช็กวันคืนบนหน้าหลัก</strong></div>
        </div>
        <div class="status-chip" style="background:#f8fafc;border-color:#94a3b8;color:#334155;">
          <div class="st-head">คืนแล้ว</div>
          <div class="st-txt">ตรวจรับคืนครบถ้วน<br/><strong>ปิดรายการสมบูรณ์</strong></div>
        </div>
      </div>

      <div class="card teal">
        <div class="card-title" style="color:#0f766e;margin-bottom:1.2mm;">ส่งคำขอไปแล้วอยากแก้ หรืออยากเพิ่มเบิกวัสดุพ่วง ทำได้ทันทีโดยไม่ต้องยกเลิก!</div>
        <div class="card-body">หากคำขอยังเป็นสถานะ <strong>"รออนุมัติ"</strong> กดปุ่ม <strong>"แก้ไข"</strong> เพื่อปรับจำนวน เปลี่ยนกลุ่มย่อย/หมู่เรียน (Sec) หรือกดเพิ่มพ่วงรายการครุภัณฑ์และวัสดุสิ้นเปลืองในคำขอเดียวกันได้เลย</div>
      </div>

      <div class="grid-2">
        <div class="shot-frame">
          <img src="${focusUri('focus_06_borrow_status.png')}" style="max-height:110mm;" alt="หน้าติดตามสถานะคำขอ" />
          <div class="shot-cap">หน้ารายการคำขอ: ดูสถานะและกดปุ่มแก้ไข</div>
        </div>
        <div class="shot-frame">
          <img src="${focusUri('focus_07_edit_modal.png')}" style="max-height:110mm;" alt="หน้าต่างแก้ไขคำขอ" />
          <div class="shot-cap">หน้าต่างแก้ไขคำขอขณะสถานะรออนุมัติ</div>
        </div>
      </div>
    </div>
    <div class="footer-bar"><span>KUNurse+Lab Quick Start v${VERSION} • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span>หน้า 3 / 5</span></div>
  </section>

  <!-- PAGE 4: MISSION 4 (SELF-PRACTICE & E-TICKET) + MISSION 5 (PRACTICE KITS) -->
  <section class="sheet">
    <div class="top-pill rose">
      <h2>หัวข้อที่ 4: จองห้องฝึกด้วยตนเอง &amp; หัวข้อที่ 5: ชุดฝึกสำเร็จรูป</h2>
      <span class="pg-tag">หน้า 4 / 5 • เตรียมสอบ OSCE</span>
    </div>
    <div class="content-area">
      <div class="grid-4">
        <div class="step-card"><span class="step-num-big rose">1</span><div class="card-title">เลือกรอบว่าง</div><div class="card-body">ดูรอบเวลาสีเขียวในเมนูขอเข้าฝึกปฏิบัติ</div></div>
        <div class="step-card"><span class="step-num-big">2</span><div class="card-title">กรอกจอง + เพื่อน</div><div class="card-body">เลือกหัตถการ กลุ่มย่อย/Sec และเพิ่มชื่อเพื่อน</div></div>
        <div class="step-card"><span class="step-num-big sky">3</span><div class="card-title">เปิดบัตร E-Ticket</div><div class="card-body">เตรียม QR Code บนมือถือจากแท็บรายการคำขอ</div></div>
        <div class="step-card"><span class="step-num-big amber">4</span><div class="card-title">สแกน Check-in/Out</div><div class="card-body">สแกนเข้า-ออกหน้าห้องเพื่อสะสมชั่วโมงฝึก</div></div>
      </div>

      <div class="grid-2">
        <div class="shot-frame">
          <img src="${focusUri('focus_10_practice_book.png')}" style="max-height:92mm;" alt="หน้ากรอกจองรอบฝึก" />
          <div class="shot-cap">เลือกหัตถการ เพิ่มเพื่อนร่วมกลุ่ม และกดยืนยันจอง</div>
        </div>
        <div class="shot-frame">
          <img src="${focusUri('focus_11_eticket_qr.png')}" style="max-height:92mm;" alt="บัตร E-Ticket" />
          <div class="shot-cap">บัตรเข้าห้อง (E-Ticket) สแกน Check-in หน้าห้องแล็บ</div>
        </div>
      </div>

      <div class="card indigo">
        <div class="grid-2" style="align-items:center;">
          <div>
            <div class="card-title" style="color:#4338ca;margin-bottom:1.5mm;">หัวข้อที่ 5: ทางลัดเบิกชุดฝึกสำเร็จรูป (Practice Kits)</div>
            <div class="card-body">
              ไม่อยากเลือกอุปกรณ์ทีละชิ้น? เข้าเมนู <strong>"ชุดฝึกปฏิบัติการสำเร็จรูป"</strong><br/>
              1. ค้นหาชื่อหัตถการ (เช่น ทำแผลปลอดเชื้อ สวนปัสสาวะ)<br/>
              2. ตรวจรายการอุปกรณ์ครบชุดและจำนวนชุดพร้อมจัด<br/>
              3. กดปุ่ม <strong>"ขอยืม/เบิกชุดนี้"</strong> เพื่อส่งคำขอครบชุดในคลิกเดียว
            </div>
          </div>
          <div class="shot-frame" style="padding:1.8mm;">
            <img src="${focusUri('focus_08_kits.png')}" style="max-height:56mm;" alt="ชุดฝึกสำเร็จรูป" />
          </div>
        </div>
      </div>
    </div>
    <div class="footer-bar"><span>KUNurse+Lab Quick Start v${VERSION} • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span>หน้า 4 / 5</span></div>
  </section>

  <!-- PAGE 5: RETURN CHECKLIST + QR DEFECT REPORT + TOP 5 QUICK FAQ -->
  <section class="sheet">
    <div class="top-pill">
      <h2>เช็กลิสต์ส่งคืนอุปกรณ์ • แจ้งชำรุดผ่าน QR Code • 5 คำถามยอดฮิต</h2>
      <span class="pg-tag">หน้า 5 / 5</span>
    </div>
    <div class="content-area">
      <div class="grid-2">
        <div class="card amber">
          <div class="card-title" style="color:#92400e;margin-bottom:1.8mm;">เช็กลิสต์ก่อนส่งคืนครุภัณฑ์ (ภายในวัน-เวลาที่กำหนด)</div>
          <div class="card-body">
            1. ทำความสะอาดและตรวจชิ้นส่วนประกอบให้ครบถ้วน<br/>
            2. จัดเก็บลงกล่องบรรจุให้อยู่ในตำแหน่งเดิม<br/>
            3. ส่งคืนหน้าเคาน์เตอร์และรอสถานะเปลี่ยนเป็น <strong>คืนแล้ว</strong><br/>
            4. วัสดุสิ้นเปลืองที่ยังไม่เปิดซองสามารถนำส่งคืนสต็อกได้
          </div>
        </div>
        <div class="card rose">
          <div class="card-title" style="color:#be123c;margin-bottom:1.8mm;">พบอุปกรณ์ชำรุดระหว่างฝึกซ้อม?</div>
          <div class="card-body">
            1. กดปุ่มกล้องสแกน <strong>QR Code กลางจอมือถือ</strong> ส่องที่ตัวเครื่อง<br/>
            2. กดปุ่มแจ้งซ่อม (ระบบดึงรหัสเครื่องให้อัตโนมัติ)<br/>
            3. แตะเลือกอาการเสียด่วน พร้อมแนบรูปถ่ายแล้วกดส่ง<br/>
            <em>ห้ามเก็บอุปกรณ์ชำรุดลงกล่องโดยไม่แจ้งเจ้าหน้าที่</em>
          </div>
        </div>
      </div>

      <div class="card" style="flex:1;display:flex;flex-direction:column;justify-content:flex-start;gap:3.4mm;">
        <div class="card-title" style="color:#0f766e;font-size:13.5pt;">5 คำถามยอดฮิตของนิสิต (Quick FAQ)</div>
        <div class="qfaq-box"><div class="qfaq-q">1. เข้าสู่ระบบด้วย Google (@ku.th) ไม่ได้ ต้องทำอย่างไร?</div><div class="qfaq-a">ตรวจว่าเลือกอีเมล @ku.th ของมหาวิทยาลัย (ไม่ใช่ @gmail.com ส่วนตัว) หรือเข้าด้วยรหัสนิสิต 10 หลักและรหัสผ่าน</div></div>
        <div class="qfaq-box"><div class="qfaq-q">2. ทำไมเลือกรายวิชาในหน้ายืม-เบิกไม่เจอวิชาที่กำลังเรียน?</div><div class="qfaq-a">ระบบแสดงเฉพาะรายวิชาที่นิสิตมีรายชื่อลงทะเบียนในภาคเรียนปัจจุบัน หากไม่พบให้แจ้งอาจารย์หรือเจ้าหน้าที่เพิ่มชื่อ</div></div>
        <div class="qfaq-box"><div class="qfaq-q">3. ส่งคำขอไปแล้วอยากแก้จำนวน หรือเพิ่มเบิกวัสดุพ่วงได้ไหม?</div><div class="qfaq-a">ได้ หากคำขอยังเป็นสถานะ "รออนุมัติ" ให้กดปุ่ม "แก้ไข" เพื่อปรับแก้หรือเพิ่มพ่วงรายการได้โดยไม่ต้องยกเลิกใบเดิม</div></div>
        <div class="qfaq-box"><div class="qfaq-q">4. เปิดกล้องสแกน QR Code บนมือถือแล้วภาพไม่ขึ้น?</div><div class="qfaq-a">กดอนุญาตสิทธิ์กล้องให้ Safari / Chrome และเปิดเว็บผ่านเบราว์เซอร์หลักโดยตรง (หลีกเลี่ยงหน้าต่างแชท LINE)</div></div>
        <div class="qfaq-box"><div class="qfaq-q">5. ลืมสแกน QR Check-in หรือ Check-out หน้าห้องฝึก?</div><div class="qfaq-a">ให้รีบแจ้งเจ้าหน้าที่ประจำห้องปฏิบัติการในวันนั้นเพื่อตรวจสอบและบันทึกชั่วโมงฝึกปฏิบัติสะสมให้ถูกต้อง</div></div>
      </div>
    </div>
    <div class="footer-bar"><span>KUNurse+Lab Quick Start v${VERSION} • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</span><span>หน้า 5 / 5</span></div>
  </section>

</body>
</html>`;

  return applyThaiTypography(rawHtml);
}

function renderPdf(htmlPath, pdfPath) {
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(
    BROWSER_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--print-to-pdf-no-header',
      `--print-to-pdf=${pdfPath}`,
      fileUrl,
    ],
    { stdio: 'pipe', timeout: 90000 }
  );
  const kb = (fs.statSync(pdfPath).size / 1024).toFixed(0);
  console.log(`✅ Generated PDF: ${path.basename(pdfPath)} (${kb} KB)`);
}

console.log('📝 Building Reader-Friendly Task-First Student Manuals (v2.14.0)...');

const mdPath = path.join(MANUAL_DIR, 'STUDENT_USER_MANUAL.md');
fs.writeFileSync(mdPath, buildMarkdown(), 'utf8');
console.log(`✅ Wrote ${path.basename(mdPath)}`);

const completeHtmlPath = path.join(MANUAL_DIR, 'STUDENT_USER_MANUAL.html');
fs.writeFileSync(completeHtmlPath, buildCompleteHtml(), 'utf8');
console.log(`✅ Wrote ${path.basename(completeHtmlPath)}`);

const completePdfThai = path.join(MANUAL_DIR, 'คู่มือการใช้งานระบบสำหรับนิสิตพยาบาล_ฉบับสมบูรณ์_v2.14.pdf');
const completePdfAscii = path.join(MANUAL_DIR, 'student_user_manual.pdf');
const completePdfPublic = path.join(PUBLIC_MANUALS_DIR, 'student-manual-complete-v2.14.pdf');
const completePdfPublicLegacy = path.join(PUBLIC_MANUALS_DIR, 'student_user_manual.pdf');

renderPdf(completeHtmlPath, completePdfThai);
fs.copyFileSync(completePdfThai, completePdfAscii);
fs.copyFileSync(completePdfThai, completePdfPublic);
fs.copyFileSync(completePdfThai, completePdfPublicLegacy);

const quickHtmlPath = path.join(MANUAL_DIR, 'STUDENT_QUICK_START.html');
fs.writeFileSync(quickHtmlPath, buildQuickStartHtml(), 'utf8');
console.log(`✅ Wrote ${path.basename(quickHtmlPath)}`);

const quickPdfThai = path.join(MANUAL_DIR, 'คู่มือฉบับย่อสำหรับนิสิต_QuickStart_v2.14.pdf');
const quickPdfPublic = path.join(PUBLIC_MANUALS_DIR, 'student-manual-quickstart-v2.14.pdf');

renderPdf(quickHtmlPath, quickPdfThai);
fs.copyFileSync(quickPdfThai, quickPdfPublic);

console.log('\n🎉 All reader-friendly Markdown, HTML, 14-page Complete PDF, and 5-page Quick Start PDF built!');
