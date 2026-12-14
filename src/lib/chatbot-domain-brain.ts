/**
 * สมองความรู้เฉพาะทางห้องปฏิบัติการพยาบาล (Thai Lab Domain Brain)
 * - ปฏิทิน พ.ศ./ค.ศ. 3 เดือน (อดีต/ปัจจุบัน/อนาคต) แยกวันจันทร์-ศุกร์แม่นยำ 100%
 * - ตัวแปลงชื่อเล่นห้องแล็บทั้ง 12 ห้อง + กลุ่มห้องประจำ (เช่น ชุดเปิดแอร์รักษาอุปกรณ์ 4 ห้อง)
 * - ตัวขยายวันที่ภาษาไทย/ช่วงวัน/วันประจำสัปดาห์ (เช่น every_wednesday, 2569-12-02)
 * - Auto Smart Routing เลือกโหมด Fast / Deep อัตโนมัติตามความซับซ้อนของคำสั่ง
 */

import { prisma } from './prisma';
import { getBangkokParts } from './date-time-utils';

export const DEFAULT_AC_PRESERVATION_ROOM_CODES = [
  'LAB-01-2',
  'LAB-CS',
  'LAB-EQ',
  'LAB-SIM-MAN',
] as const;

const THAI_MONTH_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const THAI_MONTH_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

const THAI_WEEKDAY_FULL = [
  'อาทิตย์',
  'จันทร์',
  'อังคาร',
  'พุธ',
  'พฤหัสบดี',
  'ศุกร์',
  'เสาร์',
];

function formatYmd(year: number, monthZeroIdx: number, day: number): string {
  return `${year}-${String(monthZeroIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function addDaysUtc(year: number, monthZeroIdx: number, day: number, delta: number): Date {
  return new Date(Date.UTC(year, monthZeroIdx, day + delta, 0, 0, 0, 0));
}

function dateToYmd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * สร้างปฏิทินอ้างอิง 3 เดือน (เดือนก่อน/เดือนนี้/เดือนหน้า) พร้อมวันในสัปดาห์และ พ.ศ.
 * ป้องกันไม่ให้ AI คำนวณ "ทุกวันพุธ", "เมื่อวาน", "ศุกร์หน้า", หรือ พ.ศ. 69/2569 ผิดพลาด
 */
export function buildThaiCalendarCheatSheet(now: Date = new Date()): string {
  const bkk = getBangkokParts(now);
  const todayStr = formatYmd(bkk.year, bkk.month, bkk.day);
  const todayBE = bkk.year + 543;
  const yesterdayStr = dateToYmd(addDaysUtc(bkk.year, bkk.month, bkk.day, -1));
  const tomorrowStr = dateToYmd(addDaysUtc(bkk.year, bkk.month, bkk.day, 1));

  // คำนวณสัปดาห์นี้ (จันทร์-ศุกร์) และสัปดาห์หน้า (จันทร์-ศุกร์)
  const diffToMonday = bkk.dayOfWeek === 0 ? -6 : 1 - bkk.dayOfWeek;
  const thisWeekDays: string[] = [];
  const nextWeekDays: string[] = [];
  for (let i = 0; i < 5; i++) {
    const dThis = addDaysUtc(bkk.year, bkk.month, bkk.day, diffToMonday + i);
    const dNext = addDaysUtc(bkk.year, bkk.month, bkk.day, diffToMonday + 7 + i);
    thisWeekDays.push(`${THAI_WEEKDAY_FULL[i + 1]}=${dateToYmd(dThis)}`);
    nextWeekDays.push(`${THAI_WEEKDAY_FULL[i + 1]}=${dateToYmd(dNext)}`);
  }

  // สร้างตารางวันจันทร์-ศุกร์ของเดือนก่อน เดือนนี้ และเดือนหน้า
  const monthBlocks: string[] = [];
  for (const offset of [-1, 0, 1]) {
    const mDate = new Date(Date.UTC(bkk.year, bkk.month + offset, 1));
    const y = mDate.getUTCFullYear();
    const m = mDate.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const byDow: Record<number, number[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };

    for (let day = 1; day <= daysInMonth; day++) {
      const dow = new Date(Date.UTC(y, m, day)).getUTCDay();
      if (dow >= 1 && dow <= 5) {
        byDow[dow].push(day);
      }
    }

    const label = `${THAI_MONTH_FULL[m]} ${y + 543} (${y}-${String(m + 1).padStart(2, '0')})`;
    const summary = [1, 2, 3, 4, 5]
      .map((dow) => `${THAI_WEEKDAY_FULL[dow]}:[${byDow[dow].join(',')}]`)
      .join(' | ');
    monthBlocks.push(`  • ${label}: ${summary}`);
  }

  return `ปฏิทินอ้างอิงจริง (เวลาประเทศไทย Asia/Bangkok — ใช้ยึดเป็นความจริง 100% ห้ามคำนวณวันในสัปดาห์เอง):
- วันนี้: วัน${THAI_WEEKDAY_FULL[bkk.dayOfWeek]}ที่ ${bkk.day} ${THAI_MONTH_FULL[bkk.month]} ${todayBE} (${todayStr}) | เมื่อวาน=${yesterdayStr} | พรุ่งนี้=${tomorrowStr}
- กฎแปลงปี พ.ศ. -> ค.ศ.: ปี พ.ศ. 2569 (หรือ "69") = ค.ศ. 2026 | ปี พ.ศ. 2570 (หรือ "70") = ค.ศ. 2027 (ลบ 543)
- สัปดาห์นี้ (จ.-ศ.): ${thisWeekDays.join(', ')}
- สัปดาห์หน้า (จ.-ศ.): ${nextWeekDays.join(', ')}
- วันที่ตามวันในสัปดาห์ (3 เดือน):
${monthBlocks.join('\n')}`;
}

/**
 * แปลง Token ชื่อเล่นห้องแล็บ (ภาษาไทย/อังกฤษ/รหัสย่อ/กลุ่มห้อง) เป็นรหัสห้องมาตรฐาน (PracticeRoom.code)
 */
export function expandRoomAliasTokens(rawToken: string): string[] {
  const cleaned = (rawToken || '').trim();
  if (!cleaned) return [];
  const lower = cleaned.toLowerCase();
  const compact = lower.replace(/[\s_]+/g, '');

  // กลุ่มห้อง (Group Macros)
  if (
    compact === 'preservation_default' ||
    compact.includes('ชุดรักษาอุปกรณ์') ||
    compact.includes('ห้องรักษาอุปกรณ์') ||
    compact.includes('ห้องประจำรักษาอุปกรณ์') ||
    compact === '4ห้องประจำ'
  ) {
    return [...DEFAULT_AC_PRESERVATION_ROOM_CODES];
  }

  if (
    compact === 'all_labs' ||
    compact === 'all' ||
    compact === 'ทุกห้อง' ||
    compact === 'ห้องทั้งหมด' ||
    compact === 'ทั้งหมด' ||
    compact === 'ทุกห้องแล็บ'
  ) {
    return ['__ALL_ACTIVE_ROOMS__'];
  }

  if (
    compact === 'basic_labs' ||
    compact === '1/3-3/3' ||
    compact === 'lab1/3-3/3' ||
    compact.includes('ห้องพื้นฐานทั้งหมด') ||
    compact.includes('พื้นฐานทั้งหมด') ||
    compact.includes('ห้อง1/3ถึง3/3')
  ) {
    return ['LAB-01-1', 'LAB-01-2', 'LAB-01-3'];
  }

  if (
    compact === 'sim_rooms' ||
    compact === 'ห้องหุ่น' ||
    compact === 'ห้องซิม' ||
    compact === 'ห้องหุ่นจำลอง' ||
    compact === 'sim'
  ) {
    return ['LAB-SIM-MAN', 'LAB-SIM-MOM'];
  }

  if (
    compact === 'storage_rooms' ||
    compact === 'ห้องเก็บของทั้งหมด' ||
    compact === 'ห้องเก็บของ' ||
    compact === 'ห้องคลัง' ||
    compact === 'คลังทั้งหมด'
  ) {
    return ['LAB-CS', 'LAB-EQ'];
  }

  // ชื่อเล่นรายห้องทั้ง 12 ห้อง
  const upper = cleaned.toUpperCase();
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*0?1[-\/]1$/i.test(cleaned) ||
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*1\/3$/i.test(cleaned) ||
    compact.includes('พื้นฐาน1/3') ||
    compact === 'พื้นฐาน1'
  ) {
    return ['LAB-01-1'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*0?1[-\/]2$/i.test(cleaned) ||
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*2\/3$/i.test(cleaned) ||
    compact.includes('พื้นฐาน2/3') ||
    compact === 'พื้นฐาน2'
  ) {
    return ['LAB-01-2'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*0?1[-\/]3$/i.test(cleaned) ||
    /^(?:ห้อง|แล็บ|แลป|LAB)?[\s-]*3\/3$/i.test(cleaned) ||
    compact.includes('พื้นฐาน3/3') ||
    compact === 'พื้นฐาน3'
  ) {
    return ['LAB-01-3'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?3$/i.test(cleaned) ||
    compact === '3' ||
    compact.includes('จิตเวช') ||
    compact.includes('สุขภาพจิต') ||
    compact.includes('อนามัยชุมชน') ||
    compact.includes('ชุมชน')
  ) {
    return ['LAB-03'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?4$/i.test(cleaned) ||
    compact === '4' ||
    compact.includes('มารดา') ||
    compact.includes('ผดุงครรภ์') ||
    compact.includes('ทารก')
  ) {
    return ['LAB-04'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?5$/i.test(cleaned) ||
    compact === '5' ||
    compact.includes('เด็ก') ||
    compact.includes('วัยรุ่น')
  ) {
    return ['LAB-05'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?6$/i.test(cleaned) ||
    compact === '6' ||
    compact.includes('ผู้สูงอายุ') ||
    compact.includes('พยาบาลผู้ใหญ่') ||
    compact === 'ห้องผู้ใหญ่'
  ) {
    return ['LAB-06'];
  }
  if (
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?7$/i.test(cleaned) ||
    compact === '7' ||
    compact.includes('สังเกตการณ์') ||
    compact.includes('debrief') ||
    compact.includes('ดีบรีฟ')
  ) {
    return ['LAB-07'];
  }
  if (
    upper === 'CS' ||
    upper === 'LABCS' ||
    upper === 'LAB-CS' ||
    compact.includes('ห้องcs') ||
    compact.includes('เก็บวัสดุ') ||
    compact.includes('วัสดุสิ้นเปลือง') ||
    compact.includes('สโตร์วัสดุ') ||
    compact.includes('คลังวัสดุ')
  ) {
    return ['LAB-CS'];
  }
  if (
    upper === 'EQ' ||
    upper === 'LABEQ' ||
    upper === 'LAB-EQ' ||
    compact.includes('ห้องeq') ||
    compact.includes('เก็บครุภัณฑ์') ||
    compact.includes('คลังครุภัณฑ์') ||
    compact.includes('เก็บเครื่องมือ')
  ) {
    return ['LAB-EQ'];
  }
  if (
    /^LAB[\s-]*SIM[\s-]*MAN$/i.test(cleaned) ||
    /^SIM[\s-]*MAN$/i.test(cleaned) ||
    compact.includes('ซิมแมน') ||
    compact.includes('หุ่นผู้ใหญ่') ||
    compact.includes('simman')
  ) {
    return ['LAB-SIM-MAN'];
  }
  if (
    /^LAB[\s-]*SIM[\s-]*MOM$/i.test(cleaned) ||
    /^SIM[\s-]*MOM$/i.test(cleaned) ||
    /^(?:ห้อง|แล็บ|แลป|LAB)[\s-]*0?8$/i.test(cleaned) ||
    compact === '8' ||
    compact.includes('ซิมมัม') ||
    compact.includes('ซิมมอม') ||
    compact.includes('หุ่นคลอด') ||
    compact.includes('simmom')
  ) {
    return ['LAB-SIM-MOM'];
  }

  return [cleaned];
}

/**
 * แปลงรายการชื่อห้อง/ชื่อเล่น/กลุ่มห้อง เป็นรายการ PracticeRoom จริงจากฐานข้อมูล
 */
export async function resolveRoomsBySmartAliases(rawRooms: string[]): Promise<{
  matched: Array<{ id: string; code: string; name: string }>;
  unmatched: string[];
  allRooms: Array<{ id: string; code: string; name: string }>;
}> {
  const allRooms = await prisma.practiceRoom.findMany({
    where: { isActive: true },
    select: { id: true, code: true, name: true },
    orderBy: { code: 'asc' },
  });

  const matched: Array<{ id: string; code: string; name: string }> = [];
  const unmatched: string[] = [];

  const addRoom = (r: { id: string; code: string; name: string }) => {
    if (!matched.some((m) => m.id === r.id)) matched.push(r);
  };

  // รองรับกรณีผู้ใช้หรือ AI ส่งมาเป็น string คั่นด้วยคอมมาหรือเว้นวรรค เช่น "LAB1/3, 2/3, CS"
  const splitTokens: string[] = [];
  for (const item of rawRooms) {
    const str = String(item || '').trim();
    if (!str) continue;
    if (str.includes(',')) {
      for (const part of str.split(',')) {
        if (part.trim()) splitTokens.push(part.trim());
      }
    } else {
      splitTokens.push(str);
    }
  }

  for (const token of splitTokens) {
    const expanded = expandRoomAliasTokens(token);
    if (expanded.includes('__ALL_ACTIVE_ROOMS__')) {
      for (const r of allRooms) addRoom(r);
      continue;
    }

    let tokenMatched = false;
    for (const candidate of expanded) {
      const found = allRooms.find(
        (r) =>
          r.code.toLowerCase() === candidate.toLowerCase() ||
          r.name.toLowerCase().includes(candidate.toLowerCase()) ||
          r.code.toLowerCase() === token.toLowerCase()
      );
      if (found) {
        addRoom(found);
        tokenMatched = true;
      }
    }

    if (!tokenMatched) {
      unmatched.push(token);
    }
  }

  return { matched, unmatched, allRooms };
}

/**
 * แปลงและขยายรายการวันที่แบบยืดหยุ่น (ISO, ปี พ.ศ., ช่วงวัน "..", today/yesterday/tomorrow, ทุกวันพุธ)
 */
export function expandSmartDateList(rawDates: string[], now: Date = new Date()): string[] {
  const bkk = getBangkokParts(now);
  const result = new Set<string>();

  const normalizeIso = (s: string): string | null => {
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return null;
    let y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (y >= 2400) y -= 543; // แปลง พ.ศ. -> ค.ศ. อัตโนมัติ
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  for (const raw of rawDates || []) {
    const token = String(raw || '').trim();
    if (!token) continue;
    const lower = token.toLowerCase();

    if (lower === 'today' || lower === 'วันนี้') {
      result.add(formatYmd(bkk.year, bkk.month, bkk.day));
      continue;
    }
    if (lower === 'yesterday' || lower === 'เมื่อวาน') {
      result.add(dateToYmd(addDaysUtc(bkk.year, bkk.month, bkk.day, -1)));
      continue;
    }
    if (lower === 'tomorrow' || lower === 'พรุ่งนี้') {
      result.add(dateToYmd(addDaysUtc(bkk.year, bkk.month, bkk.day, 1)));
      continue;
    }

    // ช่วงวันที่ เช่น "2026-12-01..2026-12-05" หรือ "2026-12-01 to 2026-12-05"
    const rangeMatch = token.match(/^(\d{4}-\d{1,2}-\d{1,2})\s*(?:\.\.|to|ถึง)\s*(\d{4}-\d{1,2}-\d{1,2})$/i);
    if (rangeMatch) {
      const sIso = normalizeIso(rangeMatch[1]);
      const eIso = normalizeIso(rangeMatch[2]);
      if (sIso && eIso && sIso <= eIso) {
        const [y1, m1, d1] = sIso.split('-').map(Number);
        const [y2, m2, d2] = eIso.split('-').map(Number);
        const start = new Date(Date.UTC(y1, m1 - 1, d1));
        const end = new Date(Date.UTC(y2, m2 - 1, d2));
        for (let cur = new Date(start), guard = 0; cur <= end && guard < 31; guard++) {
          result.add(dateToYmd(cur));
          cur = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), cur.getUTCDate() + 1));
        }
      }
      continue;
    }

    // วันประจำสัปดาห์ของเดือน เช่น "every_wednesday:2026-12" หรือ "ทุกวันพุธ"
    const dowMap: Record<string, number> = {
      monday: 1,
      จันทร์: 1,
      tuesday: 2,
      อังคาร: 2,
      wednesday: 3,
      พุธ: 3,
      thursday: 4,
      พฤหัส: 4,
      พฤหัสบดี: 4,
      friday: 5,
      ศุกร์: 5,
    };
    const recurringMatch = lower.match(/(?:every_|ทุกวัน)(monday|tuesday|wednesday|thursday|friday|จันทร์|อังคาร|พุธ|พฤหัสบดี|พฤหัส|ศุกร์)(?::(\d{4})-(\d{1,2}))?/i);
    if (recurringMatch) {
      const targetDow = dowMap[recurringMatch[1]];
      let y = recurringMatch[2] ? Number(recurringMatch[2]) : bkk.year;
      if (y >= 2400) y -= 543;
      const moZero = recurringMatch[3] ? Number(recurringMatch[3]) - 1 : bkk.month;
      const daysInMonth = new Date(Date.UTC(y, moZero + 1, 0)).getUTCDate();
      for (let d = 1; d <= daysInMonth; d++) {
        if (new Date(Date.UTC(y, moZero, d)).getUTCDay() === targetDow) {
          result.add(formatYmd(y, moZero, d));
        }
      }
      continue;
    }

    const iso = normalizeIso(token);
    if (iso) {
      result.add(iso);
    }
  }

  return Array.from(result).sort();
}

/**
 * สร้างพจนานุกรมห้องแล็บ ธรรมเนียมการเปิดแอร์ และคำศัพท์เฉพาะของคณะสำหรับฉีดเข้า System Prompt
 */
export function buildLabDomainGlossaryPrompt(): string {
  return `พจนานุกรมภาษาพูดและธรรมเนียมปฏิบัติจริงของห้องปฏิบัติการพยาบาล (ใช้ตีความคำสั่งภาษาไทยให้แม่นยำ 100%):
1. **รหัสและชื่อเล่นห้องปฏิบัติการทั้ง 12 ห้อง (อาคารวิทยบริการ ชั้น 3):**
   - \`LAB-01-1\` = พื้นฐาน 1/3 ("1/3", "LAB1/3", "พื้นฐาน 1")
   - \`LAB-01-2\` = พื้นฐาน 2/3 ("2/3", "LAB2/3", "พื้นฐาน 2")
   - \`LAB-01-3\` = พื้นฐาน 3/3 ("3/3", "LAB3/3", "พื้นฐาน 3")
   - \`LAB-03\` = สุขภาพจิต/จิตเวช/อนามัยชุมชน ("LAB-3", "จิตเวช", "ชุมชน")
   - \`LAB-04\` = มารดา ทารก และผดุงครรภ์ ("LAB-4", "มารดา", "ผดุงครรภ์")
   - \`LAB-05\` = เด็กและวัยรุ่น ("LAB-5", "เด็ก")
   - \`LAB-06\` = ผู้ใหญ่และผู้สูงอายุ ("LAB-6", "ผู้ใหญ่", "ผู้สูงอายุ")
   - \`LAB-07\` = ห้องสังเกตการณ์ และ debrief ("LAB-7", "debrief", "ดีบรีฟ")
   - \`LAB-CS\` = ห้องเก็บวัสดุสิ้นเปลือง ("CS", "เก็บวัสดุ", "สโตร์วัสดุ")
   - \`LAB-EQ\` = ห้องเก็บครุภัณฑ์ ("EQ", "เก็บครุภัณฑ์", "ห้องเก็บเครื่องมือ")
   - \`LAB-SIM-MAN\` = SIM MAN ("ซิมแมน", "หุ่นผู้ใหญ่")
   - \`LAB-SIM-MOM\` = SIM MOM ("ซิมมัม", "หุ่นคลอด", **"LAB-8"**)
   - *กลุ่มห้องด่วน:* "ห้องพื้นฐานทั้งหมด" = \`LAB-01-1, LAB-01-2, LAB-01-3\` | "ห้องหุ่น/ซิม" = \`LAB-SIM-MAN, LAB-SIM-MOM\` | "ห้องเก็บของ" = \`LAB-CS, LAB-EQ\` | "ทุกห้อง" = ทั้ง 12 ห้อง

2. **ธรรมเนียมการบันทึกเปิด-ปิดแอร์ (สำคัญมาก):**
   - **Preset เปิดเพื่อรักษาอุปกรณ์:** วัตถุประสงค์มาตรฐานคือ \`"เปิดเพื่อรักษาอุปกรณ์"\` (ห้ามย่อเป็น "รักษาอุปกรณ์") | เวลาเริ่มต้น \`10:00 - 14:00\` น. (4 ชม.) | อุณหภูมิ \`22°C\` | **ชุดห้องประจำ 4 ห้องคือ \`LAB-01-2, LAB-CS, LAB-EQ, LAB-SIM-MAN\`** (หากแอดมินสั่งเปิดรักษาอุปกรณ์โดยไม่ได้ระบุห้อง ให้เสนอชุดประจำ 4 ห้องนี้ลงในการ์ดยืนยันทันที)
   - **การเรียนการสอน / กิจกรรมทั่วไป:** อุณหภูมิเริ่มต้น \`24°C\`
   - **ช่อง \`note\` (หมายเหตุ):** ปล่อยว่างไว้เสมอ ยกเว้นผู้ใช้ระบุกิจกรรมพิเศษชัดเจน (เช่น "Open house", "รับรองการตรวจเยี่ยมจากสถาบันพี่เลี้ยง", "สอบ OSCE") — ห้ามเขียนสรุปวันที่/เวลาซ้ำลงใน \`note\`
   - **คำสั่งหลายเงื่อนไขในประโยคเดียว:** ใช้พารามิเตอร์ \`entries: [...]\` ใน \`propose_batch_ac_logs\` แยกแต่ละกลุ่มห้อง/วัน/เวลา/วัตถุประสงค์ได้ครบในการเรียกครั้งเดียว
   - **แก้ไข/ลบ/ซิงก์จากตารางห้อง:** ใช้ \`propose_delete_ac_logs\` เพื่อลบรายการเดิม และใช้ \`propose_sync_ac_from_bookings\` เมื่อแอดมินสั่งดึงตารางจองห้องมาบันทึกแอร์

3. **ธรรมเนียมการยืม-เบิก จองห้อง รอบฝึก และรายวิชา:**
   - รหัสวิชาย่อ 3 หลัก เช่น "222" หมายถึงรหัสวิชาที่ลงท้ายหรือมี "222" (ค้นจาก \`Course.code\`) — นิสิตต้องลงทะเบียนในวิชานั้น (\`CourseEnrollment\`) ก่อนจึงจะยืม-เบิกหรือจองรอบฝึกในวิชานั้นได้
   - เมื่อผู้ใช้ (นิสิต/อาจารย์/แอดมิน) สั่งทำรายการที่ตนมีสิทธิ์ (เช่น จองห้อง จองรอบฝึก ยืม-เบิก แจ้งซ่อม ยกเลิกคำขอ PENDING ของตัวเอง หรืออนุมัติคำขอ) หากข้อมูลสำคัญครบ ให้เรียก \`propose_*\` ทันทีเพื่อแสดงการ์ดยืนยัน — หากขาดข้อมูลสำคัญจริงๆ (เช่น ไม่ระบุวันที่หรือชื่ออุปกรณ์) ให้ถามสั้นๆ 1 ข้ออย่างเป็นธรรมชาติ ห้ามเดามั่ว`;
}

/**
 * ตัวตัดสินใจอัตโนมัติ (Auto Smart Routing) ระหว่างโมเดลเร็ว (fast) กับโมเดลคิดลึก (deep)
 */
export function resolveEffectiveModelMode(
  requestedMode: 'auto' | 'fast' | 'deep' | undefined,
  userMessage: string,
  options?: {
    hasPendingAction?: boolean;
    role?: string;
    historyLength?: number;
  }
): 'fast' | 'deep' {
  if (requestedMode === 'fast') return 'fast';
  if (requestedMode === 'deep') return 'deep';

  // โหมด 'auto' (ค่าเริ่มต้นอัจฉริยะ)
  const text = (userMessage || '').trim();
  const lower = text.toLowerCase();

  // กำลังแก้ไขคำสั่งที่รอยืนยันอยู่ -> ใช้ deep เพื่อรักษาแผนเดิมไม่ให้หลุด
  if (options?.hasPendingAction) return 'deep';

  // คำสั่งลงมือทำจริง / หลายเงื่อนไข / บันทึกแอร์ / จอง / ยืม / เบิก / อนุมัติ / ลบ / ซิงก์
  const actionOrMultiConditionRegex =
    /(บันทึกแอร์|เปิดแอร์|ปิดแอร์|ลบ.*แอร์|แก้.*แอร์|รักษาอุปกรณ์|ตามตารางจอง|ทุกวัน(?:จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์)|อนุมัติ|ปฏิเสธ|ทวงคืน|จองห้อง|จองรอบฝึก|ขอยืม|ขอเบิก|แจ้งซ่อม|แจ้งชำรุด|ยกเลิกคำขอ|ส่งประกาศ|ปรับสต็อก|เพิ่มนิสิต|นำ.*ออก|วันหยุดพิเศษ)/i;
  if (actionOrMultiConditionRegex.test(text)) {
    return 'deep';
  }

  // คำถามวิเคราะห์เชิงลึก / เปรียบเทียบ / จัดอันดับ / แนวโน้ม / ข้ามตาราง
  const analyticalRegex =
    /(เปรียบเทียบ|เทียบกับ|อันดับ|top\s*\d|มากที่สุด|น้อยที่สุด|บ่อยที่สุด|แนวโน้ม|วิเคราะห์|แยกตาม|สัดส่วน|เปอร์เซ็นต์|สรุปภาพรวม|ย้อนหลัง|วางแผน|จัดซื้อ|tor|ผู้ขาย|ความพึงพอใจ)/i;
  if (analyticalRegex.test(lower)) {
    return 'deep';
  }

  // ประโยคยาวหรือมีหลายวันที่/หลายห้อง/หลายช่วงเวลา
  if (text.length >= 75) return 'deep';
  if ((text.match(/\d{1,2}[:.]\d{2}/g) || []).length >= 2) return 'deep';

  // คำถามสั้นๆ ทั่วไป (เช็กสต็อก, ห้องว่างวันนี้, สถานะคำขอ, คู่มือ) -> โหมดเร็วตอบไวทันใจ
  return 'fast';
}

export function formatThaiShortDate(dateStr: string): string {
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return dateStr;
  const yBE = Number(m[1]) + 543;
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  return `${d} ${THAI_MONTH_SHORT[mo] || m[2]} ${String(yBE).slice(-2)}`;
}
