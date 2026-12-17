import { NextResponse } from 'next/server';
import { requireActiveActor } from '@/lib/viewer-guard';
import { getGeminiApiKey } from '@/lib/chatbot-gemini';

export const dynamic = 'force-dynamic';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview'];

export async function POST(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const categoryLabel = String(body.categoryLabel || 'วัสดุการแพทย์และเวชภัณฑ์').trim();
    const defaultUnit = String(body.defaultUnit || '').trim();
    const hints = String(body.hints || '').trim();

    if (!name) {
      return NextResponse.json({ error: 'กรุณาระบุชื่อวัสดุก่อนให้ AI ช่วยร่าง TOR' }, { status: 400 });
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ระบบยังไม่ได้ตั้งค่า GEMINI_API_KEY จึงไม่สามารถใช้ AI ช่วยร่างข้อความได้' },
        { status: 503 }
      );
    }

    const prompt = `คุณคือผู้เชี่ยวชาญด้านการจัดซื้อวัสดุการแพทย์ เวชภัณฑ์ และวัสดุฝึกปฏิบัติการทางการพยาบาลของคณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
ช่วยร่าง "คุณลักษณะเฉพาะของวัสดุ (TOR)" ภาษาไทยแบบราชการที่เป็นกลาง (ห้ามระบุยี่ห้อหรือล็อกสเปกเฉพาะยี่ห้อใดยี่ห้อหนึ่ง เพื่อให้ถูกต้องตามระเบียบพัสดุภาครัฐ)

ข้อมูลวัสดุ:
- ชื่อวัสดุ: ${name}
- หมวดหมู่: ${categoryLabel}
${defaultUnit ? `- หน่วยนับที่ขอซื้อ: ${defaultUnit}` : ''}
${hints ? `- รายละเอียดเพิ่มเติมที่ต้องการเน้น: ${hints}` : ''}

แนวทางการเขียน:
1. เขียนเป็นความเรียงทางการ 1 ย่อหน้ากระชับชัดเจน (ความยาวประมาณ 3-6 ประโยค) ตามสไตล์ตารางคุณลักษณะเฉพาะของวัสดุราชการไทย
2. ระบุวัตถุประสงค์การใช้งาน วัสดุที่ผลิต (เช่น เกรดทางการแพทย์ / Medical Grade) มาตรฐานความสะอาด/ปราศจากเชื้อ (หากเกี่ยวข้อง) ขนาด/ปริมาตร/ลักษณะสำคัญ และการบรรจุภัณฑ์ที่เหมาะสม
3. ห้ามใส่หัวข้อ markdown, ห้ามใส่เครื่องหมายดอกจัน (*), ห้ามใส่ชื่อยี่ห้อสินค้า ตอบกลับเฉพาะเนื้อหาคุณลักษณะเฉพาะล้วนๆ พร้อมนำไปวางในตาราง TOR ได้ทันที`;

    let lastErr = '';
    for (const model of MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.35,
                maxOutputTokens: 1200,
              },
            }),
          }
        );

        if (!res.ok) {
          lastErr = await res.text();
          continue;
        }

        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string')
            ?.map((p: { text?: string }) => p.text || '')
            .join('')
            .trim() || '';

        if (text) {
          return NextResponse.json({ specification: text, model });
        }
      } catch (err: any) {
        lastErr = err?.message || 'AI call failed';
      }
    }

    console.error('AI TOR draft failed:', lastErr);
    return NextResponse.json(
      { error: 'ไม่สามารถติดต่อบริการ AI เพื่อร่างคุณลักษณะเฉพาะได้ในขณะนี้' },
      { status: 502 }
    );
  } catch (error) {
    console.error('POST /api/admin/procurement/tor/ai-draft error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการร่างข้อความ TOR' }, { status: 500 });
  }
}
