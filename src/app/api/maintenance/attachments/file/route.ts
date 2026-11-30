import { NextRequest, NextResponse } from 'next/server';
import { fetchFileFromKuDrive } from '@/lib/ku-drive';

export const dynamic = 'force-dynamic';

/**
 * GET /api/maintenance/attachments/file?path=...(&download=1)
 * สตรีมไฟล์ภาพหรือเอกสารรายงานจาก KU Drive มาแสดงผล/ดาวน์โหลดภายในระบบอย่างปลอดภัย
 * (ต้องเข้าสู่ระบบแล้ว — ตรวจสอบ Session Cookie ผ่าน middleware.ts)
 */
export async function GET(req: NextRequest) {
  try {
    const relPath = req.nextUrl.searchParams.get('path') || '';
    const isDownload = req.nextUrl.searchParams.get('download') === '1';

    if (!relPath) {
      return NextResponse.json({ error: 'ไม่พบเส้นทางไฟล์' }, { status: 400 });
    }

    const { buffer, contentType, fileName } = await fetchFileFromKuDrive(relPath);
    const encodedName = encodeURIComponent(fileName);
    const disposition = isDownload ? 'attachment' : 'inline';

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `${disposition}; filename="evidence"; filename*=UTF-8''${encodedName}`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (error: any) {
    const status = error?.status === 404 ? 404 : 500;
    console.error('Failed to stream attachment from KU Drive:', error);
    return NextResponse.json(
      { error: error?.message || 'ไม่สามารถเปิดไฟล์จาก KU Drive ได้' },
      { status }
    );
  }
}
