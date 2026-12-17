import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/session';
import { getGeminiApiKey } from '@/lib/chatbot-gemini';
import {
  getGoogleDriveConfigStatus,
  uploadMaintenanceFileToGoogleDrive,
} from '@/lib/google-drive';
import { MaintenanceAttachment } from '@/lib/maintenance-attachments';

export const dynamic = 'force-dynamic';

const MAX_PARSE_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const PARSE_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

const ALLOWED_PARSE_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function normalizeDateToIso(raw: unknown): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Already YYYY-MM-DD (convert Buddhist year if >= 2400)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    let year = Number(isoMatch[1]);
    if (year >= 2400) year -= 543;
    const month = String(Number(isoMatch[2])).padStart(2, '0');
    const day = String(Number(isoMatch[3])).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // DD/MM/YYYY (Thai or Gregorian)
  const slashMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (slashMatch) {
    let year = Number(slashMatch[3]);
    if (year >= 2400) year -= 543;
    const month = String(Number(slashMatch[2])).padStart(2, '0');
    const day = String(Number(slashMatch[1])).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return '';
}

function scoreAssetMatch(
  asset: {
    id: string;
    assetCode: string;
    govAssetCode: string | null;
    serialNumber: string | null;
    brand: string | null;
    model: string | null;
    item: { name: string; code: string };
  },
  hints: {
    assetCodeHint: string;
    serialNumberHint: string;
    assetNameHint: string;
    repairShop: string;
  }
): number {
  let score = 0;
  const code = (asset.assetCode || '').toLowerCase();
  const gov = (asset.govAssetCode || '').toLowerCase();
  const sn = (asset.serialNumber || '').toLowerCase();
  const name = (asset.item?.name || '').toLowerCase();
  const brand = (asset.brand || '').toLowerCase();
  const model = (asset.model || '').toLowerCase();

  const hCode = hints.assetCodeHint.toLowerCase().trim();
  const hSn = hints.serialNumberHint.toLowerCase().trim();
  const hName = hints.assetNameHint.toLowerCase().trim();
  const hShop = hints.repairShop.toLowerCase().trim();

  if (hCode && (code === hCode || gov === hCode)) score += 100;
  else if (hCode && (code.includes(hCode) || gov.includes(hCode) || model.includes(hCode))) score += 50;

  if (hSn && sn && (sn === hSn || sn.includes(hSn))) score += 90;

  if (hName) {
    const tokens = hName
      .split(/[\s,()\/\-]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);
    for (const token of tokens) {
      if (name.includes(token)) score += 20;
      if (model.includes(token) || brand.includes(token)) score += 10;
    }
  }

  if (hShop && brand && (hShop.includes(brand) || brand.includes(hShop.split(' ')[0] || ''))) {
    score += 10;
  }

  return score;
}

/**
 * POST /api/maintenance/parse-service-record
 * ใช้ Gemini AI อ่านใบงานซ่อม (PDF หรือรูปภาพ) แล้วแยกข้อมูลสำคัญออกมาเป็น JSON สำหรับกรอกฟอร์มอัตโนมัติ
 * พร้อมอัปโหลดไฟล์ขึ้น KU Drive / Google Drive ให้ในขั้นตอนเดียว (เมื่อ autoUpload = 'true')
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || !['ADMIN', 'OFFICER'].includes(session.role)) {
      return NextResponse.json(
        { error: 'เฉพาะผู้ดูแลระบบหรือเจ้าหน้าที่ห้องปฏิบัติการเท่านั้นที่สามารถใช้งาน AI อ่านใบงานซ่อมได้' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const autoUpload = String(formData.get('autoUpload') || 'true') === 'true';
    const uploadedBy = String(formData.get('uploadedBy') || '').trim();

    if (!file) {
      return NextResponse.json({ error: 'กรุณาเลือกไฟล์ PDF หรือรูปภาพใบงานซ่อม' }, { status: 400 });
    }

    const lowerName = file.name.toLowerCase();
    const mimeType =
      file.type ||
      (lowerName.endsWith('.pdf')
        ? 'application/pdf'
        : lowerName.endsWith('.png')
          ? 'image/png'
          : lowerName.endsWith('.webp')
            ? 'image/webp'
            : 'image/jpeg');

    if (!ALLOWED_PARSE_MIMES.has(mimeType.toLowerCase())) {
      return NextResponse.json(
        { error: 'AI อ่านใบงานซ่อมรองรับเฉพาะไฟล์ PDF, JPG, PNG และ WebP เท่านั้น' },
        { status: 400 }
      );
    }

    if (file.size > MAX_PARSE_FILE_BYTES) {
      return NextResponse.json(
        { error: 'ขนาดไฟล์เกิน 8 MB กรุณาลดขนาดไฟล์ก่อนให้ AI อ่าน' },
        { status: 400 }
      );
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ ไม่สามารถใช้ AI อ่านใบงานได้' },
        { status: 503 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);
    const base64Data = Buffer.from(buffer).toString('base64');

    const prompt = `คุณคือผู้ช่วยอ่านใบงานซ่อมบำรุงครุภัณฑ์ (Service Record / ใบส่งซ่อม / ใบเสร็จซ่อม) ของคณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
จงอ่านเอกสารที่แนบมาและส่งคืนผลลัพธ์เป็น JSON Object เท่านั้น (ห้ามใส่ markdown code fence) ตามโครงสร้างต่อไปนี้:
{
  "serviceRecordNo": "เลขที่ใบงานหรือ Service Record No. (ถ้าไม่มีใส่ค่าว่าง)",
  "serviceType": "REPAIR หรือ INSPECTION หรือ PART_REPLACEMENT",
  "status": "COMPLETED (ถ้าเอกสารระบุวันปิดงานหรือแก้ไขเสร็จแล้ว) หรือ UNDER_REPAIR หรือ CANNOT_REPAIR",
  "reportedDate": "YYYY-MM-DD (แปลงปี พ.ศ. เป็น ค.ศ. เสมอ เช่น 25/11/2569 -> 2026-11-25, ถ้าไม่มีใส่ค่าว่าง)",
  "sentDate": "YYYY-MM-DD (วันที่รับงาน/ส่งซ่อม แปลงเป็น ค.ศ., ถ้าไม่มีใส่ค่าว่าง)",
  "completedDate": "YYYY-MM-DD (วันที่ปิดงาน/ส่งคืน แปลงเป็น ค.ศ., ถ้าไม่มีใส่ค่าว่าง)",
  "repairShop": "ชื่อบริษัทผู้ให้บริการหรือศูนย์ซ่อม",
  "technicianName": "ชื่อช่างผู้ซ่อมหรือ Technical Specialist",
  "issue": "อาการชำรุด / ปัญหาที่แจ้งซ่อม (ภาษาไทยชัดเจน)",
  "diagnosis": "สาเหตุที่ตรวจพบ (Cause / Diagnosis)",
  "technicianNote": "สรุปผลการแก้ไข / การดำเนินการซ่อม (Conclusion)",
  "recommendation": "คำแนะนำหลังการซ่อม (Recommendation)",
  "warrantyStatus": "IN_WARRANTY หรือ FREE_SERVICE หรือ OUT_OF_WARRANTY (ถ้าไม่ชัดเจนใส่ค่าว่าง)",
  "repairCost": 0,
  "partsUsed": [
    { "name": "ชื่ออะไหล่ที่เปลี่ยนหรือระบุใน Detail", "partNo": "รหัสอะไหล่ถ้ามี", "qty": 1, "cost": 0 }
  ],
  "assetNameHint": "ชื่อครุภัณฑ์/เครื่องมือที่ซ่อมในเอกสาร",
  "assetCodeHint": "รหัสครุภัณฑ์หรือ Item Code ในเอกสาร",
  "serialNumberHint": "Serial Number ในเอกสารถ้ามี"
}
หมายเหตุสำคัญ:
- แปลงวันที่ พ.ศ. เป็น ค.ศ. ให้ถูกต้องเสมอ (ลบ 543 เช่น 2569 -> 2026)
- ใช้คำว่า "นิสิต" เสมอหากมีการกล่าวถึงผู้เรียน
- หากช่องใดไม่มีข้อมูลในเอกสารให้ใส่ค่าว่าง "" หรือ [] หรือ 0 ตามชนิดข้อมูล อย่าเดาข้อมูลที่ไม่มีจริง`;

    let parsedJson: any = null;
    let lastErr = '';

    for (const model of PARSE_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    { text: prompt },
                    { inlineData: { mimeType, data: base64Data } },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.1,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastErr = data?.error?.message || `HTTP ${res.status}`;
          continue;
        }

        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p: any) => p?.text || '')
            .join('')
            .trim() || '';

        if (!text) {
          lastErr = 'Empty Gemini response';
          continue;
        }

        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        parsedJson = JSON.parse(cleaned);
        break;
      } catch (err: any) {
        lastErr = err?.message || 'Gemini parse error';
      }
    }

    if (!parsedJson || typeof parsedJson !== 'object') {
      return NextResponse.json(
        { error: `ไม่สามารถอ่านข้อมูลจากเอกสารได้ (${lastErr || 'AI ตอบกลับไม่สมบูรณ์'})` },
        { status: 502 }
      );
    }

    const extracted = {
      serviceRecordNo: String(parsedJson.serviceRecordNo || '').trim(),
      serviceType: ['REPAIR', 'INSPECTION', 'PART_REPLACEMENT'].includes(parsedJson.serviceType)
        ? parsedJson.serviceType
        : 'REPAIR',
      status: ['UNDER_REPAIR', 'COMPLETED', 'CANNOT_REPAIR'].includes(parsedJson.status)
        ? parsedJson.status
        : parsedJson.completedDate
          ? 'COMPLETED'
          : 'UNDER_REPAIR',
      reportedDate: normalizeDateToIso(parsedJson.reportedDate),
      sentDate: normalizeDateToIso(parsedJson.sentDate) || normalizeDateToIso(parsedJson.reportedDate),
      completedDate: normalizeDateToIso(parsedJson.completedDate),
      repairShop: String(parsedJson.repairShop || '').trim(),
      technicianName: String(parsedJson.technicianName || '').trim(),
      issue: String(parsedJson.issue || '').trim(),
      diagnosis: String(parsedJson.diagnosis || '').trim(),
      technicianNote: String(parsedJson.technicianNote || '').trim(),
      recommendation: String(parsedJson.recommendation || '').trim(),
      warrantyStatus: ['IN_WARRANTY', 'OUT_OF_WARRANTY', 'FREE_SERVICE'].includes(parsedJson.warrantyStatus)
        ? parsedJson.warrantyStatus
        : '',
      repairCost: Number(parsedJson.repairCost) > 0 ? Number(parsedJson.repairCost) : 0,
      partsUsed: Array.isArray(parsedJson.partsUsed)
        ? parsedJson.partsUsed
            .filter((p: any) => p && typeof p.name === 'string' && p.name.trim())
            .map((p: any) => ({
              name: String(p.name).trim(),
              partNo: p.partNo ? String(p.partNo).trim() : '',
              qty: Number(p.qty) > 0 ? Math.round(Number(p.qty)) : 1,
              cost: Number(p.cost) >= 0 ? Number(p.cost) : 0,
            }))
        : [],
      assetNameHint: String(parsedJson.assetNameHint || '').trim(),
      assetCodeHint: String(parsedJson.assetCodeHint || '').trim(),
      serialNumberHint: String(parsedJson.serialNumberHint || '').trim(),
    };

    // Attempt automatic match against EquipmentAsset in database
    let matchedAsset: { id: string; assetCode: string; name: string } | null = null;
    if (extracted.assetNameHint || extracted.assetCodeHint || extracted.serialNumberHint) {
      const assets = await prisma.equipmentAsset.findMany({
        select: {
          id: true,
          assetCode: true,
          govAssetCode: true,
          serialNumber: true,
          brand: true,
          model: true,
          item: { select: { name: true, code: true } },
        },
        take: 400,
      });

      let bestScore = 0;
      let bestAsset: (typeof assets)[number] | null = null;
      for (const a of assets) {
        const s = scoreAssetMatch(a, {
          assetCodeHint: extracted.assetCodeHint,
          serialNumberHint: extracted.serialNumberHint,
          assetNameHint: extracted.assetNameHint,
          repairShop: extracted.repairShop,
        });
        if (s > bestScore) {
          bestScore = s;
          bestAsset = a;
        }
      }

      if (bestAsset && bestScore >= 20) {
        matchedAsset = {
          id: bestAsset.id,
          assetCode: bestAsset.assetCode,
          name: bestAsset.item.name,
        };
      }
    }

    // Optionally upload the scanned Service Record directly into KU Drive / Google Drive in one step!
    let attachment: MaintenanceAttachment | null = null;
    let uploadWarning: string | null = null;

    if (autoUpload && getGoogleDriveConfigStatus().configured) {
      try {
        attachment = await uploadMaintenanceFileToGoogleDrive({
          buffer,
          fileName: file.name,
          mimeType,
          assetCode: matchedAsset?.assetCode || extracted.assetCodeHint || 'SERVICE_RECORD',
          category: extracted.status === 'COMPLETED' ? 'RECEIPT' : 'REPORT',
          uploadedBy: uploadedBy || undefined,
        });
      } catch (uploadErr: any) {
        uploadWarning = uploadErr?.message || 'อ่านใบงานสำเร็จ แต่ไม่สามารถอัปโหลดไฟล์แนบอัตโนมัติได้';
      }
    }

    return NextResponse.json({
      success: true,
      extracted,
      matchedAsset,
      attachment,
      uploadWarning,
    });
  } catch (error: any) {
    console.error('AI service record parse failed:', error);
    return NextResponse.json(
      { error: error?.message || 'เกิดข้อผิดพลาดในการให้ AI อ่านใบงานซ่อม' },
      { status: 500 }
    );
  }
}
