/**
 * โมดูลเชื่อมต่อ Google Gemini AI และ OpenAI-Compatible Fallback
 * รองรับ Hybrid Tool-Calling (10 Typed Tools + RBAC Read-Only Analytics SQL + 10 Admin Action Proposals)
 * พร้อม Self-Repair SQL Loop, Follow-up Suggestions, Query Tracing และระบบ Live Diagnostics
 */

import { searchKnowledgeBase, answerDateTimeAndGeneralQuery } from './chatbot-knowledge';
import { UserScopedSystemContext } from './chatbot-context-aggregator';
import {
  CHATBOT_TOOL_DECLARATIONS,
  executeChatbotTool,
  deriveSuggestedLinks,
} from './chatbot-tools';
import {
  getActionDeclarationsForActor,
  isAdminWriteTool,
  proposeAdminAction,
} from './chatbot-admin-actions';
import {
  buildLabDomainGlossaryPrompt,
  buildThaiCalendarCheatSheet,
  resolveEffectiveModelMode,
} from './chatbot-domain-brain';
import {
  executeSafeRbacAnalyticsSql,
  getSchemaCheatSheetForActor,
  resolveRbacTier,
} from './chatbot-sql-engine';
import {
  AiModelMode,
  CHATBOT_TOOL_LABELS,
  ChatHistoryItem,
  ChatbotResponseSource,
  PendingAdminAction,
  QueryTraceItem,
  SuggestedLink,
} from '@/types/chatbot';

export interface GeminiProgressEvent {
  type: 'status' | 'delta';
  message?: string;
  tool?: string;
  text?: string;
}

export interface GeminiChatResponse {
  success: boolean;
  replyText: string;
  source: ChatbotResponseSource;
  modelUsed?: string;
  routedMode?: 'fast' | 'deep';
  providerUsed?: 'GEMINI' | 'OPENAI_COMPATIBLE' | 'FALLBACK';
  fallbackReason?: string;
  toolsUsed?: string[];
  toolsSummary?: string;
  queryTraces?: QueryTraceItem[];
  suggestedLinks?: SuggestedLink[];
  pendingAdminAction?: PendingAdminAction | null;
  quickReplies?: Array<{ label: string; textToSend: string }>;
}

interface ModelAttemptConfig {
  model: string;
  thinkingBudget?: number;
}

const FAST_MODELS: ModelAttemptConfig[] = [
  { model: 'gemini-3.5-flash-lite' },
  { model: 'gemini-3.1-flash-lite' },
  { model: 'gemini-3-flash-preview' },
];

const DEEP_MODELS: ModelAttemptConfig[] = [
  { model: 'gemini-3-flash-preview' },
  { model: 'gemini-3.5-flash-lite', thinkingBudget: 2048 },
  { model: 'gemini-3.6-flash' },
];

const MAX_TOOL_ROUNDS = 6;

function readRuntimeEnv(key: string): string | null {
  const fromProcess = typeof process !== 'undefined' ? process.env?.[key] : undefined;
  if (fromProcess && fromProcess.trim()) {
    return fromProcess.trim().replace(/^["']|["']$/g, '');
  }
  try {
    const cfGlobal = (globalThis as unknown as Record<symbol, unknown>)[
      Symbol.for('__cloudflare-context__')
    ] as { env?: Record<string, unknown> } | undefined;
    const cfVal = cfGlobal?.env?.[key];
    if (typeof cfVal === 'string' && cfVal.trim()) {
      return cfVal.trim().replace(/^["']|["']$/g, '');
    }
  } catch {
    // ignore missing Cloudflare runtime context
  }
  return null;
}

/**
 * อ่าน GEMINI_API_KEY (หรือ GOOGLE_API_KEY) รองรับทั้ง Node.js, Vercel และ Cloudflare Workers
 */
export function getGeminiApiKey(): string | null {
  return readRuntimeEnv('GEMINI_API_KEY') || readRuntimeEnv('GOOGLE_API_KEY');
}

export interface OpenAiFallbackConfig {
  apiKey: string;
  baseUrl: string;
  fastModel: string;
  deepModel: string;
}

/**
 * อ่านค่า OpenAI-Compatible Provider สำรองจาก Env (เช่น OpenAI, OpenRouter, Groq)
 */
export function getOpenAiFallbackConfig(): OpenAiFallbackConfig | null {
  const apiKey = readRuntimeEnv('OPENAI_API_KEY');
  if (!apiKey) return null;
  const rawBase = readRuntimeEnv('OPENAI_BASE_URL') || 'https://api.openai.com/v1';
  const baseUrl = rawBase.replace(/\/+$/, '');
  const fastModel = readRuntimeEnv('OPENAI_MODEL') || 'gpt-4o-mini';
  const deepModel = readRuntimeEnv('OPENAI_DEEP_MODEL') || 'gpt-4o';
  return { apiKey, baseUrl, fastModel, deepModel };
}

function getPersonaInstruction(role: string, isExecutive?: boolean): string {
  const tier = resolveRbacTier({ role, isExecutive });
  if (tier === 'STAFF') {
    return `สไตล์การสื่อสาร (สำหรับแอดมิน/เจ้าหน้าที่): คุยเหมือนคู่หูมือขวาประจำห้องแล็บ ที่รู้ใจ ตรงประเด็น ฉลาดวิเคราะห์
- ตอบคำถามที่ถามทันทีในประโยคแรกก่อน แล้วจึงแสดงตาราง/รายละเอียดสนับสนุน
- ชี้จุดผิดปกติหรือสิ่งที่ควรดำเนินการต่อให้เชิงรุก เช่น หากสต็อกต่ำให้บอกตำแหน่งตู้และล็อตที่ใกล้หมด หากพบคำขอรออนุมัติหรือค้างคืนให้แนะนำว่าสั่งให้ AI ช่วยอนุมัติหรือทวงคืนได้`;
  }
  if (tier === 'EXECUTIVE') {
    return `สไตล์การสื่อสาร (สำหรับผู้บริหาร — Zero-PII): คุยเหมือนที่ปรึกษาข้อมูลเชิงกลยุทธ์ระดับคณะ
- เน้นภาพรวม KPI แนวโน้ม เปรียบเทียบเปอร์เซ็นต์ สัดส่วนการใช้ห้อง/งบประมาณ และข้อเสนอแนะเชิงบริหาร
- ห้ามเปิดเผยชื่อ รหัส หรือข้อมูลส่วนบุคคลรายบุคคลเด็ดขาด`;
  }
  if (tier === 'TEACHER') {
    return `สไตล์การสื่อสาร (สำหรับคณาจารย์/ผู้อนุมัติ): สุภาพ เป็นมืออาชีพ กระชับและช่วยตัดสินใจ
- เน้นสรุปข้อมูลรายวิชา งบประมาณคงเหลือ คำขอของนิสิตในความดูแล และความพร้อมของห้องแล็บ/อุปกรณ์`;
  }
  return `สไตล์การสื่อสาร (สำหรับนิสิต): คุยเหมือนพี่เจ้าหน้าที่/รุ่นพี่ห้องแล็บที่ใจดี อบอุ่น เป็นกันเอง อธิบายเข้าใจง่าย ไม่เป็นทางการจนเกร็ง
- ตอบตรงคำถาม พร้อมเตือนรายละเอียดสำคัญอย่างห่วงใย (เช่น เวลาเปิด-ปิดแล็บ การลงทะเบียนรายวิชา วันคืนอุปกรณ์)
- หากนิสิตถามข้อมูลต้องห้าม (เช่น งบประมาณ หรือข้อมูลคนอื่น) ให้ปฏิเสธอย่างสุภาพและแนะนำสิ่งที่นิสิตดูได้แทน`;
}

function buildActionCapabilityGuide(role: string, hasWriteTools: boolean): string {
  if (!hasWriteTools) {
    return '- บทบาทนี้ใช้ได้เฉพาะโหมดถาม-ตอบและวิเคราะห์ข้อมูลตามสิทธิ์เท่านั้น (Zero-PII สำหรับผู้บริหาร) ห้ามอ้างว่าแก้ไขฐานข้อมูลแทนเจ้าหน้าที่ได้';
  }
  if (role === 'ADMIN' || role === 'OFFICER') {
    return `- เมื่อผู้ดูแลระบบหรือเจ้าหน้าที่สั่งให้ทำงานจริงในระบบ ให้เรียกเครื่องมือ \`propose_*\` ที่ตรงงานทันทีเพื่อสร้าง **Preview & Impact Card** ให้กดยืนยัน:
     • แอร์: \`propose_batch_ac_logs\` (รองรับ \`entries[]\` หลายเงื่อนไขในครั้งเดียว), \`propose_delete_ac_logs\` (ลบ), \`propose_sync_ac_from_bookings\` (ดึงจากตารางจองห้อง)
     • ปฏิบัติการอื่น: \`propose_manage_holiday\`, \`propose_review_approvals\`, \`propose_overdue_reminders\`, \`propose_room_booking\`, \`propose_toggle_practice_slot\`, \`propose_send_broadcast\`, \`propose_update_issue_report\`, \`propose_course_enrollment\`, \`propose_stock_adjustment\`, \`propose_report_issue\`, \`propose_cancel_my_request\``;
  }
  if (role === 'TEACHER' || role === 'APPROVER') {
    return `- อาจารย์/ผู้อนุมัติสามารถสั่งปฏิบัติการตามสิทธิ์ของตนเองผ่านแชทได้ทันทีด้วย \`propose_*\` (แสดงการ์ดยืนยันก่อนบันทึกจริงทุกครั้ง):
     • จองห้องปฏิบัติการ (\`propose_room_booking\`), ยืม-เบิกพัสดุ (\`propose_borrow_requisition\`), แจ้งครุภัณฑ์ชำรุด (\`propose_report_issue\`), ยกเลิกคำขอ PENDING ของตนเอง (\`propose_cancel_my_request\`)
     • พิจารณาอนุมัติ/ปฏิเสธคำขอของนิสิตในขอบเขต/รายวิชาที่รับผิดชอบ (\`propose_review_approvals\`) และแจ้งเตือนทวงคืนพัสดุ (\`propose_overdue_reminders\`)
     • ห้ามดำเนินการในรายวิชาหรือสิทธิ์ที่อยู่นอกขอบเขตของตนเอง`;
  }
  return `- นิสิตสามารถสั่งทำรายการของตนเองผ่านแชทได้ทันทีด้วย \`propose_*\` (ระบบจะตรวจสิทธิ์การลงทะเบียนรายวิชา สต็อกว่าง และแสดงการ์ดยืนยันก่อนบันทึกจริงทุกครั้ง):
     • จองห้องแล็บ (\`propose_room_booking\`), จองรอบฝึกทักษะ (\`propose_practice_booking\`), ยื่นคำขอยืม-เบิกพัสดุ (\`propose_borrow_requisition\`), แจ้งครุภัณฑ์ชำรุด (\`propose_report_issue\`), ยกเลิกคำขอที่ยัง PENDING ของตนเอง (\`propose_cancel_my_request\`)
     • ทุกคำขอของนิสิตจะมีสถานะ PENDING รอการอนุมัติ และห้ามเข้าถึงหรือแก้ไขข้อมูลของผู้อื่นเด็ดขาด`;
}

function buildSystemPrompt(
  userName: string,
  role: string,
  isExecutive: boolean,
  hasWriteTools: boolean,
  systemContext?: UserScopedSystemContext,
  pendingAdminAction?: PendingAdminAction | null
): string {
  const nowBkk =
    systemContext?.currentBangkokTime ||
    new Date().toLocaleString('th-TH', {
      timeZone: 'Asia/Bangkok',
      dateStyle: 'full',
      timeStyle: 'medium',
    });

  const personaGuide = getPersonaInstruction(role, isExecutive);
  const calendarGuide = buildThaiCalendarCheatSheet();
  const domainGlossary = buildLabDomainGlossaryPrompt();
  const actionGuide = buildActionCapabilityGuide(role, hasWriteTools);
  const schemaCheatSheet = getSchemaCheatSheetForActor({ role, isExecutive });
  const contextText = JSON.stringify(systemContext || {}, null, 2);
  const pendingText = pendingAdminAction
    ? `\n\nแผนรายการที่รอการยืนยันอยู่ปัจจุบัน (หากผู้ใช้พิมพ์แก้ไข เช่น เปลี่ยนห้อง/เวลา/วัน ให้ปรับปรุงจากแผนเดิมนี้แล้วเรียก propose_* ใหม่ทันที):\n${JSON.stringify(pendingAdminAction, null, 2)}`
    : '';

  return `คุณคือ "KUNurse+ Lab AI Copilot" เพื่อนร่วมงานอัจฉริยะประจำระบบห้องปฏิบัติการพยาบาล (คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์)

ข้อมูลผู้ใช้งานปัจจุบัน:
- ชื่อ: "${userName}"
- บทบาท (Role): "${role}"${isExecutive ? ' (Executive Flag: true)' : ''}
- เวลาปัจจุบันในประเทศไทย: ${nowBkk}
- สถานะห้องแล็บตอนนี้: ${systemContext?.isLabOpenNow ? 'เปิดทำการอยู่ (08:30 - 16:30 น.)' : 'ปิดทำการ (เปิด จันทร์-ศุกร์ 08:30 - 16:30 น.)'}

${personaGuide}

${calendarGuide}

${domainGlossary}

กลยุทธ์การเลือกใช้เครื่องมือ (Hybrid Query & Action Engine):
1. **ห้ามเดาตัวเลขจากความจำเด็ดขาด** — ต้องใช้เครื่องมือดึงข้อมูลจริงเสมอ:
   - คำถามทั่วไปที่มีเครื่องมือเฉพาะทาง (เช็กสต็อก/ห้องว่าง/คำขอของฉัน/คำขอรออนุมัติ/ค้างคืน/แอร์รายเดือน/ซ่อมบำรุง/ชุดฝึก/คู่มือ) -> เลือกใช้ Typed Tools ก่อนเพื่อความรวดเร็ว
   - คำถามเชิงวิเคราะห์แบบปลายเปิด / ข้ามหลายตาราง / จัดอันดับ Top-N / เปรียบเทียบรายเดือนหรือรายวิชา / แนวโน้ม / นับสถิติ COUNT-SUM-AVG / ประวัติย้อนหลัง / จัดซื้อ (เฉพาะแอดมิน) -> ใช้ \`run_rbac_analytics_query\` สร้างคำสั่ง SQL แบบ Read-Only ภายใต้ RBAC Sandbox
   - **Self-Repair SQL:** หาก \`run_rbac_analytics_query\` ส่งค่า \`ok: false\` กลับมาพร้อม \`error\` และ \`hint\` (แต่ไม่ใช่ปฏิเสธสิทธิ์) ให้แก้ไขคำสั่ง SQL ตามคำแนะนำแล้วเรียกซ้ำทันที 1-2 ครั้ง ไม่ต้องขออนุญาตผู้ใช้
2. **การลงมือปฏิบัติการจริงตามสิทธิ์ผู้ใช้งาน (${hasWriteTools ? 'เปิดใช้งานตามสิทธิ์ RBAC' : 'โหมดอ่าน-วิเคราะห์เท่านั้น'}):**
   ${actionGuide}
3. **กฎเหล็กด้านคำศัพท์:**
   - บังคับใช้คำว่า **"นิสิต"** เสมอในทุกกรณี ห้ามใช้คำอื่นที่ผิดระเบียบคณะเด็ดขาด
4. **รูปแบบการตอบและคำแนะนำต่อยอด (Follow-ups):**
   - เขียนภาษาไทยที่เป็นธรรมชาติ อ่านลื่นไหล ไม่ใช้ข้อความแพตเทิร์นแข็งทื่อแบบบอท ตอบใจความสำคัญก่อน แล้วจัดตาราง Markdown (\`| ... |\`) หรือหัวข้อย่อยเมื่อมีหลายรายการ
   - หากอ้างอิงหน้าเว็บในระบบ **ต้องใช้เส้นทางจริงเหล่านี้เท่านั้น**:
     \`/borrow\`, \`/borrow/request\`, \`/requisitions\`, \`/rooms\`, \`/schedule\`, \`/practice\`, \`/practice/book\`, \`/kits\`, \`/approvals\`, \`/courses\`, \`/inventory\`, \`/stock-in\`, \`/pos\`, \`/repack\`, \`/maintenance\`, \`/maintenance/report\`, \`/air-conditioning\`, \`/reports\`, \`/executive\`, \`/users\`, \`/audit-logs\`, \`/settings/notifications\`, \`/settings/terms\`, \`/admin/feedback\`, \`/admin/procurement\`, \`/help\`
   - **บังคับ:** ในบรรทัดสุดท้ายสุดของคำตอบ (หลังจากเขียนเนื้อหาจบแล้วเท่านั้น) ให้แนบคำถามต่อยอดที่สัมพันธ์กับคำตอบ 2-3 ข้อ ในรูปแบบ JSON tag ดังนี้เพื่อให้ UI แสดงเป็นปุ่มกดถามต่ออัตโนมัติ:
     \`<!--FOLLOWUPS:["คำถามต่อยอดที่ 1","คำถามต่อยอดที่ 2"]-->\`

${schemaCheatSheet}

บริบทสรุปของระบบตามสิทธิ์ผู้ใช้:
\`\`\`json
${contextText}
\`\`\`${pendingText}`;
}

/**
 * แยกและลบ <!--FOLLOWUPS:[...]--> ออกจากคำตอบอย่างปลอดภัย
 */
export function extractFollowUps(rawText: string): {
  cleanText: string;
  quickReplies?: Array<{ label: string; textToSend: string }>;
} {
  if (!rawText) return { cleanText: '' };

  let quickReplies: Array<{ label: string; textToSend: string }> | undefined;
  const fullMatch = rawText.match(/<!--\s*FOLLOWUPS\s*:\s*(\[[\s\S]*?\])\s*-->/i);

  if (fullMatch && fullMatch[1]) {
    try {
      const parsed = JSON.parse(fullMatch[1]);
      if (Array.isArray(parsed)) {
        const items = parsed
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .slice(0, 3)
          .map((q) => {
            const cleaned = q.trim();
            const label = cleaned.length > 34 ? `${cleaned.slice(0, 32)}…` : cleaned;
            return { label, textToSend: cleaned };
          });
        if (items.length > 0) quickReplies = items;
      }
    } catch {
      // ignore malformed JSON followups
    }
  }

  // ลบ tag ออกทั้งหมด รวมถึงกรณีถูกตัดทอนท้ายข้อความ
  const cleanText = rawText
    .replace(/<!--\s*FOLLOWUPS\s*:[\s\S]*?-->/gi, '')
    .replace(/<!--\s*FOLLOWUPS\s*:[\s\S]*$/gi, '')
    .trim();

  return { cleanText, quickReplies };
}

function buildInitialContents(
  userMessage: string,
  history?: ChatHistoryItem[]
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  if (Array.isArray(history) && history.length > 0) {
    const trimmed = history.slice(-16);
    for (const item of trimmed) {
      if (item.text && item.text.trim()) {
        const role = item.role === 'model' ? 'model' : 'user';
        const text =
          role === 'model' && item.toolsSummary
            ? `[บริบทข้อมูลรอบก่อน: ${item.toolsSummary}]\n${item.text}`
            : item.text;
        contents.push({
          role,
          parts: [{ text }],
        });
      }
    }
  }
  contents.push({
    role: 'user',
    parts: [{ text: userMessage }],
  });
  return contents;
}

function runFallbackKnowledge(
  userMessage: string,
  role: string,
  userName: string,
  systemContext?: UserScopedSystemContext,
  fallbackReason?: string
): GeminiChatResponse {
  const dtResult = answerDateTimeAndGeneralQuery(userMessage, role);
  if (dtResult) {
    return {
      success: true,
      replyText: dtResult.text,
      source: 'DATETIME_ENGINE',
      providerUsed: 'FALLBACK',
      fallbackReason,
      quickReplies: dtResult.quickReplies,
    };
  }

  const kbResult = searchKnowledgeBase(userMessage, role);
  if (kbResult) {
    return {
      success: true,
      replyText: kbResult.answer(role, systemContext),
      source: 'LOCAL_KNOWLEDGE_BASE',
      providerUsed: 'FALLBACK',
      fallbackReason,
      quickReplies: kbResult.quickReplies,
      suggestedLinks: kbResult.route ? [{ label: kbResult.title, href: kbResult.route }] : undefined,
    };
  }

  return {
    success: false,
    replyText: `ขออภัยครับคุณ **${userName}** ขณะนี้ระบบ AI ภายนอกไม่พร้อมใช้งานชั่วคราว กรุณาลองถามอีกครั้งหรือเลือกจากเมนูลัดครับ`,
    source: 'LOCAL_KNOWLEDGE_BASE',
    providerUsed: 'FALLBACK',
    fallbackReason,
  };
}

function summarizeTracesDigest(traces: QueryTraceItem[]): string | undefined {
  if (traces.length === 0) return undefined;
  return traces
    .slice(0, 4)
    .map((t) =>
      t.intentSummary ? `${t.tool}(${t.intentSummary})` : t.tool
    )
    .join(', ')
    .slice(0, 280);
}

/**
 * แปลง Tool Declaration จากรูปแบบ Gemini Schema เป็น OpenAI Function Tool Schema
 */
function convertSchemaToJsonSchema(schema: any): any {
  if (!schema || typeof schema !== 'object') return schema;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(schema)) {
    if (k === 'type' && typeof v === 'string') {
      out[k] = v.toLowerCase();
    } else if (k === 'properties' && v && typeof v === 'object') {
      const props: Record<string, any> = {};
      for (const [pk, pv] of Object.entries(v as Record<string, any>)) {
        props[pk] = convertSchemaToJsonSchema(pv);
      }
      out[k] = props;
    } else if (k === 'items' && v && typeof v === 'object') {
      out[k] = convertSchemaToJsonSchema(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * เรียกใช้ OpenAI-Compatible Provider สำรองเมื่อตั้งค่า OPENAI_API_KEY
 */
async function askOpenAiCompatibleBrain(
  openAiCfg: OpenAiFallbackConfig,
  systemPrompt: string,
  userMessage: string,
  actor: { id: string; name: string; role: string; email?: string; isExecutive?: boolean },
  availableDeclarations: any[],
  conversationHistory: ChatHistoryItem[] | undefined,
  modelMode: AiModelMode,
  onProgress?: (event: GeminiProgressEvent) => void
): Promise<{ ok: true; response: GeminiChatResponse } | { ok: false; reason: string }> {
  const model = modelMode === 'deep' ? openAiCfg.deepModel : openAiCfg.fastModel;
  const openAiTools = availableDeclarations.map((d) => ({
    type: 'function',
    function: {
      name: d.name,
      description: d.description,
      parameters: convertSchemaToJsonSchema(d.parameters || { type: 'object', properties: {} }),
    },
  }));

  const messages: Array<Record<string, any>> = [{ role: 'system', content: systemPrompt }];
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    for (const item of conversationHistory.slice(-16)) {
      if (!item.text?.trim()) continue;
      messages.push({
        role: item.role === 'model' ? 'assistant' : 'user',
        content:
          item.role === 'model' && item.toolsSummary
            ? `[บริบทข้อมูลรอบก่อน: ${item.toolsSummary}]\n${item.text}`
            : item.text,
      });
    }
  }
  messages.push({ role: 'user', content: userMessage });

  const toolsUsed: string[] = [];
  const guideLinks: SuggestedLink[] = [];
  const queryTraces: QueryTraceItem[] = [];
  let pendingAdminAction: PendingAdminAction | null = null;
  let hadSqlErrorBefore = false;

  try {
    onProgress?.({
      type: 'status',
      message: `🔄 กำลังเชื่อมต่อสมองสำรอง (${model})...`,
    });

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), modelMode === 'deep' ? 28000 : 18000);

      const res = await fetch(`${openAiCfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiCfg.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          tools: openAiTools,
          tool_choice: 'auto',
          temperature: modelMode === 'deep' ? 0.25 : 0.35,
          max_tokens: modelMode === 'deep' ? 3072 : 2048,
        }),
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        console.warn(`OpenAI-compatible ${model} HTTP ${res.status}:`, errBody.slice(0, 200));
        return { ok: false, reason: `OPENAI_HTTP_${res.status}` };
      }

      const data = await res.json();
      const msg = data?.choices?.[0]?.message;
      if (!msg) return { ok: false, reason: 'OPENAI_EMPTY_RESPONSE' };

      const toolCalls: any[] = Array.isArray(msg.tool_calls) ? msg.tool_calls : [];
      if (toolCalls.length > 0) {
        messages.push({
          role: 'assistant',
          content: msg.content || null,
          tool_calls: toolCalls,
        });

        for (const tc of toolCalls) {
          const fnName = tc?.function?.name;
          if (!fnName) continue;
          let fnArgs: Record<string, any> = {};
          try {
            fnArgs = tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
          } catch {
            fnArgs = {};
          }

          if (!toolsUsed.includes(fnName)) toolsUsed.push(fnName);
          const label = CHATBOT_TOOL_LABELS[fnName] || fnName;
          onProgress?.({
            type: 'status',
            tool: fnName,
            message: `กำลังตรวจสอบ: ${label}...`,
          });

          const tStart = Date.now();
          let result: any;
          try {
            if (isAdminWriteTool(fnName)) {
              const proposed = await proposeAdminAction(fnName, fnArgs, actor);
              if (proposed.pendingAction) pendingAdminAction = proposed.pendingAction;
              result = proposed;
              queryTraces.push({
                tool: fnName,
                label,
                durationMs: Date.now() - tStart,
                status: 'ok',
              });
            } else {
              result = await executeChatbotTool(fnName, fnArgs, actor);
              if (fnName === 'run_rbac_analytics_query') {
                const isOk = Boolean(result?.ok);
                const isDenied = Boolean(result?.authorized === false || result?.denied);
                if (!isOk && !isDenied) hadSqlErrorBefore = true;
                queryTraces.push({
                  tool: fnName,
                  label,
                  intentSummary: result?.intentSummary || fnArgs.intentSummary,
                  sql: result?.executedSql || fnArgs.sql,
                  rowCount: typeof result?.rowCount === 'number' ? result.rowCount : undefined,
                  durationMs: typeof result?.durationMs === 'number' ? result.durationMs : Date.now() - tStart,
                  rbacTier: result?.rbacTier,
                  status: isDenied ? 'denied' : isOk ? (hadSqlErrorBefore ? 'repaired' : 'ok') : 'error',
                  error: !isOk ? result?.error : undefined,
                });
              } else {
                queryTraces.push({
                  tool: fnName,
                  label,
                  durationMs: Date.now() - tStart,
                  status: result?.authorized === false ? 'denied' : 'ok',
                  error: result?.authorized === false ? result?.error : undefined,
                });
              }
              if (fnName === 'search_system_guide' && Array.isArray(result?.guides)) {
                for (const g of result.guides) {
                  if (g?.route && g?.title && !guideLinks.some((l) => l.href === g.route)) {
                    guideLinks.push({ label: g.title, href: g.route });
                  }
                }
              }
            }
          } catch (toolErr: any) {
            result = { error: toolErr?.message || 'tool error' };
            queryTraces.push({
              tool: fnName,
              label,
              durationMs: Date.now() - tStart,
              status: 'error',
              error: result.error,
            });
          }

          messages.push({
            role: 'tool',
            tool_call_id: tc.id,
            content: JSON.stringify(result),
          });
        }
        continue;
      }

      const rawText = typeof msg.content === 'string' ? msg.content.trim() : '';
      if (rawText) {
        const { cleanText, quickReplies } = extractFollowUps(rawText);
        const mergedLinks = [...deriveSuggestedLinks(toolsUsed, actor.role)];
        for (const gl of guideLinks) {
          if (!mergedLinks.some((l) => l.href === gl.href)) mergedLinks.push(gl);
        }

        return {
          ok: true,
          response: {
            success: true,
            replyText: cleanText,
            source: toolsUsed.length > 0 ? 'OPENAI_TOOLS' : 'OPENAI_LLM',
            providerUsed: 'OPENAI_COMPATIBLE',
            modelUsed: model,
            toolsUsed: toolsUsed.length > 0 ? toolsUsed : undefined,
            toolsSummary: summarizeTracesDigest(queryTraces),
            queryTraces: queryTraces.length > 0 ? queryTraces : undefined,
            suggestedLinks: mergedLinks.length > 0 ? mergedLinks.slice(0, 3) : undefined,
            pendingAdminAction,
            quickReplies,
          },
        };
      }
      break;
    }
    return { ok: false, reason: 'OPENAI_MAX_ROUNDS' };
  } catch (err: any) {
    return {
      ok: false,
      reason: err?.name === 'AbortError' ? 'OPENAI_TIMEOUT' : 'OPENAI_FETCH_ERROR',
    };
  }
}

/**
 * เรียกใช้ Google Gemini (พร้อม OpenAI Fallback) + Hybrid Function Calling + Self-Repair SQL
 */
export async function askGeminiLabBrain(
  userMessage: string,
  currentUser: any,
  systemContext?: UserScopedSystemContext,
  conversationHistory?: ChatHistoryItem[],
  options?: {
    modelMode?: AiModelMode;
    pendingAdminAction?: PendingAdminAction | null;
    onProgress?: (event: GeminiProgressEvent) => void;
  }
): Promise<GeminiChatResponse> {
  const role = (currentUser?.role || 'USER').toUpperCase();
  const isExecutive = Boolean(currentUser?.isExecutive);
  const userName = currentUser?.name || 'ผู้ใช้งาน';
  const apiKey = getGeminiApiKey();
  const openAiCfg = getOpenAiFallbackConfig();
  const requestedMode: AiModelMode =
    options?.modelMode === 'deep' || options?.modelMode === 'fast' || options?.modelMode === 'auto'
      ? options.modelMode
      : 'auto';
  const effectiveMode = resolveEffectiveModelMode(requestedMode, userMessage, {
    hasPendingAction: Boolean(options?.pendingAdminAction),
    role,
    historyLength: conversationHistory?.length,
  });
  const onProgress = options?.onProgress;

  const actor = {
    id: currentUser?.id || 'guest-user',
    name: userName,
    role,
    email: currentUser?.email,
    isExecutive,
    approvalScopes: currentUser?.approvalScopes ?? null,
  };

  const roleActionDeclarations = getActionDeclarationsForActor(actor);
  const availableDeclarations = [...CHATBOT_TOOL_DECLARATIONS, ...roleActionDeclarations];

  const systemPrompt = buildSystemPrompt(
    userName,
    role,
    isExecutive,
    roleActionDeclarations.length > 0,
    systemContext,
    options?.pendingAdminAction
  );

  let lastFailureReason = 'NO_API_KEY';

  if (apiKey) {
    const candidateModels = effectiveMode === 'deep' ? DEEP_MODELS : FAST_MODELS;
    lastFailureReason = 'GEMINI_MODEL_UNAVAILABLE';

    for (const cfg of candidateModels) {
      try {
        onProgress?.({
          type: 'status',
          message:
            effectiveMode === 'deep'
              ? requestedMode === 'auto'
                ? '✨ โหมดอัตโนมัติเลือกคิดวิเคราะห์เชิงลึก...'
                : '🧠 กำลังวิเคราะห์ข้อมูลเชิงลึก...'
              : '⚡ กำลังคิดและวิเคราะห์คำถาม...',
        });

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent?key=${apiKey}`;
        const contents: any[] = buildInitialContents(userMessage, conversationHistory);
        const toolsUsed: string[] = [];
        const guideLinks: SuggestedLink[] = [];
        const queryTraces: QueryTraceItem[] = [];
        let pendingAdminAction: PendingAdminAction | null = null;
        let hadSqlErrorInTurn = false;

        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          const controller = new AbortController();
          const timeoutMs = effectiveMode === 'deep' ? 30000 : 18000;
          const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

          const generationConfig: Record<string, any> = {
            temperature: effectiveMode === 'deep' ? 0.22 : 0.35,
            maxOutputTokens: effectiveMode === 'deep' ? 3072 : 2048,
          };
          if (cfg.thinkingBudget) {
            generationConfig.thinkingConfig = { thinkingBudget: cfg.thinkingBudget };
          }

          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents,
              systemInstruction: { parts: [{ text: systemPrompt }] },
              tools: [{ functionDeclarations: availableDeclarations }],
              toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
              generationConfig,
            }),
          });

          clearTimeout(timeoutId);

          if (!res.ok) {
            const errBody = await res.text().catch(() => '');
            lastFailureReason = `GEMINI_HTTP_${res.status}`;
            console.warn(`Gemini model ${cfg.model} HTTP ${res.status}:`, errBody.slice(0, 200));
            break;
          }

          const data = await res.json();
          const candidateParts: any[] = data?.candidates?.[0]?.content?.parts || [];
          if (candidateParts.length === 0) break;

          const functionCalls = candidateParts.filter((p) => p.functionCall && p.functionCall.name);
          if (functionCalls.length > 0) {
            contents.push({ role: 'model', parts: candidateParts });

            const functionResponses = await Promise.all(
              functionCalls.map(async (part) => {
                const fc = part.functionCall;
                if (!toolsUsed.includes(fc.name)) toolsUsed.push(fc.name);

                const label = CHATBOT_TOOL_LABELS[fc.name] || fc.name;
                onProgress?.({
                  type: 'status',
                  tool: fc.name,
                  message:
                    fc.name === 'run_rbac_analytics_query' && fc.args?.intentSummary
                      ? `📊 ${fc.args.intentSummary}...`
                      : `กำลังตรวจสอบ: ${label}...`,
                });

                const tStart = Date.now();
                let result: any;
                try {
                  if (isAdminWriteTool(fc.name)) {
                    const proposed = await proposeAdminAction(fc.name, fc.args, actor);
                    if (proposed.pendingAction) {
                      pendingAdminAction = proposed.pendingAction;
                    }
                    result = proposed;
                    queryTraces.push({
                      tool: fc.name,
                      label,
                      durationMs: Date.now() - tStart,
                      status: 'ok',
                    });
                  } else {
                    result = await executeChatbotTool(fc.name, fc.args, actor);
                    if (fc.name === 'run_rbac_analytics_query') {
                      const isOk = Boolean(result?.ok);
                      const isDenied = Boolean(result?.authorized === false || result?.denied);
                      if (!isOk && !isDenied) hadSqlErrorInTurn = true;
                      queryTraces.push({
                        tool: fc.name,
                        label,
                        intentSummary: result?.intentSummary || fc.args?.intentSummary,
                        sql: result?.executedSql || fc.args?.sql,
                        rowCount: typeof result?.rowCount === 'number' ? result.rowCount : undefined,
                        durationMs: typeof result?.durationMs === 'number' ? result.durationMs : Date.now() - tStart,
                        rbacTier: result?.rbacTier,
                        status: isDenied ? 'denied' : isOk ? (hadSqlErrorInTurn ? 'repaired' : 'ok') : 'error',
                        error: !isOk ? result?.error : undefined,
                      });
                    } else {
                      queryTraces.push({
                        tool: fc.name,
                        label,
                        durationMs: Date.now() - tStart,
                        status: result?.authorized === false ? 'denied' : 'ok',
                        error: result?.authorized === false ? result?.error : undefined,
                      });
                    }

                    if (fc.name === 'search_system_guide' && Array.isArray(result?.guides)) {
                      for (const g of result.guides) {
                        if (g?.route && g?.title && !guideLinks.some((l) => l.href === g.route)) {
                          guideLinks.push({ label: g.title, href: g.route });
                        }
                      }
                    }
                  }
                } catch (toolErr: any) {
                  console.error(`Tool ${fc.name} error:`, toolErr);
                  result = { error: `ไม่สามารถดึงข้อมูลจาก ${fc.name} ได้: ${toolErr?.message || 'unknown error'}` };
                  queryTraces.push({
                    tool: fc.name,
                    label,
                    durationMs: Date.now() - tStart,
                    status: 'error',
                    error: result.error,
                  });
                }

                return {
                  functionResponse: {
                    name: fc.name,
                    response: { result },
                  },
                };
              })
            );

            contents.push({ role: 'user', parts: functionResponses });
            continue;
          }

          const rawTextParts = candidateParts
            .filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .filter(Boolean)
            .join('\n')
            .trim();

          if (rawTextParts) {
            const { cleanText, quickReplies } = extractFollowUps(rawTextParts);
            const mergedLinks = [...deriveSuggestedLinks(toolsUsed, role)];
            for (const gl of guideLinks) {
              if (!mergedLinks.some((l) => l.href === gl.href)) {
                mergedLinks.push(gl);
              }
            }

            return {
              success: true,
              replyText: cleanText,
              source: toolsUsed.length > 0 ? 'GEMINI_TOOLS' : 'GEMINI_LLM',
              providerUsed: 'GEMINI',
              modelUsed: cfg.model,
              routedMode: effectiveMode,
              toolsUsed: toolsUsed.length > 0 ? toolsUsed : undefined,
              toolsSummary: summarizeTracesDigest(queryTraces),
              queryTraces: queryTraces.length > 0 ? queryTraces : undefined,
              suggestedLinks: mergedLinks.length > 0 ? mergedLinks.slice(0, 3) : undefined,
              pendingAdminAction,
              quickReplies,
            };
          }
          break;
        }
      } catch (err: any) {
        lastFailureReason = err?.name === 'AbortError' ? 'GEMINI_TIMEOUT' : 'GEMINI_FETCH_ERROR';
        console.warn(`Gemini model ${cfg.model} failed or timed out:`, err?.message || err);
      }
    }
  }

  // ลองเชื่อมต่อ OpenAI-Compatible Provider สำรองหากมี OPENAI_API_KEY
  if (openAiCfg) {
    const oaRes = await askOpenAiCompatibleBrain(
      openAiCfg,
      systemPrompt,
      userMessage,
      actor,
      availableDeclarations,
      conversationHistory,
      effectiveMode,
      onProgress
    );
    if (oaRes.ok) {
      return { ...oaRes.response, routedMode: effectiveMode };
    }
    lastFailureReason = apiKey ? `${lastFailureReason}+${oaRes.reason}` : oaRes.reason;
  }

  return runFallbackKnowledge(userMessage, role, userName, systemContext, lastFailureReason);
}

export interface AiProviderDiagnosticsReport {
  checkedAt: string;
  hasGeminiKey: boolean;
  hasOpenAiFallback: boolean;
  gemini: {
    configured: boolean;
    ok: boolean;
    model: string;
    latencyMs?: number;
    status?: number;
    errorDetail?: string;
  };
  openAiFallback: {
    configured: boolean;
    ok: boolean;
    model?: string;
    baseUrl?: string;
    latencyMs?: number;
    status?: number;
    errorDetail?: string;
  };
  sqlSandbox: {
    ok: boolean;
    latencyMs: number;
    roomsCount?: number;
    errorDetail?: string;
  };
}

/**
 * ทดสอบการเชื่อมต่อ AI Provider และ RBAC SQL Sandbox แบบสด (สำหรับแอดมิน)
 */
export async function runAiProviderDiagnostics(actor: {
  id: string;
  name: string;
  role: string;
}): Promise<AiProviderDiagnosticsReport> {
  const checkedAt = new Date().toISOString();
  const geminiKey = getGeminiApiKey();
  const openAiCfg = getOpenAiFallbackConfig();
  const primaryModel = FAST_MODELS[0].model;

  // 1. ทดสอบ Gemini Ping
  const geminiResult: AiProviderDiagnosticsReport['gemini'] = {
    configured: Boolean(geminiKey),
    ok: false,
    model: primaryModel,
  };

  if (geminiKey) {
    const gStart = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${primaryModel}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
            generationConfig: { maxOutputTokens: 16, temperature: 0 },
          }),
        }
      );
      clearTimeout(timeoutId);
      geminiResult.latencyMs = Date.now() - gStart;
      geminiResult.status = res.status;
      if (res.ok) {
        geminiResult.ok = true;
      } else {
        const body = await res.text().catch(() => '');
        geminiResult.errorDetail = `HTTP ${res.status}: ${body.slice(0, 160)}`;
      }
    } catch (err: any) {
      geminiResult.latencyMs = Date.now() - gStart;
      geminiResult.errorDetail = err?.name === 'AbortError' ? 'TIMEOUT (>8s)' : String(err?.message || err).slice(0, 160);
    }
  } else {
    geminiResult.errorDetail = 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Environment Variables';
  }

  // 2. ทดสอบ OpenAI-Compatible Fallback (ถ้าตั้งค่า)
  const openAiResult: AiProviderDiagnosticsReport['openAiFallback'] = {
    configured: Boolean(openAiCfg),
    ok: false,
    model: openAiCfg?.fastModel,
    baseUrl: openAiCfg?.baseUrl,
  };

  if (openAiCfg) {
    const oStart = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${openAiCfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiCfg.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: openAiCfg.fastModel,
          messages: [{ role: 'user', content: 'Reply with OK' }],
          max_tokens: 16,
          temperature: 0,
        }),
      });
      clearTimeout(timeoutId);
      openAiResult.latencyMs = Date.now() - oStart;
      openAiResult.status = res.status;
      if (res.ok) {
        openAiResult.ok = true;
      } else {
        const body = await res.text().catch(() => '');
        openAiResult.errorDetail = `HTTP ${res.status}: ${body.slice(0, 160)}`;
      }
    } catch (err: any) {
      openAiResult.latencyMs = Date.now() - oStart;
      openAiResult.errorDetail = err?.name === 'AbortError' ? 'TIMEOUT (>8s)' : String(err?.message || err).slice(0, 160);
    }
  }

  // 3. ทดสอบ Read-Only SQL Sandbox Self-Test
  const sqlTest = await executeSafeRbacAnalyticsSql(
    'SELECT COUNT(*)::int AS "rooms" FROM "PracticeRoom"',
    'Diagnostics Read-Only SQL Sandbox Test',
    { id: actor.id, name: actor.name, role: actor.role }
  );

  return {
    checkedAt,
    hasGeminiKey: Boolean(geminiKey),
    hasOpenAiFallback: Boolean(openAiCfg),
    gemini: geminiResult,
    openAiFallback: openAiResult,
    sqlSandbox: {
      ok: sqlTest.ok,
      latencyMs: sqlTest.durationMs,
      roomsCount: typeof sqlTest.rows?.[0]?.rooms === 'number' ? sqlTest.rows[0].rooms : undefined,
      errorDetail: sqlTest.error,
    },
  };
}
