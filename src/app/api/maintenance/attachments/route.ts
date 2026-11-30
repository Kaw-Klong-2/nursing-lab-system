import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionFromRequest } from '@/lib/session';
import { isViewerUser, VIEWER_FORBIDDEN_MESSAGE } from '@/lib/viewer-guard';
import {
  getGoogleDriveConfigStatus,
  testGoogleDriveConnection,
  uploadMaintenanceFileToGoogleDrive,
} from '@/lib/google-drive';
import {
  MaintenanceAttachmentCategory,
  validateMaintenanceFileMeta,
} from '@/lib/maintenance-attachments';

export const dynamic = 'force-dynamic';

// Simple per-IP sliding window rate limiter (prevents spam on public QR upload endpoint)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_UPLOADS = 15;
const uploadRateMap = new Map<string, number[]>();

function checkUploadRateLimit(ipKey: string): boolean {
  const now = Date.now();
  const prev = uploadRateMap.get(ipKey) || [];
  const recent = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_UPLOADS) {
    uploadRateMap.set(ipKey, recent);
    return false;
  }
  recent.push(now);
  uploadRateMap.set(ipKey, recent);
  if (uploadRateMap.size > 500) {
    // Periodic cleanup of stale keys
    for (const [k, timestamps] of uploadRateMap.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        uploadRateMap.delete(k);
      }
    }
  }
  return true;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

/**
 * GET /api/maintenance/attachments
 * ตรวจสอบสถานะการเชื่อมต่อ Google Drive (ไม่เปิดเผยค่าความลับ)
 */
export async function GET() {
  try {
    const status = getGoogleDriveConfigStatus();
    return NextResponse.json(status);
  } catch (error) {
    console.error('Failed to read Google Drive status:', error);
    return NextResponse.json(
      { error: 'ไม่สามารถตรวจสอบสถานะการเชื่อมต่อ Google Drive ได้' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/maintenance/attachments
 * 1) JSON { action: 'TEST' } — ทดสอบการเชื่อมต่อ Google Drive (เฉพาะ ADMIN / OFFICER)
 * 2) multipart/form-data — อัปโหลดไฟล์รายงานหรือรูปภาพหลักฐานการแจ้งซ่อมขึ้น Google Drive
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (session?.role === 'VIEWER') {
      return NextResponse.json({ error: VIEWER_FORBIDDEN_MESSAGE }, { status: 403 });
    }

    const contentType = req.headers.get('content-type') || '';

    // Action: TEST connection (Staff only)
    if (contentType.includes('application/json')) {
      const body = await req.json().catch(() => ({}));
      if (body?.action === 'TEST') {
        if (!session || !['ADMIN', 'OFFICER'].includes(session.role)) {
          return NextResponse.json(
            { error: 'เฉพาะเจ้าหน้าที่หรือผู้ดูแลระบบเท่านั้นที่สามารถทดสอบการเชื่อมต่อได้' },
            { status: 403 }
          );
        }
        const testResult = await testGoogleDriveConnection();
        return NextResponse.json(testResult, { status: testResult.ok ? 200 : 400 });
      }
      return NextResponse.json({ error: 'คำสั่งไม่ถูกต้อง' }, { status: 400 });
    }

    // File Upload via multipart/form-data
    const clientIp = getClientIp(req);
    if (!checkUploadRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'มีการอัปโหลดไฟล์บ่อยเกินกำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้ง' },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const assetId = String(formData.get('assetId') || '').trim();
    const assetCode = String(formData.get('assetCode') || '').trim();
    const uploadedBy = String(formData.get('uploadedBy') || '').trim();
    const rawCategory = String(formData.get('category') || '').trim().toUpperCase();
    const userId = String(formData.get('userId') || '').trim();

    if (userId && (await isViewerUser(userId))) {
      return NextResponse.json({ error: VIEWER_FORBIDDEN_MESSAGE }, { status: 403 });
    }

    if (!file) {
      return NextResponse.json({ error: 'ไม่พบไฟล์ที่ต้องการอัปโหลด' }, { status: 400 });
    }

    // Security boundary: if unauthenticated (public QR reporter), require an existing EquipmentAsset
    let resolvedAssetCode = assetCode;
    if (!session) {
      if (!assetId && !assetCode) {
        return NextResponse.json(
          { error: 'กรุณาระบุครุภัณฑ์ก่อนอัปโหลดไฟล์หลักฐานการแจ้งซ่อม' },
          { status: 400 }
        );
      }
      const existingAsset = await prisma.equipmentAsset.findFirst({
        where: assetId ? { id: assetId } : { assetCode },
        select: { id: true, assetCode: true },
      });
      if (!existingAsset) {
        return NextResponse.json(
          { error: 'ไม่พบข้อมูลครุภัณฑ์ในระบบ ไม่สามารถอัปโหลดไฟล์ได้' },
          { status: 404 }
        );
      }
      resolvedAssetCode = existingAsset.assetCode;
    } else if (!resolvedAssetCode && assetId) {
      const existingAsset = await prisma.equipmentAsset.findUnique({
        where: { id: assetId },
        select: { assetCode: true },
      });
      if (existingAsset) {
        resolvedAssetCode = existingAsset.assetCode;
      }
    }

    const validationError = validateMaintenanceFileMeta(file.name, file.type, file.size);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const driveStatus = getGoogleDriveConfigStatus();
    if (!driveStatus.configured) {
      return NextResponse.json(
        {
          error:
            'ระบบยังไม่ได้เชื่อมต่อ Google Drive อัตโนมัติ กรุณาแจ้งผู้ดูแลระบบตั้งค่า หรือเลือกแนบเป็น "ลิงก์ Google Drive" แทน',
          code: 'DRIVE_NOT_CONFIGURED',
        },
        { status: 503 }
      );
    }

    const category: MaintenanceAttachmentCategory | undefined =
      rawCategory === 'PHOTO' ||
      rawCategory === 'REPORT' ||
      rawCategory === 'RECEIPT' ||
      rawCategory === 'OTHER'
        ? (rawCategory as MaintenanceAttachmentCategory)
        : undefined;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const attachment = await uploadMaintenanceFileToGoogleDrive({
      buffer,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      assetCode: resolvedAssetCode || 'REPAIR',
      category,
      uploadedBy: uploadedBy || undefined,
    });

    return NextResponse.json({ success: true, attachment }, { status: 201 });
  } catch (error: any) {
    console.error('Maintenance attachment upload failed:', error);
    const code = error?.code || 'UPLOAD_FAILED';
    const status = code === 'DRIVE_NOT_CONFIGURED' ? 503 : 500;
    return NextResponse.json(
      {
        error: error?.message || 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์ไปยัง Google Drive',
        code,
      },
      { status }
    );
  }
}
