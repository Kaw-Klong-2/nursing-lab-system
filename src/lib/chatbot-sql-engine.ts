/**
 * โมดูลประมวลผลคำถามวิเคราะห์ฐานข้อมูลแบบ Read-Only ภายใต้ RBAC Sandbox 4 ระดับ
 * - รองรับเฉพาะคำสั่ง SELECT / WITH ... SELECT (ห้ามแก้ไขข้อมูลทุกชนิด)
 * - ครอบตารางจริงด้วย Trusted Security CTEs ตามสิทธิ์ของผู้ใช้งาน (STAFF / EXECUTIVE / TEACHER / STUDENT)
 * - บังคับ Read-Only Transaction + Statement Timeout (5 วินาที) + LIMIT สูงสุด 100 แถว
 */

import { prisma } from './prisma';

export type RbacAnalyticsTier = 'STAFF' | 'EXECUTIVE' | 'TEACHER' | 'STUDENT' | 'DENIED';

export interface SqlActor {
  id: string;
  name: string;
  role: string;
  isExecutive?: boolean;
}

export interface SafeSqlExecutionResult {
  ok: boolean;
  rbacTier: RbacAnalyticsTier;
  intentSummary: string;
  executedSql: string;
  rowCount: number;
  truncated: boolean;
  durationMs: number;
  rows?: Array<Record<string, unknown>>;
  error?: string;
  hint?: string;
  denied?: boolean;
}

const MAX_SQL_LENGTH = 4000;
const MAX_RESULT_ROWS = 100;

/**
 * รายชื่อตารางจริงทั้งหมดในฐานข้อมูล (ป้องกัน User CTE ตั้งชื่อชนเพื่อ Bypass Security CTE)
 */
const ALL_PRISMA_TABLES = new Set([
  'User',
  'Course',
  'CourseSubGroup',
  'CourseEnrollment',
  'Category',
  'Item',
  'EquipmentAsset',
  'MaintenanceLog',
  'StockLot',
  'StockTransaction',
  'BorrowRequest',
  'BorrowItem',
  'RequisitionRequest',
  'RequisitionItem',
  'PracticeKit',
  'PracticeKitItem',
  'RepackRecord',
  'RepackPackItem',
  'StockLotBox',
  'PracticeRoom',
  'StorageLocation',
  'PracticeSlot',
  'PracticeBooking',
  'PracticeConfig',
  'RoomBooking',
  'Notification',
  'PushSubscription',
  'BroadcastMessage',
  'NotificationTemplate',
  'AcOperationLog',
  'CustomHoliday',
  'InspectionLog',
  'EquipmentIssueReport',
  'InspectionPlan',
  'InspectionPlanItem',
  'AcademicTerm',
  'ActivityLog',
  'SystemFeedback',
  'SystemFeedbackConfig',
  'AiCopilotConfig',
  'ProcurementVendor',
  'ProcurementMaterialTor',
  'ProcurementSignerProfile',
  'ProcurementRound',
  'ProcurementRoundItem',
]);

const ALL_PRISMA_TABLES_LOWER = new Map<string, string>(
  Array.from(ALL_PRISMA_TABLES).map((t) => [t.toLowerCase(), t])
);

const FORBIDDEN_KEYWORDS = new Set([
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'TRUNCATE',
  'CREATE',
  'GRANT',
  'REVOKE',
  'COPY',
  'EXECUTE',
  'EXEC',
  'CALL',
  'DO',
  'SET',
  'RESET',
  'SHOW',
  'LOCK',
  'VACUUM',
  'ANALYZE',
  'CLUSTER',
  'REINDEX',
  'COMMENT',
  'PREPARE',
  'DEALLOCATE',
  'LISTEN',
  'NOTIFY',
  'LOAD',
  'IMPORT',
  'INTO',
  'MERGE',
  'REPLACE',
  'RECURSIVE',
  'PG_SLEEP',
  'PG_READ_FILE',
  'PG_READ_BINARY_FILE',
  'PG_LS_DIR',
  'PG_STAT_FILE',
  'DBLINK',
  'DBLINK_EXEC',
  'LO_IMPORT',
  'LO_EXPORT',
  'SET_CONFIG',
  'CURRENT_SETTING',
  'PG_TERMINATE_BACKEND',
  'PG_CANCEL_BACKEND',
  'TXID_CURRENT',
]);

const FORBIDDEN_SENSITIVE_IDENTIFIERS = new Set([
  'password',
  'resettoken',
  'resettokenexpiry',
  'pendingemail',
  'emailotp',
  'emailotpexpiry',
  'p256dh',
  'auth',
  'forceloggedoutat',
  'pushsubscription',
  'aicopilotconfig',
  'qrcodetoken',
]);

const FORBIDDEN_SCHEMAS = new Set([
  'public',
  'pg_catalog',
  'information_schema',
  'pg_toast',
]);

const ALLOWED_SET_RETURNING_FUNCTIONS = new Set([
  'unnest',
  'generate_series',
  'json_array_elements',
  'jsonb_array_elements',
  'json_array_elements_text',
  'jsonb_array_elements_text',
  'jsonb_each',
  'jsonb_each_text',
]);

const SQL_CLAUSE_STOPWORDS = new Set([
  'WHERE',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'CROSS',
  'NATURAL',
  'ON',
  'USING',
  'GROUP',
  'HAVING',
  'ORDER',
  'LIMIT',
  'OFFSET',
  'UNION',
  'INTERSECT',
  'EXCEPT',
  'WINDOW',
  'FETCH',
  'FOR',
  'AS',
]);

/**
 * จำแนกระดับสิทธิ์ RBAC Sandbox ทั้ง 4 ระดับจากบทบาทผู้ใช้
 */
export function resolveRbacTier(actor: { role: string; isExecutive?: boolean }): RbacAnalyticsTier {
  const role = (actor?.role || 'USER').toUpperCase();
  if (role === 'ADMIN' || role === 'OFFICER') return 'STAFF';
  if (role === 'EXECUTIVE') return 'EXECUTIVE';
  if (role === 'TEACHER' || role === 'APPROVER') return 'TEACHER';
  if (role === 'USER') return 'STUDENT';
  return 'DENIED';
}

interface SqlToken {
  type: 'word' | 'quoted' | 'string' | 'number' | 'symbol';
  value: string;
  raw: string;
  start: number;
  end: number;
}

/**
 * แยก Token ของคำสั่ง SQL พร้อมตรวจสอบอักขระอันตราย (Comment, Dollar-Quoting, Null-byte)
 */
function tokenizeSql(sql: string): { ok: true; tokens: SqlToken[] } | { ok: false; error: string } {
  const tokens: SqlToken[] = [];
  const len = sql.length;
  let i = 0;

  while (i < len) {
    const ch = sql[i];

    if (ch === '\0') {
      return { ok: false, error: 'พบอักขระไม่อนุญาตในคำสั่ง SQL' };
    }

    // ช่องว่าง
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // ไม่อนุญาต SQL Comments (-- หรือ /* */)
    if (ch === '-' && sql[i + 1] === '-') {
      return { ok: false, error: 'ไม่อนุญาตให้ใช้ SQL comment (--) เพื่อความปลอดภัย' };
    }
    if (ch === '/' && sql[i + 1] === '*') {
      return { ok: false, error: 'ไม่อนุญาตให้ใช้ SQL block comment (/* */) เพื่อความปลอดภัย' };
    }

    // ไม่อนุญาต Dollar-quoting ($$ หรือ $tag$)
    if (ch === '$') {
      return { ok: false, error: 'ไม่อนุญาตให้ใช้สัญลักษณ์ $ หรือ parameter ในคำสั่ง SQL' };
    }

    // Single-quoted string literal '...'
    if (ch === "'") {
      const start = i;
      i++;
      let closed = false;
      let val = '';
      while (i < len) {
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") {
            val += "'";
            i += 2;
            continue;
          }
          closed = true;
          i++;
          break;
        }
        val += sql[i];
        i++;
      }
      if (!closed) {
        return { ok: false, error: "พบข้อความ '...' ที่ยังไม่ได้ปิดเครื่องหมายคำพูดเดี่ยว" };
      }
      tokens.push({ type: 'string', value: val, raw: sql.slice(start, i), start, end: i });
      continue;
    }

    // Double-quoted identifier "..."
    if (ch === '"') {
      const start = i;
      i++;
      let closed = false;
      let val = '';
      while (i < len) {
        if (sql[i] === '"') {
          if (sql[i + 1] === '"') {
            val += '"';
            i += 2;
            continue;
          }
          closed = true;
          i++;
          break;
        }
        val += sql[i];
        i++;
      }
      if (!closed) {
        return { ok: false, error: 'พบชื่อคอลัมน์/ตาราง "..." ที่ยังไม่ได้ปิดเครื่องหมายคำพูดคู่' };
      }
      tokens.push({ type: 'quoted', value: val, raw: sql.slice(start, i), start, end: i });
      continue;
    }

    // Backticks ไม่อนุญาตใน PostgreSQL
    if (ch === '`') {
      return { ok: false, error: 'PostgreSQL ต้องใช้เครื่องหมายคำพูดคู่ "..." แทน backtick (`)' };
    }

    // ตัวเลข
    if (/[0-9]/.test(ch)) {
      const start = i;
      while (i < len && /[0-9.]/.test(sql[i])) i++;
      const raw = sql.slice(start, i);
      tokens.push({ type: 'number', value: raw, raw, start, end: i });
      continue;
    }

    // คำสั่งหรือชื่อ unquoted
    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      while (i < len && /[A-Za-z0-9_$]/.test(sql[i])) i++;
      if (sql[i] === '$') {
        return { ok: false, error: 'ไม่อนุญาตให้ใช้สัญลักษณ์ $ ในชื่อตัวแปร' };
      }
      const raw = sql.slice(start, i);
      tokens.push({ type: 'word', value: raw, raw, start, end: i });
      continue;
    }

    // สัญลักษณ์ทั่วไป
    const start = i;
    i++;
    tokens.push({ type: 'symbol', value: ch, raw: ch, start, end: i });
  }

  return { ok: true, tokens };
}

interface ParsedSqlInfo {
  hasUserCtes: boolean;
  userCteText: string;
  mainSelectText: string;
  userCteNamesLower: Set<string>;
  referencedTables: string[]; // Canonical Prisma table names
}

/**
 * ตรวจสอบโครงสร้างความปลอดภัยของ SQL และแยกตารางที่ถูกอ้างอิงทั้งหมด
 */
function inspectAndParseSql(rawInput: string): { ok: true; info: ParsedSqlInfo; cleanSql: string } | { ok: false; error: string; hint?: string } {
  const trimmed = (rawInput || '').trim().replace(/;+\s*$/, '');
  if (!trimmed) {
    return { ok: false, error: 'คำสั่ง SQL ว่างเปล่า' };
  }
  if (trimmed.length > MAX_SQL_LENGTH) {
    return { ok: false, error: `คำสั่ง SQL ยาวเกินกำหนด (${MAX_SQL_LENGTH} ตัวอักษร)` };
  }

  const tokRes = tokenizeSql(trimmed);
  if (!tokRes.ok) {
    return tokRes;
  }
  const tokens = tokRes.tokens;
  if (tokens.length === 0) {
    return { ok: false, error: 'คำสั่ง SQL ว่างเปล่า' };
  }

  // ต้องเริ่มต้นด้วย SELECT หรือ WITH เท่านั้น
  const firstUpper = tokens[0].type === 'word' ? tokens[0].value.toUpperCase() : '';
  if (firstUpper !== 'SELECT' && firstUpper !== 'WITH') {
    return {
      ok: false,
      error: 'อนุญาตเฉพาะคำสั่ง SELECT หรือ WITH ... SELECT แบบอ่านอย่างเดียวเท่านั้น',
      hint: 'ขึ้นต้นคำสั่งด้วย SELECT หรือ WITH เสมอ',
    };
  }

  // ตรวจสอบ Token อันตรายทั้งคำสั่ง
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'symbol' && t.value === ';') {
      return { ok: false, error: 'ไม่อนุญาตให้มีเครื่องหมาย ; คั่นหลายคำสั่งใน SQL' };
    }

    if (t.type === 'word') {
      const upper = t.value.toUpperCase();
      if (FORBIDDEN_KEYWORDS.has(upper)) {
        return { ok: false, error: `ตรวจพบคำสั่งที่ไม่อนุญาต (${upper}) ในโหมดอ่านอย่างเดียว` };
      }
      // ป้องกัน SELECT ... FOR UPDATE / FOR SHARE
      if (upper === 'FOR' && tokens[i + 1]?.type === 'word') {
        const nextUpper = tokens[i + 1].value.toUpperCase();
        if (['UPDATE', 'SHARE', 'NO', 'KEY'].includes(nextUpper)) {
          return { ok: false, error: `ไม่อนุญาตให้ใช้คำสั่งล็อกข้อมูล FOR ${nextUpper}` };
        }
      }
      // บล็อก schema qualifier เช่น public."User", pg_catalog.pg_tables, pg_temp_1.foo
      if (tokens[i + 1]?.type === 'symbol' && tokens[i + 1].value === '.') {
        const lower = t.value.toLowerCase();
        if (FORBIDDEN_SCHEMAS.has(lower) || lower.startsWith('pg_temp')) {
          return {
            ok: false,
            error: `ไม่อนุญาตให้อ้างอิง Schema "${t.value}." โดยตรง กรุณาอ้างชื่อตารางตรงๆ เช่น "${ALL_PRISMA_TABLES_LOWER.get('user') || 'BorrowRequest'}"`,
            hint: 'ตัดคำว่า public. หรือ schema prefix ออกทั้งหมด',
          };
        }
      }
    }

    if (t.type === 'word' || t.type === 'quoted') {
      const lower = t.value.toLowerCase();
      if (FORBIDDEN_SENSITIVE_IDENTIFIERS.has(lower)) {
        return {
          ok: false,
          error: `ปฏิเสธการเข้าถึงฟิลด์หรือตารางที่มีข้อมูลลับ/ความปลอดภัย (${t.value})`,
        };
      }
      if (lower.startsWith('pg_') || lower.startsWith('information_schema')) {
        return {
          ok: false,
          error: `ไม่อนุญาตให้เข้าถึงเมตาเดตาของระบบฐานข้อมูล (${t.value})`,
        };
      }
    }

    if (t.type === 'quoted' && tokens[i + 1]?.type === 'symbol' && tokens[i + 1].value === '.') {
      const lower = t.value.toLowerCase();
      if (FORBIDDEN_SCHEMAS.has(lower) || lower.startsWith('pg_temp')) {
        return {
          ok: false,
          error: `ไม่อนุญาตให้อ้างอิง Schema "${t.value}." โดยตรง`,
          hint: 'ตัดคำว่า public. ออกทั้งหมด',
        };
      }
    }
  }

  // แยก WITH CTEs ของผู้ใช้ (ถ้ามี)
  const userCteNamesLower = new Set<string>();
  let hasUserCtes = false;
  let userCteText = '';
  let mainSelectText = trimmed;
  let scanStartIdx = 0;

  if (firstUpper === 'WITH') {
    hasUserCtes = true;
    let idx = 1;
    const cteStartChar = tokens[1]?.start;

    while (idx < tokens.length) {
      const nameTok = tokens[idx];
      if (!nameTok || (nameTok.type !== 'word' && nameTok.type !== 'quoted')) {
        return { ok: false, error: 'รูปแบบ WITH CTE ไม่ถูกต้อง (ไม่พบชื่อ CTE)' };
      }
      const cteNameLower = nameTok.value.toLowerCase();
      if (ALL_PRISMA_TABLES_LOWER.has(cteNameLower)) {
        return {
          ok: false,
          error: `ห้ามตั้งชื่อ CTE "${nameTok.value}" ซ้ำกับชื่อตารางจริงในฐานข้อมูล`,
          hint: `เปลี่ยนชื่อ CTE เป็นชื่ออื่น เช่น "${nameTok.value}_cte"`,
        };
      }
      userCteNamesLower.add(cteNameLower);
      idx++;

      // รองรับ column list ของ CTE เช่น WITH summary(col1, col2) AS (...)
      if (tokens[idx]?.type === 'symbol' && tokens[idx].value === '(') {
        let depth = 1;
        idx++;
        while (idx < tokens.length && depth > 0) {
          if (tokens[idx].type === 'symbol') {
            if (tokens[idx].value === '(') depth++;
            else if (tokens[idx].value === ')') depth--;
          }
          idx++;
        }
        if (depth !== 0) {
          return { ok: false, error: 'วงเล็บของ CTE column list ไม่สมดุล' };
        }
      }

      if (!(tokens[idx]?.type === 'word' && tokens[idx].value.toUpperCase() === 'AS')) {
        return { ok: false, error: 'รูปแบบ WITH CTE ต้องตามด้วย AS (...)' };
      }
      idx++;

      // รองรับ MATERIALIZED / NOT MATERIALIZED ของ PostgreSQL
      if (tokens[idx]?.type === 'word' && tokens[idx].value.toUpperCase() === 'NOT') idx++;
      if (tokens[idx]?.type === 'word' && tokens[idx].value.toUpperCase() === 'MATERIALIZED') idx++;

      if (!(tokens[idx]?.type === 'symbol' && tokens[idx].value === '(')) {
        return { ok: false, error: 'รูปแบบ WITH CTE ต้องมีวงเล็บเปิด ( หลัง AS' };
      }
      let depth = 1;
      idx++;
      while (idx < tokens.length && depth > 0) {
        if (tokens[idx].type === 'symbol') {
          if (tokens[idx].value === '(') depth++;
          else if (tokens[idx].value === ')') depth--;
        }
        idx++;
      }
      if (depth !== 0) {
        return { ok: false, error: 'วงเล็บใน WITH CTE ปิดไม่ครบ' };
      }

      if (tokens[idx]?.type === 'symbol' && tokens[idx].value === ',') {
        idx++;
        continue;
      }
      break;
    }

    if (idx >= tokens.length || cteStartChar === undefined) {
      return { ok: false, error: 'ไม่พบคำสั่ง SELECT หลักหลัง WITH CTE' };
    }
    const cteEndChar = tokens[idx - 1].end;
    userCteText = trimmed.slice(cteStartChar, cteEndChar);
    mainSelectText = trimmed.slice(tokens[idx].start);

    const mainWord = tokens[idx].type === 'word' ? tokens[idx].value.toUpperCase() : '';
    if (mainWord !== 'SELECT' && tokens[idx].value !== '(') {
      return { ok: false, error: 'คำสั่งหลักหลัง WITH ต้องเป็น SELECT เท่านั้น' };
    }
    scanStartIdx = 0; // สแกนทั้ง tokens เพื่อให้ครอบคลุมตารางใน CTE ด้วย
  }

  // แยกชื่อตารางทุกตัวที่ถูกอ้างหลัง FROM หรือ JOIN
  // หมายเหตุ: ข้าม FROM ภายในฟังก์ชัน EXTRACT(...), TRIM(...), SUBSTRING(...), OVERLAY(...)
  const referencedTableSet = new Set<string>();
  const funcStack: Array<{ name: string; depth: number }> = [];
  let parenDepth = 0;

  for (let i = scanStartIdx; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'symbol' && t.value === '(') {
      parenDepth++;
      const prev = tokens[i - 1];
      if (prev && (prev.type === 'word' || prev.type === 'quoted')) {
        const fnUpper = prev.value.toUpperCase();
        if (['EXTRACT', 'TRIM', 'SUBSTRING', 'OVERLAY', 'POSITION'].includes(fnUpper)) {
          funcStack.push({ name: fnUpper, depth: parenDepth });
        }
      }
      continue;
    }
    if (t.type === 'symbol' && t.value === ')') {
      if (funcStack.length > 0 && funcStack[funcStack.length - 1].depth === parenDepth) {
        funcStack.pop();
      }
      parenDepth--;
      continue;
    }

    if (t.type !== 'word') continue;
    const upper = t.value.toUpperCase();

    if (upper === 'FROM' || upper === 'JOIN') {
      // ถ้าอยู่ใน EXTRACT(... FROM ...) / TRIM(... FROM ...) / SUBSTRING(... FROM ...) ให้ข้าม
      if (upper === 'FROM' && funcStack.length > 0 && funcStack[funcStack.length - 1].depth === parenDepth) {
        continue;
      }

      let cur = i + 1;
      // รองรับ comma joins เช่น FROM "RoomBooking" rb, "PracticeRoom" pr
      while (cur < tokens.length) {
        if (tokens[cur]?.type === 'word' && tokens[cur].value.toUpperCase() === 'LATERAL') {
          cur++;
        }
        if (tokens[cur]?.type === 'word' && tokens[cur].value.toUpperCase() === 'ONLY') {
          cur++;
        }

        const targetTok = tokens[cur];
        if (!targetTok) break;

        if (targetTok.type === 'symbol' && targetTok.value === '(') {
          // Subquery ใน FROM (...) — ข้ามวงเล็บของ subquery แต่ยังวนเก็บตารางภายใน subquery ต่อได้ในลูปนอก
          break;
        }

        if (targetTok.type !== 'word' && targetTok.type !== 'quoted') {
          break;
        }

        // ตรวจสอบ set-returning function เช่น UNNEST(...)
        if (tokens[cur + 1]?.type === 'symbol' && tokens[cur + 1].value === '(') {
          const fnLower = targetTok.value.toLowerCase();
          if (!ALLOWED_SET_RETURNING_FUNCTIONS.has(fnLower)) {
            return {
              ok: false,
              error: `ไม่อนุญาตให้เรียกฟังก์ชัน "${targetTok.value}(...)" ในส่วน FROM/JOIN`,
            };
          }
        } else {
          // เป็นชื่อตารางหรือชื่อ CTE
          const tblLower = targetTok.value.toLowerCase();
          if (userCteNamesLower.has(tblLower)) {
            // อนุญาตเพราะเป็น CTE ที่ผู้ใช้สร้างเอง
          } else {
            const canonical = ALL_PRISMA_TABLES_LOWER.get(tblLower);
            if (!canonical) {
              return {
                ok: false,
                error: `ไม่พบตาราง "${targetTok.value}" ในฐานข้อมูลของระบบ`,
                hint: 'ตรวจสอบชื่อตารางใน Schema ให้ตรงตัวพิมพ์ใหญ่-เล็ก เช่น "BorrowRequest", "PracticeRoom"',
              };
            }
            referencedTableSet.add(canonical);
          }
        }

        // เลื่อนข้าม alias [AS] aliasName [(colAlias, ...)] เพื่อตรวจดู comma join ถัดไป
        cur++;
        if (tokens[cur]?.type === 'word' && tokens[cur].value.toUpperCase() === 'AS') {
          cur++;
        }
        if (
          tokens[cur] &&
          (tokens[cur].type === 'word' || tokens[cur].type === 'quoted') &&
          !(tokens[cur].type === 'word' && SQL_CLAUSE_STOPWORDS.has(tokens[cur].value.toUpperCase()))
        ) {
          cur++;
        }
        if (tokens[cur]?.type === 'symbol' && tokens[cur].value === '(') {
          let d = 1;
          cur++;
          while (cur < tokens.length && d > 0) {
            if (tokens[cur].type === 'symbol') {
              if (tokens[cur].value === '(') d++;
              else if (tokens[cur].value === ')') d--;
            }
            cur++;
          }
        }

        if (tokens[cur]?.type === 'symbol' && tokens[cur].value === ',') {
          cur++;
          continue;
        }
        break;
      }
    }
  }

  return {
    ok: true,
    cleanSql: trimmed,
    info: {
      hasUserCtes,
      userCteText,
      mainSelectText,
      userCteNamesLower,
      referencedTables: Array.from(referencedTableSet),
    },
  };
}

// =========================================================================
// นโยบายตารางและคอลัมน์ตามสิทธิ์ 4 ระดับ (4-Tier RBAC Security CTE Policies)
// =========================================================================

type ParamAllocator = {
  useActorId: () => string;
  useActorName: () => string;
};

interface TableSecurityPolicy {
  buildCte: (p: ParamAllocator, actor: SqlActor) => string;
}

const TEACHER_COMMON_TABLES = new Set([
  'Category',
  'Item',
  'EquipmentAsset',
  'MaintenanceLog',
  'StockLot',
  'PracticeKit',
  'PracticeKitItem',
  'PracticeRoom',
  'StorageLocation',
  'PracticeSlot',
  'CustomHoliday',
  'AcademicTerm',
  'PracticeConfig',
  'InspectionPlan',
  'InspectionPlanItem',
  'InspectionLog',
  'EquipmentIssueReport',
  'User',
  'Course',
  'CourseSubGroup',
  'CourseEnrollment',
  'BorrowRequest',
  'BorrowItem',
  'RequisitionRequest',
  'RequisitionItem',
  'RoomBooking',
  'PracticeBooking',
  'Notification',
]);

const EXECUTIVE_TABLES = new Set([
  'Course',
  'CourseEnrollment',
  'Category',
  'Item',
  'EquipmentAsset',
  'MaintenanceLog',
  'StockLot',
  'StockTransaction',
  'BorrowRequest',
  'BorrowItem',
  'RequisitionRequest',
  'RequisitionItem',
  'PracticeKit',
  'PracticeKitItem',
  'PracticeRoom',
  'StorageLocation',
  'PracticeSlot',
  'PracticeBooking',
  'RoomBooking',
  'AcOperationLog',
  'CustomHoliday',
  'InspectionLog',
  'EquipmentIssueReport',
  'InspectionPlan',
  'InspectionPlanItem',
  'AcademicTerm',
  'SystemFeedback',
  'User',
]);

const STUDENT_TABLES = new Set([
  'Category',
  'Item',
  'EquipmentAsset',
  'StockLot',
  'PracticeKit',
  'PracticeKitItem',
  'PracticeRoom',
  'StorageLocation',
  'PracticeSlot',
  'PracticeConfig',
  'CustomHoliday',
  'AcademicTerm',
  'Course',
  'CourseEnrollment',
  'BorrowRequest',
  'BorrowItem',
  'RequisitionRequest',
  'RequisitionItem',
  'RoomBooking',
  'PracticeBooking',
  'Notification',
  'User',
]);

const STAFF_TABLES = new Set(
  Array.from(ALL_PRISMA_TABLES).filter(
    (t) => t !== 'PushSubscription' && t !== 'AiCopilotConfig'
  )
);

function getAllowedTablesForActor(tier: RbacAnalyticsTier, actor: SqlActor): Set<string> {
  if (tier === 'STAFF') return STAFF_TABLES;
  if (tier === 'EXECUTIVE') return EXECUTIVE_TABLES;
  if (tier === 'TEACHER') {
    if (actor.isExecutive) {
      const merged = new Set(TEACHER_COMMON_TABLES);
      merged.add('AcOperationLog');
      merged.add('SystemFeedback');
      merged.add('StockTransaction');
      return merged;
    }
    return TEACHER_COMMON_TABLES;
  }
  if (tier === 'STUDENT') return STUDENT_TABLES;
  return new Set();
}

function buildSecurityCteForTable(
  table: string,
  tier: RbacAnalyticsTier,
  actor: SqlActor,
  p: ParamAllocator
): string | null {
  const roleUpper = (actor.role || 'USER').toUpperCase();

  if (tier === 'STAFF') {
    const staffDefs: Record<string, string> = {
      User: `SELECT "id", "prefix", "name", "email", "role", "department", "studentId", "phone", "status", "approvalScopes", "isExecutive", "executiveRole", "createdAt", "updatedAt", "lastActiveAt", "lastActiveDevice" FROM public."User"`,
      Course: `SELECT "id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "description", "allocatedBudget", "studentCount", "status", "createdAt", "updatedAt" FROM public."Course"`,
      CourseEnrollment: `SELECT "id", "courseId", "userId", "addedById", "enrolledAt" FROM public."CourseEnrollment"`,
      Category: `SELECT "id", "code", "name", "type", "description" FROM public."Category"`,
      Item: `SELECT "id", "code", "name", "type", "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "location", "description", "status", "isBorrowable", "allowExpiredForSim", "customBadge", "customBadgeColor", "storageLocationId", "createdAt", "updatedAt" FROM public."Item"`,
      EquipmentAsset: `SELECT "id", "itemId", "assetCode", "govAssetCode", "sequenceNumber", "brand", "model", "serialNumber", "supplier", "warrantyExpiry", "location", "previousLocation", "receivedDate", "cost", "status", "condition", "isBorrowable", "customBadge", "note", "createdAt", "updatedAt", "lastInspectedAt", "nextInspectionDue", "inspectionIntervalDays", "storageLocationId" FROM public."EquipmentAsset"`,
      MaintenanceLog: `SELECT "id", "assetId", "issue", "sentDate", "completedDate", "repairShop", "repairCost", "status", "technicianNote", "handledById", "createdAt", "updatedAt" FROM public."MaintenanceLog"`,
      StockLot: `SELECT "id", "itemId", "lotNumber", "brand", "packSize", "packageUnit", "totalPieces", "piecesRemaining", "quantityInitial", "quantityRemaining", "openPackRemainder", "unitCost", "expiryDate", "isSimLabApproved", "receivedDate", "supplier", "createdAt", "updatedAt" FROM public."StockLot"`,
      StockTransaction: `SELECT "id", "itemId", "lotId", "type", "quantity", "unitCost", "totalCost", "courseId", "referenceNumber", "createdById", "note", "createdAt" FROM public."StockTransaction"`,
      BorrowRequest: `SELECT "id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "requestType", "targetLocation", "approverId", "approvedAt", "rejectionReason", "advisorName", "instructorAcknowledged", "acknowledgedAt", "officerId", "checkedOutAt", "checkedInAt", "checkoutNote", "returnNote", "requisitionRequestId", "lastRemindedAt", "createdAt", "updatedAt" FROM public."BorrowRequest"`,
      BorrowItem: `SELECT "id", "borrowRequestId", "itemId", "assetId", "quantity", "previousLocation", "isReturned", "returnCondition" FROM public."BorrowItem"`,
      RequisitionRequest: `SELECT "id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "dateNeeded", "status", "approverId", "approvedAt", "rejectionReason", "advisorName", "instructorAcknowledged", "acknowledgedAt", "officerId", "dispensedAt", "dispenseNote", "totalCost", "createdAt", "updatedAt" FROM public."RequisitionRequest"`,
      RequisitionItem: `SELECT "id", "requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "quantityReturned", "returnCondition", "returnedAt", "returnNote", "requestedUnit", "isSubUnit", "unitCost", "totalCost" FROM public."RequisitionItem"`,
      PracticeKit: `SELECT "id", "code", "name", "category", "description", "targetCourse", "isActive", "createdAt", "updatedAt" FROM public."PracticeKit"`,
      PracticeKitItem: `SELECT "id", "kitId", "itemId", "quantity" FROM public."PracticeKitItem"`,
      RepackRecord: `SELECT "id", "recordNumber", "sourceItemId", "sourceLotId", "sourceQtyUsed", "targetItemId", "subLotNumber", "unitsPerPack", "totalPacksProduced", "packedDate", "sterileExpiryDate", "sterilizeMethod", "operatorId", "note", "createdAt" FROM public."RepackRecord"`,
      RepackPackItem: `SELECT "id", "repackRecordId", "packNumber", "packCode", "unitsCount", "status", "dispensedTo", "dispensedAt", "note", "createdAt" FROM public."RepackPackItem"`,
      StockLotBox: `SELECT "id", "lotId", "itemId", "boxCode", "boxNumberInLot", "boxNumberInYear", "year", "status", "openedAt", "depletedAt", "note", "createdAt", "updatedAt" FROM public."StockLotBox"`,
      PracticeRoom: `SELECT "id", "code", "name", "location", "capacity", "description", "isActive", "closeReason", "createdAt", "updatedAt" FROM public."PracticeRoom"`,
      StorageLocation: `SELECT "id", "code", "name", "type", "roomId", "roomName", "floor", "building", "description", "status", "createdAt", "updatedAt" FROM public."StorageLocation"`,
      PracticeSlot: `SELECT "id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "closeReason", "availableSkills", "createdAt", "updatedAt" FROM public."PracticeSlot"`,
      PracticeBooking: `SELECT "id", "bookingNumber", "userId", "slotId", "skillTopic", "objectives", "advisorName", "courseId", "practiceKitId", "additionalEquipment", "status", "approverId", "approvedAt", "rejectionReason", "checkInTime", "checkOutTime", "actualMinutes", "groupCode", "bookedById", "notes", "createdAt", "updatedAt" FROM public."PracticeBooking"`,
      PracticeConfig: `SELECT "id", "maxAdvanceDays", "minAdvanceHours", "checkInEarlyMinutes", "checkOutEarlyMinutes", "rulesNotice", "updatedAt" FROM public."PracticeConfig"`,
      RoomBooking: `SELECT "id", "bookingNumber", "batchGroupId", "roomId", "userId", "title", "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", "advisorName", "contactPhone", "equipmentNeeded", "note", "status", "approverId", "approvedAt", "rejectionReason", "createdAt", "updatedAt" FROM public."RoomBooking"`,
      Notification: `SELECT "id", "userId", "title", "message", "type", "priority", "linkUrl", "entityType", "entityId", "isRead", "readAt", "createdAt" FROM public."Notification"`,
      BroadcastMessage: `SELECT "id", "title", "message", "targetType", "priority", "linkUrl", "scheduledAt", "status", "sentAt", "totalRecipients", "authorId", "authorName", "createdAt", "updatedAt" FROM public."BroadcastMessage"`,
      NotificationTemplate: `SELECT "id", "category", "name", "description", "title", "message", "isActive", "createdAt", "updatedAt" FROM public."NotificationTemplate"`,
      AcOperationLog: `SELECT "id", "roomId", "date", "openTime", "closeTime", "usageHours", "temperature", "purpose", "sessionsJson", "recordedById", "recordedName", "note", "createdAt", "updatedAt" FROM public."AcOperationLog"`,
      CustomHoliday: `SELECT "id", "dateStr", "name", "description", "createdById", "createdAt", "updatedAt" FROM public."CustomHoliday"`,
      InspectionLog: `SELECT "id", "assetId", "inspectorId", "inspectionType", "inspectionDate", "result", "checklistData", "notes", "nextDueAt", "createdAt" FROM public."InspectionLog"`,
      EquipmentIssueReport: `SELECT "id", "reportNumber", "assetId", "reporterName", "reporterRole", "contactPhone", "issueDescription", "urgency", "status", "actionNote", "resolvedById", "resolvedAt", "createdAt", "updatedAt" FROM public."EquipmentIssueReport"`,
      InspectionPlan: `SELECT "id", "title", "planType", "scopeType", "status", "startDate", "targetDate", "completedDate", "notes", "targetLocationId", "targetCategoryId", "targetCourseId", "createdById", "createdAt", "updatedAt" FROM public."InspectionPlan"`,
      InspectionPlanItem: `SELECT "id", "planId", "assetId", "status", "result", "checkedAt", "checkedById", "inspectionLogId", "notes", "createdAt", "updatedAt" FROM public."InspectionPlanItem"`,
      AcademicTerm: `SELECT "id", "academicYear", "term", "name", "startDate", "endDate", "isCurrent", "status", "createdAt", "updatedAt" FROM public."AcademicTerm"`,
      ActivityLog: `SELECT "id", "userId", "userName", "userRole", "action", "entityType", "entityId", "entityTitle", "details", "metadata", "createdAt" FROM public."ActivityLog"`,
      SystemFeedback: `SELECT "id", "userId", "userName", "userRole", "rating", "easeOfUseRating", "speedRating", "category", "actionLabel", "pagePath", "quickTags", "comment", "isAnonymous", "isEditedByAdmin", "createdAt", "updatedAt" FROM public."SystemFeedback"`,
      SystemFeedbackConfig: `SELECT "id", "isEnabled", "randomChancePercent", "cooldownHoursAfterSubmit", "promptTitle", "promptSubtitle", "updatedAt" FROM public."SystemFeedbackConfig"`,
      CourseSubGroup: `SELECT "id", "courseId", "name", "code", "groupType", "instructorName", "description", "sortOrder", "isActive", "createdAt" FROM public."CourseSubGroup"`,
      ProcurementVendor: `SELECT "id", "name", "taxId", "address", "phone", "note", "isActive", "createdAt" FROM public."ProcurementVendor"`,
      ProcurementMaterialTor: `SELECT "id", "code", "name", "categoryLabel", "specification", "defaultUnit", "defaultQty", "linkedItemId", "lastReceiptName", "lastUnitPrice", "lastActualUnit", "lastVendorId", "lastPurchasedAt", "usageCount", "isActive", "note", "createdAt" FROM public."ProcurementMaterialTor"`,
      ProcurementSignerProfile: `SELECT "id", "roleType", "fullName", "positionInCenter", "officialPosition", "affiliation", "isDefault" FROM public."ProcurementSignerProfile"`,
      ProcurementRound: `SELECT "id", "roundCode", "title", "materialCategory", "budgetSource", "fiscalYear", "academicTermText", "budgetLimit", "estimatedTotal", "actualTotal", "status", "currentStep", "step1DocNo", "step1DocDate", "approvalDocNo", "step2DocNo", "loanAmount", "loanDueDate", "step3DocNo", "purchaseDate", "deliveryDate", "cashReturnAmount", "createdAt" FROM public."ProcurementRound"`,
      ProcurementRoundItem: `SELECT "id", "roundId", "torMaterialId", "linkedItemId", "sortOrder", "name", "requestedQty", "requestedUnit", "isPurchased", "receiptName", "actualQty", "actualUnit", "unitPrice", "lineTotal", "vendorName", "stockedIn", "stockedInAt" FROM public."ProcurementRoundItem"`,
    };
    const q = staffDefs[table];
    return q || null;
  }

  if (tier === 'EXECUTIVE') {
    const execDefs: Record<string, string> = {
      // Zero-PII: ไม่มีชื่อ นามสกุล อีเมล เบอร์โทร รหัสนิสิต
      User: `SELECT "id", "role", "department", "status", "isExecutive", "executiveRole", "createdAt" FROM public."User"`,
      Course: `SELECT "id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "allocatedBudget", "studentCount", "status", "createdAt" FROM public."Course"`,
      CourseEnrollment: `SELECT "id", "courseId", "enrolledAt" FROM public."CourseEnrollment"`,
      Category: `SELECT "id", "code", "name", "type", "description" FROM public."Category"`,
      Item: `SELECT "id", "code", "name", "type", "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "status", "isBorrowable", "storageLocationId" FROM public."Item"`,
      EquipmentAsset: `SELECT "id", "itemId", "assetCode", "sequenceNumber", "brand", "model", "receivedDate", "cost", "status", "condition", "isBorrowable", "lastInspectedAt", "nextInspectionDue", "storageLocationId" FROM public."EquipmentAsset"`,
      MaintenanceLog: `SELECT "id", "assetId", "issue", "sentDate", "completedDate", "repairShop", "repairCost", "status", "createdAt" FROM public."MaintenanceLog"`,
      StockLot: `SELECT "id", "itemId", "lotNumber", "brand", "packSize", "packageUnit", "totalPieces", "piecesRemaining", "quantityInitial", "quantityRemaining", "openPackRemainder", "unitCost", "expiryDate", "isSimLabApproved", "receivedDate" FROM public."StockLot"`,
      StockTransaction: `SELECT "id", "itemId", "lotId", "type", "quantity", "unitCost", "totalCost", "courseId", "createdAt" FROM public."StockTransaction"`,
      BorrowRequest: `SELECT "id", "requestNumber", "courseId", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "requestType", "approvedAt", "checkedOutAt", "checkedInAt", "createdAt" FROM public."BorrowRequest"`,
      BorrowItem: `SELECT "id", "borrowRequestId", "itemId", "assetId", "quantity", "isReturned", "returnCondition" FROM public."BorrowItem"`,
      RequisitionRequest: `SELECT "id", "requestNumber", "courseId", "useTarget", "dateNeeded", "status", "approvedAt", "dispensedAt", "totalCost", "createdAt" FROM public."RequisitionRequest"`,
      RequisitionItem: `SELECT "id", "requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "quantityReturned", "returnCondition", "isSubUnit", "unitCost", "totalCost" FROM public."RequisitionItem"`,
      PracticeKit: `SELECT "id", "code", "name", "category", "targetCourse", "isActive" FROM public."PracticeKit"`,
      PracticeKitItem: `SELECT "id", "kitId", "itemId", "quantity" FROM public."PracticeKitItem"`,
      PracticeRoom: `SELECT "id", "code", "name", "location", "capacity", "isActive", "closeReason" FROM public."PracticeRoom"`,
      StorageLocation: `SELECT "id", "code", "name", "type", "roomId", "roomName", "floor", "building", "status" FROM public."StorageLocation"`,
      PracticeSlot: `SELECT "id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "availableSkills" FROM public."PracticeSlot"`,
      PracticeBooking: `SELECT "id", "bookingNumber", "slotId", "skillTopic", "courseId", "practiceKitId", "status", "checkInTime", "checkOutTime", "actualMinutes", "createdAt" FROM public."PracticeBooking"`,
      RoomBooking: `SELECT "id", "bookingNumber", "roomId", "title", "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", "status", "createdAt" FROM public."RoomBooking"`,
      AcOperationLog: `SELECT "id", "roomId", "date", "openTime", "closeTime", "usageHours", "temperature", "purpose", "createdAt" FROM public."AcOperationLog"`,
      CustomHoliday: `SELECT "id", "dateStr", "name", "description" FROM public."CustomHoliday"`,
      InspectionLog: `SELECT "id", "assetId", "inspectionType", "inspectionDate", "result", "nextDueAt", "createdAt" FROM public."InspectionLog"`,
      EquipmentIssueReport: `SELECT "id", "reportNumber", "assetId", "reporterRole", "issueDescription", "urgency", "status", "resolvedAt", "createdAt" FROM public."EquipmentIssueReport"`,
      InspectionPlan: `SELECT "id", "title", "planType", "scopeType", "status", "startDate", "targetDate", "completedDate", "targetLocationId", "targetCategoryId", "targetCourseId", "createdAt" FROM public."InspectionPlan"`,
      InspectionPlanItem: `SELECT "id", "planId", "assetId", "status", "result", "checkedAt" FROM public."InspectionPlanItem"`,
      AcademicTerm: `SELECT "id", "academicYear", "term", "name", "startDate", "endDate", "isCurrent", "status" FROM public."AcademicTerm"`,
      SystemFeedback: `SELECT "id", "userRole", "rating", "easeOfUseRating", "speedRating", "category", "actionLabel", "quickTags", "comment", "createdAt" FROM public."SystemFeedback"`,
    };
    const q = execDefs[table];
    return q || null;
  }

  if (tier === 'TEACHER') {
    const isApprover = roleUpper === 'APPROVER' || Boolean(actor.isExecutive);
    switch (table) {
        case 'Category':
          return `SELECT "id", "code", "name", "type", "description" FROM public."Category"`;
        case 'Item':
          return `SELECT "id", "code", "name", "type", "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "location", "description", "status", "isBorrowable", "allowExpiredForSim", "storageLocationId" FROM public."Item"`;
        case 'EquipmentAsset':
          return `SELECT "id", "itemId", "assetCode", "sequenceNumber", "brand", "model", "location", "status", "condition", "isBorrowable", "lastInspectedAt", "nextInspectionDue", "storageLocationId" FROM public."EquipmentAsset"`;
        case 'MaintenanceLog':
          return `SELECT "id", "assetId", "issue", "sentDate", "completedDate", "repairShop", "repairCost", "status", "technicianNote", "createdAt" FROM public."MaintenanceLog"`;
        case 'StockLot':
          return `SELECT "id", "itemId", "lotNumber", "brand", "packSize", "packageUnit", "totalPieces", "piecesRemaining", "quantityInitial", "quantityRemaining", "openPackRemainder", "unitCost", "expiryDate", "isSimLabApproved", "receivedDate" FROM public."StockLot"`;
        case 'StockTransaction':
          return actor.isExecutive
            ? `SELECT "id", "itemId", "lotId", "type", "quantity", "unitCost", "totalCost", "courseId", "createdAt" FROM public."StockTransaction"`
            : `SELECT "id", "itemId", "lotId", "type", "quantity", "courseId", "createdAt" FROM public."StockTransaction" WHERE 1 = 0`;
        case 'PracticeKit':
          return `SELECT "id", "code", "name", "category", "description", "targetCourse", "isActive" FROM public."PracticeKit"`;
        case 'PracticeKitItem':
          return `SELECT "id", "kitId", "itemId", "quantity" FROM public."PracticeKitItem"`;
        case 'PracticeRoom':
          return `SELECT "id", "code", "name", "location", "capacity", "description", "isActive", "closeReason" FROM public."PracticeRoom"`;
        case 'StorageLocation':
          return `SELECT "id", "code", "name", "type", "roomId", "roomName", "floor", "building", "description", "status" FROM public."StorageLocation"`;
        case 'PracticeSlot':
          return `SELECT "id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "closeReason", "availableSkills" FROM public."PracticeSlot"`;
        case 'CustomHoliday':
          return `SELECT "id", "dateStr", "name", "description" FROM public."CustomHoliday"`;
        case 'AcademicTerm':
          return `SELECT "id", "academicYear", "term", "name", "startDate", "endDate", "isCurrent", "status" FROM public."AcademicTerm"`;
        case 'PracticeConfig':
          return `SELECT "id", "maxAdvanceDays", "minAdvanceHours", "checkInEarlyMinutes", "checkOutEarlyMinutes", "rulesNotice" FROM public."PracticeConfig"`;
        case 'InspectionPlan':
          return `SELECT "id", "title", "planType", "scopeType", "status", "startDate", "targetDate", "completedDate", "targetLocationId", "targetCategoryId", "targetCourseId" FROM public."InspectionPlan"`;
        case 'InspectionPlanItem':
          return `SELECT "id", "planId", "assetId", "status", "result", "checkedAt" FROM public."InspectionPlanItem"`;
        case 'InspectionLog':
          return `SELECT "id", "assetId", "inspectionType", "inspectionDate", "result", "notes", "nextDueAt" FROM public."InspectionLog"`;
        case 'EquipmentIssueReport':
          return `SELECT "id", "reportNumber", "assetId", "reporterName", "reporterRole", "issueDescription", "urgency", "status", "actionNote", "resolvedAt", "createdAt" FROM public."EquipmentIssueReport"`;
        case 'AcOperationLog':
          return `SELECT "id", "roomId", "date", "openTime", "closeTime", "usageHours", "temperature", "purpose", "createdAt" FROM public."AcOperationLog"`;
        case 'SystemFeedback':
          return `SELECT "id", "userRole", "rating", "easeOfUseRating", "speedRating", "category", "actionLabel", "quickTags", "comment", "createdAt" FROM public."SystemFeedback"`;
        case 'User':
          return `SELECT "id", "prefix", "name", "role", "department", "studentId", "status", "isExecutive", "executiveRole" FROM public."User"`;
        case 'Course': {
          if (isApprover) {
            return `SELECT "id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "description", "allocatedBudget", "studentCount", "status", "createdAt" FROM public."Course" WHERE "status" = 'ACTIVE'`;
          }
          const nameParam = p.useActorName();
          return `SELECT "id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "description", "allocatedBudget", "studentCount", "status", "createdAt" FROM public."Course" WHERE "instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'CourseSubGroup': {
          if (isApprover) {
            return `SELECT sg."id", sg."courseId", sg."name", sg."code", sg."groupType", sg."instructorName", sg."description", sg."sortOrder", sg."isActive" FROM public."CourseSubGroup" sg INNER JOIN public."Course" c ON c."id" = sg."courseId" WHERE c."status" = 'ACTIVE'`;
          }
          const nameParam = p.useActorName();
          return `SELECT sg."id", sg."courseId", sg."name", sg."code", sg."groupType", sg."instructorName", sg."description", sg."sortOrder", sg."isActive" FROM public."CourseSubGroup" sg INNER JOIN public."Course" c ON c."id" = sg."courseId" WHERE c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'CourseEnrollment': {
          if (isApprover) {
            return `SELECT ce."id", ce."courseId", ce."userId", ce."enrolledAt" FROM public."CourseEnrollment" ce INNER JOIN public."Course" c ON c."id" = ce."courseId" WHERE c."status" = 'ACTIVE'`;
          }
          const nameParam = p.useActorName();
          return `SELECT ce."id", ce."courseId", ce."userId", ce."enrolledAt" FROM public."CourseEnrollment" ce INNER JOIN public."Course" c ON c."id" = ce."courseId" WHERE c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'BorrowRequest': {
          const cols = `br."id", br."requestNumber", br."userId", br."courseId", br."purpose", br."useTarget", br."borrowDate", br."expectedReturnDate", br."actualReturnDate", br."status", br."requestType", br."targetLocation", br."approverId", br."approvedAt", br."rejectionReason", br."advisorName", br."instructorAcknowledged", br."acknowledgedAt", br."createdAt", br."updatedAt"`;
          if (isApprover) return `SELECT ${cols} FROM public."BorrowRequest" br`;
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          return `SELECT ${cols} FROM public."BorrowRequest" br LEFT JOIN public."Course" c ON c."id" = br."courseId" WHERE br."userId" = ${idParam} OR br."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'BorrowItem': {
          const cols = `bi."id", bi."borrowRequestId", bi."itemId", bi."assetId", bi."quantity", bi."previousLocation", bi."isReturned", bi."returnCondition"`;
          if (isApprover) return `SELECT ${cols} FROM public."BorrowItem" bi`;
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          return `SELECT ${cols} FROM public."BorrowItem" bi INNER JOIN public."BorrowRequest" br ON br."id" = bi."borrowRequestId" LEFT JOIN public."Course" c ON c."id" = br."courseId" WHERE br."userId" = ${idParam} OR br."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'RequisitionRequest': {
          const cols = `rr."id", rr."requestNumber", rr."userId", rr."courseId", rr."purpose", rr."useTarget", rr."dateNeeded", rr."status", rr."approverId", rr."approvedAt", rr."rejectionReason", rr."advisorName", rr."instructorAcknowledged", rr."acknowledgedAt", rr."dispensedAt", rr."totalCost", rr."createdAt", rr."updatedAt"`;
          if (isApprover) return `SELECT ${cols} FROM public."RequisitionRequest" rr`;
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          return `SELECT ${cols} FROM public."RequisitionRequest" rr LEFT JOIN public."Course" c ON c."id" = rr."courseId" WHERE rr."userId" = ${idParam} OR rr."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'RequisitionItem': {
          const cols = `ri."id", ri."requisitionRequestId", ri."itemId", ri."quantityRequested", ri."quantityDispensed", ri."quantityReturned", ri."returnCondition", ri."returnedAt", ri."requestedUnit", ri."isSubUnit", ri."unitCost", ri."totalCost"`;
          if (isApprover) return `SELECT ${cols} FROM public."RequisitionItem" ri`;
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          return `SELECT ${cols} FROM public."RequisitionItem" ri INNER JOIN public."RequisitionRequest" rr ON rr."id" = ri."requisitionRequestId" LEFT JOIN public."Course" c ON c."id" = rr."courseId" WHERE rr."userId" = ${idParam} OR rr."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'RoomBooking': {
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          const base = `rb."id", rb."bookingNumber", rb."batchGroupId", rb."roomId", rb."userId", rb."title", rb."purpose", rb."isTimetable", rb."bookingDate", rb."startTime", rb."endTime", rb."attendeesCount", rb."courseId", rb."advisorName", rb."equipmentNeeded", rb."note", rb."status", rb."approverId", rb."approvedAt", rb."rejectionReason", rb."createdAt", rb."updatedAt"`;
          if (isApprover) return `SELECT ${base} FROM public."RoomBooking" rb`;
          return `SELECT rb."id", CASE WHEN rb."userId" = ${idParam} OR rb."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%' THEN rb."bookingNumber" ELSE NULL END AS "bookingNumber", rb."roomId", CASE WHEN rb."userId" = ${idParam} OR rb."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%' THEN rb."userId" ELSE NULL END AS "userId", CASE WHEN rb."userId" = ${idParam} OR rb."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%' OR rb."isTimetable" = true THEN rb."title" ELSE 'มีการจองใช้งานห้อง' END AS "title", rb."purpose", rb."isTimetable", rb."bookingDate", rb."startTime", rb."endTime", rb."attendeesCount", rb."courseId", rb."advisorName", rb."status", rb."createdAt" FROM public."RoomBooking" rb LEFT JOIN public."Course" c ON c."id" = rb."courseId"`;
        }
        case 'PracticeBooking': {
          const cols = `pb."id", pb."bookingNumber", pb."userId", pb."slotId", pb."skillTopic", pb."objectives", pb."advisorName", pb."courseId", pb."practiceKitId", pb."additionalEquipment", pb."status", pb."approverId", pb."approvedAt", pb."rejectionReason", pb."checkInTime", pb."checkOutTime", pb."actualMinutes", pb."groupCode", pb."createdAt", pb."updatedAt"`;
          if (isApprover) return `SELECT ${cols} FROM public."PracticeBooking" pb`;
          const idParam = p.useActorId();
          const nameParam = p.useActorName();
          return `SELECT ${cols} FROM public."PracticeBooking" pb LEFT JOIN public."Course" c ON c."id" = pb."courseId" WHERE pb."userId" = ${idParam} OR pb."advisorName" ILIKE '%' || ${nameParam} || '%' OR c."instructorName" ILIKE '%' || ${nameParam} || '%'`;
        }
        case 'Notification': {
          const idParam = p.useActorId();
          return `SELECT "id", "userId", "title", "message", "type", "priority", "linkUrl", "entityType", "entityId", "isRead", "readAt", "createdAt" FROM public."Notification" WHERE "userId" = ${idParam}`;
        }
        default:
          return null;
      }
  }

  if (tier === 'STUDENT') {
    switch (table) {
        case 'Category':
          return `SELECT "id", "code", "name", "type", "description" FROM public."Category"`;
        case 'Item':
          return `SELECT "id", "code", "name", "type", "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "location", "description", "status", "isBorrowable", "allowExpiredForSim", "storageLocationId" FROM public."Item" WHERE "status" = 'ACTIVE'`;
        case 'EquipmentAsset':
          return `SELECT "id", "itemId", "assetCode", "sequenceNumber", "brand", "model", "location", "status", "condition", "isBorrowable", "storageLocationId" FROM public."EquipmentAsset" WHERE "status" != 'RETIRED'`;
        case 'StockLot':
          return `SELECT "id", "itemId", "lotNumber", "brand", "packSize", "packageUnit", "piecesRemaining", "quantityRemaining", "openPackRemainder", "expiryDate", "isSimLabApproved" FROM public."StockLot" WHERE "quantityRemaining" > 0`;
        case 'PracticeKit':
          return `SELECT "id", "code", "name", "category", "description", "targetCourse", "isActive" FROM public."PracticeKit" WHERE "isActive" = true`;
        case 'PracticeKitItem':
          return `SELECT "id", "kitId", "itemId", "quantity" FROM public."PracticeKitItem"`;
        case 'PracticeRoom':
          return `SELECT "id", "code", "name", "location", "capacity", "description", "isActive", "closeReason" FROM public."PracticeRoom"`;
        case 'StorageLocation':
          return `SELECT "id", "code", "name", "type", "roomId", "roomName", "floor", "building", "status" FROM public."StorageLocation" WHERE "status" = 'ACTIVE'`;
        case 'PracticeSlot':
          return `SELECT "id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "closeReason", "availableSkills" FROM public."PracticeSlot"`;
        case 'PracticeConfig':
          return `SELECT "id", "maxAdvanceDays", "minAdvanceHours", "checkInEarlyMinutes", "checkOutEarlyMinutes", "rulesNotice" FROM public."PracticeConfig"`;
        case 'CustomHoliday':
          return `SELECT "id", "dateStr", "name", "description" FROM public."CustomHoliday"`;
        case 'AcademicTerm':
          return `SELECT "id", "academicYear", "term", "name", "startDate", "endDate", "isCurrent", "status" FROM public."AcademicTerm"`;
        case 'User': {
          const idParam = p.useActorId();
          return `SELECT "id", "prefix", "name", "email", "role", "department", "studentId", "status", "createdAt" FROM public."User" WHERE "id" = ${idParam}`;
        }
        case 'CourseEnrollment': {
          const idParam = p.useActorId();
          return `SELECT "id", "courseId", "userId", "enrolledAt" FROM public."CourseEnrollment" WHERE "userId" = ${idParam}`;
        }
        case 'Course': {
          // นิสิตดูได้เฉพาะรายวิชาที่ตนลงทะเบียน และไม่เปิดเผยงบประมาณ (allocatedBudget)
          const idParam = p.useActorId();
          return `SELECT c."id", c."code", c."name", c."targetYear", c."semester", c."academicYear", c."instructorName", c."description", c."studentCount", c."status" FROM public."Course" c INNER JOIN public."CourseEnrollment" ce ON ce."courseId" = c."id" WHERE ce."userId" = ${idParam} AND c."status" = 'ACTIVE'`;
        }
        case 'BorrowRequest': {
          const idParam = p.useActorId();
          return `SELECT "id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "requestType", "targetLocation", "approvedAt", "rejectionReason", "advisorName", "instructorAcknowledged", "checkedOutAt", "checkedInAt", "createdAt", "updatedAt" FROM public."BorrowRequest" WHERE "userId" = ${idParam}`;
        }
        case 'BorrowItem': {
          const idParam = p.useActorId();
          return `SELECT bi."id", bi."borrowRequestId", bi."itemId", bi."assetId", bi."quantity", bi."isReturned", bi."returnCondition" FROM public."BorrowItem" bi INNER JOIN public."BorrowRequest" br ON br."id" = bi."borrowRequestId" WHERE br."userId" = ${idParam}`;
        }
        case 'RequisitionRequest': {
          // ซ่อน totalCost สำหรับนิสิต
          const idParam = p.useActorId();
          return `SELECT "id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "dateNeeded", "status", "approvedAt", "rejectionReason", "advisorName", "instructorAcknowledged", "dispensedAt", "createdAt", "updatedAt" FROM public."RequisitionRequest" WHERE "userId" = ${idParam}`;
        }
        case 'RequisitionItem': {
          // ซ่อน unitCost / totalCost สำหรับนิสิต
          const idParam = p.useActorId();
          return `SELECT ri."id", ri."requisitionRequestId", ri."itemId", ri."quantityRequested", ri."quantityDispensed", ri."quantityReturned", ri."returnCondition", ri."returnedAt", ri."requestedUnit", ri."isSubUnit" FROM public."RequisitionItem" ri INNER JOIN public."RequisitionRequest" rr ON rr."id" = ri."requisitionRequestId" WHERE rr."userId" = ${idParam}`;
        }
        case 'PracticeBooking': {
          const idParam = p.useActorId();
          return `SELECT "id", "bookingNumber", "userId", "slotId", "skillTopic", "objectives", "advisorName", "courseId", "practiceKitId", "additionalEquipment", "status", "approvedAt", "rejectionReason", "checkInTime", "checkOutTime", "actualMinutes", "groupCode", "notes", "createdAt" FROM public."PracticeBooking" WHERE "userId" = ${idParam}`;
        }
        case 'RoomBooking': {
          // ของตัวเองเห็นครบ ส่วนของผู้อื่นเห็นเฉพาะช่วงเวลาและสถานะห้องว่าง (Anonymized)
          const idParam = p.useActorId();
          return `SELECT "id", CASE WHEN "userId" = ${idParam} THEN "bookingNumber" ELSE NULL END AS "bookingNumber", "roomId", CASE WHEN "userId" = ${idParam} THEN "userId" ELSE NULL END AS "userId", CASE WHEN "userId" = ${idParam} THEN "title" WHEN "isTimetable" = true THEN "title" ELSE 'มีการจองใช้งานห้อง' END AS "title", CASE WHEN "userId" = ${idParam} THEN "purpose" ELSE 'ใช้งานห้องปฏิบัติการ' END AS "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", CASE WHEN "userId" = ${idParam} THEN "advisorName" ELSE NULL END AS "advisorName", "status", "createdAt" FROM public."RoomBooking" WHERE "status" IN ('APPROVED', 'PENDING', 'COMPLETED') OR "userId" = ${idParam}`;
        }
        case 'Notification': {
          const idParam = p.useActorId();
          return `SELECT "id", "userId", "title", "message", "type", "priority", "linkUrl", "entityType", "entityId", "isRead", "readAt", "createdAt" FROM public."Notification" WHERE "userId" = ${idParam}`;
        }
        default:
          return null;
      }
  }

  return null;
}

/**
 * แปลงค่าผลลัพธ์จาก PostgreSQL (BigInt, Date, Decimal) ให้เป็น JSON-safe primitives
 */
function normalizeSqlValue(val: unknown): unknown {
  if (val === null || val === undefined) return null;
  if (typeof val === 'bigint') {
    if (val <= BigInt(Number.MAX_SAFE_INTEGER) && val >= BigInt(Number.MIN_SAFE_INTEGER)) {
      return Number(val);
    }
    return val.toString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  if (Array.isArray(val)) {
    return val.map(normalizeSqlValue);
  }
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    // รองรับ Prisma Decimal / Numeric object
    if (typeof obj.toNumber === 'function') {
      return Number((obj as { toNumber: () => number }).toNumber());
    }
    if (typeof obj.toString === 'function' && obj.constructor?.name === 'Decimal') {
      return Number(obj.toString());
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = normalizeSqlValue(v);
    }
    return out;
  }
  return val;
}

/**
 * ประมวลผลคำสั่ง SQL วิเคราะห์แบบ Read-Only ภายใต้ RBAC Security CTE Wrapper 4 ระดับ
 */
export async function executeSafeRbacAnalyticsSql(
  sql: string,
  intentSummary: string,
  actor: SqlActor
): Promise<SafeSqlExecutionResult> {
  const startedAt = Date.now();
  const tier = resolveRbacTier(actor);
  const summary = (intentSummary || 'วิเคราะห์ข้อมูลจากฐานข้อมูล').trim().slice(0, 180);

  if (tier === 'DENIED') {
    return {
      ok: false,
      rbacTier: tier,
      intentSummary: summary,
      executedSql: '',
      rowCount: 0,
      truncated: false,
      durationMs: Date.now() - startedAt,
      denied: true,
      error: 'บทบาทผู้ใช้งานนี้ไม่ได้รับอนุญาตให้ใช้งานเครื่องมือวิเคราะห์ฐานข้อมูล',
    };
  }

  const parsed = inspectAndParseSql(sql);
  if (!parsed.ok) {
    return {
      ok: false,
      rbacTier: tier,
      intentSummary: summary,
      executedSql: sql,
      rowCount: 0,
      truncated: false,
      durationMs: Date.now() - startedAt,
      error: parsed.error,
      hint: parsed.hint,
    };
  }

  const allowedTables = getAllowedTablesForActor(tier, actor);
  for (const tbl of parsed.info.referencedTables) {
    if (!allowedTables.has(tbl)) {
      return {
        ok: false,
        rbacTier: tier,
        intentSummary: summary,
        executedSql: parsed.cleanSql,
        rowCount: 0,
        truncated: false,
        durationMs: Date.now() - startedAt,
        denied: true,
        error: `ปฏิเสธสิทธิ์: บทบาทของคุณ (${tier}) ไม่สามารถเข้าถึงตาราง "${tbl}" ได้`,
        hint:
          tier === 'STUDENT'
            ? 'นิสิตสามารถสอบถามได้เฉพาะข้อมูลคำขอ/การจอง/รายวิชาของตนเอง และคลังพัสดุ/ตารางห้อง/ชุดฝึกเท่านั้น'
            : 'เลือกใช้เฉพาะตารางที่ปรากฏใน Schema Cheat Sheet สำหรับบทบาทของคุณ',
      };
    }
  }

  // สร้าง Security CTE เฉพาะตารางที่ถูกอ้างถึงจริง + Parameterized Bindings ($1, $2)
  const params: unknown[] = [];
  let actorIdPlaceholder: string | null = null;
  let actorNamePlaceholder: string | null = null;

  const allocator: ParamAllocator = {
    useActorId: () => {
      if (!actorIdPlaceholder) {
        params.push(actor.id);
        actorIdPlaceholder = `$${params.length}`;
      }
      return actorIdPlaceholder;
    },
    useActorName: () => {
      if (!actorNamePlaceholder) {
        params.push(actor.name || '');
        actorNamePlaceholder = `$${params.length}`;
      }
      return actorNamePlaceholder;
    },
  };

  const securityCtes: string[] = [];
  for (const tbl of parsed.info.referencedTables) {
    const cteSql = buildSecurityCteForTable(tbl, tier, actor, allocator);
    if (!cteSql) {
      return {
        ok: false,
        rbacTier: tier,
        intentSummary: summary,
        executedSql: parsed.cleanSql,
        rowCount: 0,
        truncated: false,
        durationMs: Date.now() - startedAt,
        denied: true,
        error: `ไม่พบนโยบายการเข้าถึงตาราง "${tbl}" สำหรับบทบาท ${tier}`,
      };
    }
    securityCtes.push(`"${tbl}" AS (${cteSql})`);
  }

  // ประกอบคำสั่งสุดท้ายที่มี Security CTE + User CTE (ถ้ามี) + LIMIT 101 เพื่อตรวจ truncation
  const allCteSegments = [...securityCtes];
  if (parsed.info.hasUserCtes && parsed.info.userCteText) {
    allCteSegments.push(parsed.info.userCteText);
  }

  const ctePrefix = allCteSegments.length > 0 ? `WITH ${allCteSegments.join(', ')} ` : '';
  const wrappedSql = `${ctePrefix}SELECT * FROM (${parsed.info.mainSelectText}) AS "_ai_analytics_q" LIMIT ${MAX_RESULT_ROWS + 1}`;

  try {
    const rawRows = await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe('SET LOCAL TRANSACTION READ ONLY');
      await tx.$executeRawUnsafe("SET LOCAL statement_timeout = '5000'");
      return tx.$queryRawUnsafe<Array<Record<string, unknown>>>(wrappedSql, ...params);
    });

    const truncated = rawRows.length > MAX_RESULT_ROWS;
    const sliced = truncated ? rawRows.slice(0, MAX_RESULT_ROWS) : rawRows;
    const normalized = sliced.map((r) => normalizeSqlValue(r) as Record<string, unknown>);

    return {
      ok: true,
      rbacTier: tier,
      intentSummary: summary,
      executedSql: parsed.cleanSql,
      rowCount: normalized.length,
      truncated,
      durationMs: Date.now() - startedAt,
      rows: normalized,
    };
  } catch (err: any) {
    const rawMsg = String(err?.message || 'เกิดข้อผิดพลาดในการสืบค้นข้อมูล SQL');
    // ซ่อนโครงสร้าง CTE ภายในและตัดส่วนนำ Prisma invocation ออกให้ข้อความอ่านง่าย
    const pgMatch = rawMsg.match(/Code:\s*`?(\w+)`?\.?\s*Message:\s*`?([^`\n]+)`?/i);
    const cleanedErr = pgMatch
      ? `PostgreSQL ${pgMatch[1]}: ${pgMatch[2].trim()}`
      : rawMsg
          .replace(/Invalid\s+`?prisma\.\$queryRawUnsafe\(\)`?\s+invocation:\s*/i, '')
          .replace(/\s+/g, ' ')
          .replace(/WITH\s+"[^"]+"\s+AS\s+\([\s\S]*$/i, '')
          .trim()
          .slice(0, 300);

    const isPermissionOrColErr = /column\s+.*\s+does not exist/i.test(cleanedErr);
    const isMissingNameCol = /column\s+.*"?name"?\s+does not exist/i.test(cleanedErr);

    let hint =
      'ตรวจสอบไวยากรณ์ PostgreSQL (ใส่ "..." รอบชื่อตารางและคอลัมน์ที่เป็น camelCase/PascalCase, ห้ามใส่ ; ท้ายคำสั่ง, ห้ามใส่ public.)';
    if (isMissingNameCol) {
      hint =
        'ตาราง "EquipmentAsset", "StockLot", "BorrowItem", "RequisitionItem" ไม่มีคอลัมน์ "name" — ต้อง JOIN "Item" i ON i."id" = ... ."itemId" แล้วค้นจาก i."name" หรือ i."code" (และ "RoomBooking"/"AcOperationLog" ไม่มีชื่อห้อง ต้อง JOIN "PracticeRoom" pr ON pr."id" = ... ."roomId")';
    } else if (isPermissionOrColErr) {
      hint =
        'ชื่อคอลัมน์ไม่ถูกต้องหรือไม่มีสิทธิ์เข้าถึงคอลัมน์นั้นในระดับ RBAC ของคุณ กรุณาตรวจสอบ Schema Cheat Sheet และใช้เครื่องหมายคำพูดคู่ "..." ให้ตรงตัวพิมพ์ใหญ่-เล็ก';
    }

    return {
      ok: false,
      rbacTier: tier,
      intentSummary: summary,
      executedSql: parsed.cleanSql,
      rowCount: 0,
      truncated: false,
      durationMs: Date.now() - startedAt,
      error: cleanedErr,
      hint,
    };
  }
}

/**
 * สร้างคู่มือโครงสร้างฐานข้อมูลแบบกระชับตามระดับสิทธิ์ของผู้ถามสำหรับส่งให้ LLM
 */
export function getSchemaCheatSheetForActor(actor: { role: string; isExecutive?: boolean }): string {
  const tier = resolveRbacTier(actor);
  if (tier === 'DENIED') return '';

  const commonHeader = `กติกา PostgreSQL สำคัญสำหรับเครื่องมือ \`run_rbac_analytics_query\`:
- ชื่อตารางและคอลัมน์เป็น PascalCase / camelCase ต้องใส่เครื่องหมายคำพูดคู่ "..." เสมอ เช่น \`"BorrowRequest"."expectedReturnDate"\` และใช้ \`ILIKE\` แทน \`LIKE\` เมื่อค้นหาข้อความ
- ห้ามใส่ \`public.\` หน้าชื่อตาราง และห้ามใส่เครื่องหมาย \`;\` ปิดท้าย
- **ความสัมพันธ์ JOIN ที่ต้องระวัง (ห้ามเดาคอลัมน์ข้ามตารางเด็ดขาด):**
  - \`"EquipmentAsset"\`, \`"StockLot"\`, \`"BorrowItem"\`, \`"RequisitionItem"\`, \`"PracticeKitItem"\` **ไม่มีคอลัมน์ \`"name"\`** — ต้อง \`JOIN "Item" i ON i."id" = ea."itemId"\` แล้วใช้ \`i."name"\` หรือ \`i."code"\`
  - \`"RoomBooking"\`, \`"AcOperationLog"\`, \`"PracticeSlot"\` **ไม่มีชื่อห้องหรือรหัสห้อง** — ต้อง \`JOIN "PracticeRoom" pr ON pr."id" = ... ."roomId"\` แล้วใช้ \`pr."code"\`, \`pr."name"\`
  - \`"MaintenanceLog"\`, \`"EquipmentIssueReport"\`, \`"InspectionLog"\` ผูกกับ \`"EquipmentAsset"\` ผ่าน \`"assetId"\` (ถ้าต้องการชื่อครุภัณฑ์ให้ \`JOIN "EquipmentAsset" ea ON ea."id" = ... ."assetId" JOIN "Item" i ON i."id" = ea."itemId"\`)
- วันที่แบบ Date-only เช่น \`"AcOperationLog"."date"\` และ \`"RoomBooking"."bookingDate"\` เก็บเป็น 00:00:00 UTC (แปลงเป็น YYYY-MM-DD ด้วย \`TO_CHAR("date", 'YYYY-MM-DD')\` หรือเทียบ \`"date" >= '2026-11-01'::date AND "date" < '2026-12-01'::date\`)
- เวลาสร้างรายการ \`"createdAt"\` เก็บเป็น UTC ให้แปลงเป็นเวลาไทยด้วย \`("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Bangkok')\`
- สถานะสำคัญ:
  - \`BorrowRequest.status\`: 'PENDING', 'APPROVED', 'REJECTED', 'BORROWED' (กำลังยืมอยู่ — ไม่ใช่ DISPENSED), 'RETURNED_COMPLETE', 'RETURNED_WITH_ISSUE', 'CANCELLED'
  - \`RequisitionRequest.status\`: 'PENDING', 'APPROVED', 'REJECTED', 'DISPENSED' (จ่ายแล้ว), 'CANCELLED'
  - \`RoomBooking.status\` / \`PracticeBooking.status\`: 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED' (และ 'CHECKED_IN' สำหรับ PracticeBooking)`;

  if (tier === 'STUDENT') {
    return `${commonHeader}

ตารางที่นิสิต (STUDENT) สอบถามได้ (ตารางส่วนตัวถูกกรองเฉพาะของนิสิตเองโดยอัตโนมัติ และซ่อนงบประมาณ/ต้นทุน):
- \`"PracticeRoom"\`("id", "code", "name", "location", "capacity", "isActive", "closeReason")
- \`"RoomBooking"\`("id", "bookingNumber", "roomId", "userId", "title", "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", "status") *(ของคนอื่นจะไม่แสดงชื่อเรื่อง/ผู้จอง)*
- \`"PracticeSlot"\`("id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "availableSkills")
- \`"PracticeBooking"\`("id", "bookingNumber", "slotId", "skillTopic", "courseId", "practiceKitId", "status", "checkInTime", "checkOutTime", "actualMinutes", "createdAt") *(เฉพาะของตนเอง)*
- \`"Item"\`("id", "code", "name", "type" ['EQUIPMENT'|'CONSUMABLE'], "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "location", "isBorrowable", "storageLocationId")
- \`"Category"\`("id", "code", "name", "type")
- \`"StorageLocation"\`("id", "code", "name", "type", "roomId", "roomName", "floor", "building")
- \`"EquipmentAsset"\`("id", "itemId", "assetCode", "brand", "model", "location", "status" ['AVAILABLE'|'BORROWED'|'MAINTENANCE'], "condition", "isBorrowable", "storageLocationId")
- \`"StockLot"\`("id", "itemId", "lotNumber", "brand", "packSize", "piecesRemaining", "quantityRemaining", "openPackRemainder", "expiryDate", "isSimLabApproved")
- \`"BorrowRequest"\`("id", "requestNumber", "courseId", "purpose", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "createdAt") & \`"BorrowItem"\`("borrowRequestId", "itemId", "assetId", "quantity", "isReturned") *(เฉพาะของตนเอง)*
- \`"RequisitionRequest"\`("id", "requestNumber", "courseId", "purpose", "dateNeeded", "status", "dispensedAt", "createdAt") & \`"RequisitionItem"\`("requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "requestedUnit", "isSubUnit") *(เฉพาะของตนเอง)*
- \`"PracticeKit"\`("id", "code", "name", "category", "targetCourse") & \`"PracticeKitItem"\`("kitId", "itemId", "quantity")
- \`"Course"\`("id", "code", "name", "targetYear", "semester", "academicYear", "instructorName") *(เฉพาะวิชาที่ลงทะเบียน ไม่มีงบประมาณ)*
- \`"CustomHoliday"\`("dateStr", "name") & \`"AcademicTerm"\`("academicYear", "term", "name", "startDate", "endDate", "isCurrent")`;
  }

  if (tier === 'EXECUTIVE') {
    return `${commonHeader}

ตารางสำหรับผู้บริหาร (EXECUTIVE — Zero-PII ไม่มีชื่อ/อีเมล/เบอร์โทร/รหัสนิสิตรายบุคคล):
- \`"Course"\`("id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "allocatedBudget", "studentCount", "status")
- \`"Item"\`("id", "code", "name", "type", "categoryId", "unit", "minStockAlert", "brand", "status", "storageLocationId") & \`"Category"\`("id", "code", "name", "type")
- \`"EquipmentAsset"\`("id", "itemId", "assetCode", "cost", "status", "condition", "receivedDate", "lastInspectedAt", "nextInspectionDue", "storageLocationId")
- \`"StockLot"\`("id", "itemId", "lotNumber", "quantityInitial", "quantityRemaining", "unitCost", "expiryDate", "receivedDate")
- \`"StockTransaction"\`("id", "itemId", "type", "quantity", "unitCost", "totalCost", "courseId", "createdAt")
- \`"BorrowRequest"\`("id", "requestNumber", "courseId", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "requestType", "createdAt") & \`"BorrowItem"\`("borrowRequestId", "itemId", "assetId", "quantity", "isReturned")
- \`"RequisitionRequest"\`("id", "requestNumber", "courseId", "useTarget", "dateNeeded", "status", "dispensedAt", "totalCost", "createdAt") & \`"RequisitionItem"\`("requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "unitCost", "totalCost")
- \`"PracticeRoom"\`("id", "code", "name", "location", "capacity", "isActive") & \`"RoomBooking"\`("id", "roomId", "title", "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", "status")
- \`"PracticeSlot"\`("id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen") & \`"PracticeBooking"\`("id", "slotId", "skillTopic", "courseId", "practiceKitId", "status", "actualMinutes", "createdAt")
- \`"AcOperationLog"\`("id", "roomId", "date", "openTime", "closeTime", "usageHours", "temperature", "purpose")
- \`"MaintenanceLog"\`("id", "assetId", "issue", "sentDate", "completedDate", "repairShop", "repairCost", "status") & \`"EquipmentIssueReport"\`("id", "reportNumber", "assetId", "reporterRole", "issueDescription", "urgency", "status", "createdAt")
- \`"SystemFeedback"\`("id", "userRole", "rating", "easeOfUseRating", "speedRating", "category", "actionLabel", "quickTags", "comment", "createdAt")
- \`"AcademicTerm"\` & \`"CustomHoliday"\` & \`"InspectionPlan"\` & \`"InspectionPlanItem"\` & \`"InspectionLog"\``;
  }

  if (tier === 'TEACHER') {
    return `${commonHeader}

ตารางสำหรับอาจารย์/ผู้อนุมัติ (TEACHER/APPROVER — รายวิชา/คำขอถูกกรองตามสิทธิ์โดยอัตโนมัติ):
- \`"Course"\`("id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "allocatedBudget", "studentCount", "status") & \`"CourseEnrollment"\`("courseId", "userId", "enrolledAt")
- \`"User"\`("id", "prefix", "name", "role", "department", "studentId", "status") *(สำหรับ JOIN แสดงชื่อนิสิตในคำขอ/รายวิชาที่ดูแล)*
- \`"BorrowRequest"\`("id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "advisorName", "instructorAcknowledged", "createdAt") & \`"BorrowItem"\`("borrowRequestId", "itemId", "assetId", "quantity", "isReturned", "returnCondition")
- \`"RequisitionRequest"\`("id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "dateNeeded", "status", "advisorName", "totalCost", "dispensedAt", "createdAt") & \`"RequisitionItem"\`("requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "quantityReturned", "unitCost", "totalCost")
- \`"PracticeRoom"\`, \`"RoomBooking"\`, \`"PracticeSlot"\`, \`"PracticeBooking"\`, \`"PracticeKit"\`, \`"PracticeKitItem"\`
- \`"Item"\`, \`"Category"\`, \`"StorageLocation"\`, \`"EquipmentAsset"\`, \`"StockLot"\`, \`"MaintenanceLog"\`, \`"EquipmentIssueReport"\`, \`"CustomHoliday"\`, \`"AcademicTerm"\`${
      actor.isExecutive
        ? `\n- (สิทธิ์ผู้บริหารร่วม) \`"AcOperationLog"\`, \`"SystemFeedback"\`, \`"StockTransaction"\``
        : ''
    }`;
  }

  // STAFF (ADMIN / OFFICER)
  return `${commonHeader}

ตารางปฏิบัติการทั้งหมดสำหรับแอดมิน/เจ้าหน้าที่ (STAFF — บล็อกรหัสผ่านและ Token อัตโนมัติ):
- ผู้ใช้ & รายวิชา: \`"User"\`("id", "prefix", "name", "email", "role", "department", "studentId", "phone", "status", "isExecutive", "lastActiveAt"), \`"Course"\`("id", "code", "name", "targetYear", "semester", "academicYear", "instructorName", "allocatedBudget", "studentCount", "status"), \`"CourseEnrollment"\`("courseId", "userId", "enrolledAt"), \`"AcademicTerm"\`("academicYear", "term", "name", "startDate", "endDate", "isCurrent", "status")
- คลังพัสดุ & สต็อก: \`"Category"\`("id", "code", "name", "type"), \`"Item"\`("id", "code", "name", "type", "categoryId", "unit", "usageUnit", "conversionRatio", "minStockAlert", "brand", "model", "location", "status", "isBorrowable", "storageLocationId"), \`"StorageLocation"\`("id", "code", "name", "type", "roomId", "roomName", "floor", "building"), \`"EquipmentAsset"\`("id", "itemId", "assetCode", "govAssetCode", "brand", "model", "serialNumber", "supplier", "cost", "status", "condition", "location", "lastInspectedAt", "nextInspectionDue", "storageLocationId"), \`"StockLot"\`("id", "itemId", "lotNumber", "brand", "packSize", "packageUnit", "totalPieces", "piecesRemaining", "quantityInitial", "quantityRemaining", "openPackRemainder", "unitCost", "expiryDate", "receivedDate", "supplier"), \`"StockTransaction"\`("id", "itemId", "lotId", "type", "quantity", "unitCost", "totalCost", "courseId", "referenceNumber", "createdById", "note", "createdAt"), \`"StockLotBox"\`, \`"RepackRecord"\`, \`"RepackPackItem"\`
- คำขอยืม/เบิก: \`"BorrowRequest"\`("id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "borrowDate", "expectedReturnDate", "actualReturnDate", "status", "requestType", "targetLocation", "advisorName", "instructorAcknowledged", "checkedOutAt", "checkedInAt", "createdAt"), \`"BorrowItem"\`("borrowRequestId", "itemId", "assetId", "quantity", "isReturned", "returnCondition"), \`"RequisitionRequest"\`("id", "requestNumber", "userId", "courseId", "purpose", "useTarget", "dateNeeded", "status", "advisorName", "dispensedAt", "totalCost", "createdAt"), \`"RequisitionItem"\`("requisitionRequestId", "itemId", "quantityRequested", "quantityDispensed", "quantityReturned", "returnCondition", "requestedUnit", "isSubUnit", "unitCost", "totalCost")
- ห้องแล็บ/ฝึกทักษะ/แอร์: \`"PracticeRoom"\`("id", "code", "name", "location", "capacity", "isActive", "closeReason"), \`"RoomBooking"\`("id", "bookingNumber", "roomId", "userId", "title", "purpose", "isTimetable", "bookingDate", "startTime", "endTime", "attendeesCount", "courseId", "advisorName", "status", "createdAt"), \`"PracticeSlot"\`("id", "roomId", "date", "startTime", "endTime", "maxCapacity", "isOpen", "availableSkills"), \`"PracticeBooking"\`("id", "bookingNumber", "userId", "slotId", "skillTopic", "courseId", "practiceKitId", "status", "checkInTime", "checkOutTime", "actualMinutes", "createdAt"), \`"PracticeKit"\`, \`"PracticeKitItem"\`, \`"AcOperationLog"\`("id", "roomId", "date", "openTime", "closeTime", "usageHours", "temperature", "purpose", "recordedName", "note"), \`"CustomHoliday"\`("dateStr", "name")
- ซ่อมบำรุง/ตรวจนับ/บันทึก/ฟีดแบ็ก: \`"MaintenanceLog"\`("id", "assetId", "issue", "sentDate", "completedDate", "repairShop", "repairCost", "status"), \`"EquipmentIssueReport"\`("id", "reportNumber", "assetId", "reporterName", "reporterRole", "issueDescription", "urgency", "status", "createdAt"), \`"InspectionPlan"\`, \`"InspectionPlanItem"\`, \`"InspectionLog"\`, \`"ActivityLog"\`("userName", "userRole", "action", "entityType", "entityTitle", "details", "createdAt"), \`"BroadcastMessage"\`, \`"SystemFeedback"\`("userRole", "rating", "easeOfUseRating", "speedRating", "category", "actionLabel", "quickTags", "comment", "createdAt")
- จัดซื้อวัสดุ (Admin Only) & กลุ่มย่อยรายวิชา: \`"CourseSubGroup"\`("id", "courseId", "name", "code", "groupType", "instructorName", "isActive"), \`"ProcurementRound"\`("id", "roundCode", "title", "fiscalYear", "status", "currentStep", "budgetLimit", "estimatedTotal", "actualTotal", "loanAmount", "createdAt"), \`"ProcurementRoundItem"\`("roundId", "name", "requestedQty", "actualQty", "unitPrice", "lineTotal", "vendorName", "stockedIn"), \`"ProcurementVendor"\`("id", "name", "phone", "isActive"), \`"ProcurementMaterialTor"\`("id", "code", "name", "categoryLabel", "defaultUnit", "lastUnitPrice", "usageCount")\``;
}
