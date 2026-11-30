import { getBangkokParts } from './date-time-utils';
import {
  MaintenanceAttachment,
  MaintenanceAttachmentCategory,
  inferAttachmentCategory,
} from './maintenance-attachments';

export interface KuDriveConfig {
  origin: string;
  shareToken: string;
  shareUrl: string;
  password: string | null;
  rootSubFolder: string;
}

interface KuDriveSession {
  origin: string;
  shareToken: string;
  cookieHeader: string;
  requestToken: string;
  folderName: string | null;
  sharePermissions: number | null;
}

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

export function getKuDriveConfig(): KuDriveConfig | null {
  const rawUrl = readRuntimeEnv('KU_DRIVE_SHARE_URL');
  if (!rawUrl) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const tokenMatch = parsed.pathname.match(/\/s\/([a-zA-Z0-9_-]+)/);
    if (!tokenMatch || !tokenMatch[1]) return null;

    const shareToken = tokenMatch[1];
    const origin = parsed.origin;
    const password = readRuntimeEnv('KU_DRIVE_SHARE_PASSWORD');
    const rootSubFolder = (readRuntimeEnv('KU_DRIVE_SUBFOLDER') || 'การแจ้งซ่อมบำรุง')
      .replace(/^\/+|\/+$/g, '')
      .trim();

    return {
      origin,
      shareToken,
      shareUrl: `${origin}/index.php/s/${shareToken}`,
      password: password || null,
      rootSubFolder,
    };
  } catch {
    return null;
  }
}

function extractCookiePairs(headers: Headers): Map<string, string> {
  const map = new Map<string, string>();
  const rawList =
    typeof (headers as any).getSetCookie === 'function'
      ? ((headers as any).getSetCookie() as string[])
      : [headers.get('set-cookie')].filter((v): v is string => Boolean(v));

  for (const raw of rawList) {
    const firstPart = raw.split(';')[0]?.trim();
    if (!firstPart) continue;
    const eqIdx = firstPart.indexOf('=');
    if (eqIdx <= 0) continue;
    const name = firstPart.slice(0, eqIdx).trim();
    const val = firstPart.slice(eqIdx + 1).trim();
    if (name) map.set(name, val);
  }
  return map;
}

function serializeCookieMap(map: Map<string, string>): string {
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function decodeInitialStateString(html: string, stateId: string): string | null {
  const re = new RegExp(`id="initial-state-${stateId}"\\s+value="([^"]+)"`, 'i');
  const m = html.match(re);
  if (!m?.[1]) return null;
  try {
    const raw = Buffer.from(m[1], 'base64').toString('utf8');
    const parsed = JSON.parse(raw);
    return typeof parsed === 'string' ? parsed : String(parsed);
  } catch {
    return null;
  }
}

function decodeInitialStateNumber(html: string, stateId: string): number | null {
  const val = decodeInitialStateString(html, stateId);
  if (val === null) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function extractRequestToken(html: string): string {
  return (
    html.match(/data-requesttoken="([^"]+)"/i)?.[1] ||
    html.match(/name="requesttoken"\s+value="([^"]+)"/i)?.[1] ||
    ''
  );
}

/**
 * เปิด Session กับ KU Drive (Nextcloud Public Share) รองรับทั้งแบบไม่มีรหัสและมีรหัสผ่าน
 */
async function openKuDriveSession(cfg: KuDriveConfig): Promise<KuDriveSession> {
  const res1 = await fetch(cfg.shareUrl, { redirect: 'follow' });
  if (!res1.ok) {
    throw new Error(`ไม่สามารถเข้าถึงลิงก์แชร์ KU Drive ได้ (HTTP ${res1.status})`);
  }

  const cookieMap = extractCookiePairs(res1.headers);
  let html = await res1.text();
  let reqToken = extractRequestToken(html);

  // If redirected to password authentication page
  if (res1.url.includes('/authenticate/showshare') || html.includes('id="password-input-form"')) {
    if (!cfg.password) {
      throw new Error(
        'ลิงก์แชร์ KU Drive มีการตั้งรหัสผ่าน กรุณาระบุ KU_DRIVE_SHARE_PASSWORD หรือปลดรหัสผ่านของลิงก์แชร์'
      );
    }

    const form = new URLSearchParams({
      password: cfg.password,
      requesttoken: reqToken,
      sharingToken: cfg.shareToken,
      sharingType: '3',
    });

    const authRes = await fetch(res1.url, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: serializeCookieMap(cookieMap),
      },
      body: form.toString(),
    });

    for (const [k, v] of extractCookiePairs(authRes.headers)) {
      cookieMap.set(k, v);
    }

    if (authRes.status !== 302 && authRes.status !== 303) {
      throw new Error('รหัสผ่าน KU Drive ไม่ถูกต้องหรือหมดอายุ');
    }

    const nextLoc = authRes.headers.get('location') || cfg.shareUrl;
    const unlockedUrl = new URL(nextLoc, cfg.origin).toString();
    const resUnlocked = await fetch(unlockedUrl, {
      headers: { Cookie: serializeCookieMap(cookieMap) },
    });
    for (const [k, v] of extractCookiePairs(resUnlocked.headers)) {
      cookieMap.set(k, v);
    }
    html = await resUnlocked.text();
    reqToken = extractRequestToken(html);
  }

  const folderName = decodeInitialStateString(html, 'files_sharing-filename');
  const sharePermissions = decodeInitialStateNumber(html, 'files_sharing-sharePermissions');

  return {
    origin: cfg.origin,
    shareToken: cfg.shareToken,
    cookieHeader: serializeCookieMap(cookieMap),
    requestToken: reqToken,
    folderName,
    sharePermissions,
  };
}

function encodeDavPath(segments: string[]): string {
  return segments
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

async function ensureKuDriveFolders(session: KuDriveSession, folders: string[]): Promise<void> {
  const davBase = `${session.origin}/public.php/dav/files/${encodeURIComponent(session.shareToken)}`;
  const built: string[] = [];

  for (const folder of folders) {
    if (!folder) continue;
    built.push(folder);
    const url = `${davBase}/${encodeDavPath(built)}`;
    const res = await fetch(url, {
      method: 'MKCOL',
      headers: {
        Cookie: session.cookieHeader,
        requesttoken: session.requestToken,
        'X-Requested-With': 'XMLHttpRequest',
      },
    });
    // 201 = Created, 405 = Already exists (both are success)
    if (res.status !== 201 && res.status !== 405) {
      throw new Error(`ไม่สามารถสร้างโฟลเดอร์ย่อย "${built.join('/')}" ใน KU Drive ได้ (HTTP ${res.status})`);
    }
  }
}

function buildSafeKuDriveFileName(originalName: string, assetCode?: string): {
  fileName: string;
  monthFolder: string;
} {
  const bkk = getBangkokParts(new Date());
  const thaiYear = bkk.year + 543;
  const dateStamp = `${thaiYear}${String(bkk.month).padStart(2, '0')}${String(bkk.day).padStart(2, '0')}`;
  const timeStamp = `${String(bkk.hours).padStart(2, '0')}${String(bkk.minutes).padStart(2, '0')}${String(bkk.seconds).padStart(2, '0')}`;
  const monthFolder = `${thaiYear}-${String(bkk.month).padStart(2, '0')}`;

  const cleanAsset = (assetCode || 'REPAIR')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32);

  const baseNameOnly = originalName.replace(/^.*[\\/]/, '').trim() || 'evidence';
  const lastDot = baseNameOnly.lastIndexOf('.');
  const rawStem = lastDot > 0 ? baseNameOnly.slice(0, lastDot) : baseNameOnly;
  const rawExt = lastDot > 0 ? baseNameOnly.slice(lastDot).toLowerCase() : '';

  const safeStem =
    rawStem
      .replace(/[^\wก-๙.-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'evidence';
  const safeExt = rawExt.replace(/[^.a-z0-9]/g, '').slice(0, 12);

  return {
    fileName: `${dateStamp}_${timeStamp}_${cleanAsset}_${safeStem}${safeExt}`,
    monthFolder,
  };
}

/**
 * ตรวจสอบความถูกต้องของ relative path ป้องกัน Path Traversal
 */
export function validateKuDriveRelativePath(rawPath: string): string[] | null {
  const trimmed = (rawPath || '').trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed || trimmed.length > 400 || trimmed.includes('\0') || trimmed.includes('\\')) {
    return null;
  }
  const segments = trimmed.split('/').filter(Boolean);
  if (segments.length === 0 || segments.length > 6) return null;
  for (const seg of segments) {
    if (seg === '.' || seg === '..' || seg.includes('..')) return null;
  }
  return segments;
}

/**
 * อัปโหลดไฟล์รายงานหรือรูปหลักฐานการแจ้งซ่อมขึ้น KU Drive (Nextcloud WebDAV)
 */
export async function uploadFileToKuDrive(input: {
  buffer: Uint8Array;
  fileName: string;
  mimeType: string;
  assetCode?: string;
  category?: MaintenanceAttachmentCategory;
  uploadedBy?: string;
}): Promise<MaintenanceAttachment> {
  const cfg = getKuDriveConfig();
  if (!cfg) {
    const err = new Error('ยังไม่ได้ตั้งค่า KU_DRIVE_SHARE_URL');
    (err as any).code = 'DRIVE_NOT_CONFIGURED';
    throw err;
  }

  const session = await openKuDriveSession(cfg);
  const { fileName, monthFolder } = buildSafeKuDriveFileName(input.fileName, input.assetCode);
  const folders = [cfg.rootSubFolder, monthFolder].filter(Boolean);

  await ensureKuDriveFolders(session, folders);

  const relativeSegments = [...folders, fileName];
  const relativePath = relativeSegments.join('/');
  const folderPath = `/${folders.join('/')}`;

  const davUrl = `${session.origin}/public.php/dav/files/${encodeURIComponent(
    session.shareToken
  )}/${encodeDavPath(relativeSegments)}`;

  const putRes = await fetch(davUrl, {
    method: 'PUT',
    headers: {
      Cookie: session.cookieHeader,
      requesttoken: session.requestToken,
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': input.mimeType || 'application/octet-stream',
    },
    body: Buffer.from(input.buffer),
  });

  if (putRes.status !== 201 && putRes.status !== 204 && putRes.status !== 200) {
    throw new Error(
      `อัปโหลดไฟล์ไปยัง KU Drive ไม่สำเร็จ (HTTP ${putRes.status}) กรุณาตรวจสอบสิทธิ์แชร์ว่าเป็น "Allow upload and editing"`
    );
  }

  const category = inferAttachmentCategory(input.mimeType, input.fileName, input.category);
  const encodedRelPath = encodeURIComponent(relativePath);

  return {
    id: `kudrive_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: input.fileName,
    mimeType: input.mimeType || 'application/octet-stream',
    size: input.buffer.byteLength,
    url: `${cfg.shareUrl}?dir=${encodeURIComponent(folderPath)}`,
    previewUrl: `/api/maintenance/attachments/file?path=${encodedRelPath}`,
    downloadUrl: `/api/maintenance/attachments/file?path=${encodedRelPath}&download=1`,
    driveFileId: relativePath,
    storage: 'KU_DRIVE',
    category,
    uploadedAt: new Date().toISOString(),
    uploadedBy: input.uploadedBy,
  };
}

/**
 * ดึงไฟล์จาก KU Drive ฝั่งเซิร์ฟเวอร์เพื่อสตรีมพรีวิว/ดาวน์โหลดอย่างปลอดภัย
 */
export async function fetchFileFromKuDrive(rawRelativePath: string): Promise<{
  buffer: Uint8Array;
  contentType: string;
  fileName: string;
}> {
  const cfg = getKuDriveConfig();
  if (!cfg) {
    throw new Error('ระบบยังไม่ได้ตั้งค่า KU Drive');
  }

  const segments = validateKuDriveRelativePath(rawRelativePath);
  if (!segments) {
    throw new Error('เส้นทางไฟล์ไม่ถูกต้อง');
  }

  const session = await openKuDriveSession(cfg);
  const davUrl = `${session.origin}/public.php/dav/files/${encodeURIComponent(
    session.shareToken
  )}/${encodeDavPath(segments)}`;

  const res = await fetch(davUrl, {
    method: 'GET',
    headers: {
      Cookie: session.cookieHeader,
      requesttoken: session.requestToken,
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

  if (!res.ok) {
    const err = new Error(res.status === 404 ? 'ไม่พบไฟล์บน KU Drive' : `ไม่สามารถดึงไฟล์จาก KU Drive ได้ (HTTP ${res.status})`);
    (err as any).status = res.status;
    throw err;
  }

  const arrayBuffer = await res.arrayBuffer();
  const rawCt = (res.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim().toLowerCase();
  const fileName = segments[segments.length - 1] || 'attachment';

  // Prevent stored XSS by never serving active web documents inline
  const safeContentType =
    rawCt.includes('html') || rawCt.includes('svg') || rawCt.includes('javascript') || rawCt.includes('xml')
      ? 'application/octet-stream'
      : rawCt;

  return {
    buffer: new Uint8Array(arrayBuffer),
    contentType: safeContentType,
    fileName,
  };
}

/**
 * ทดสอบการเชื่อมต่อ KU Drive (ตรวจสอบโฟลเดอร์ สิทธิ์อัปโหลด และพื้นที่คงเหลือ)
 */
export async function testKuDriveConnection(): Promise<{
  ok: boolean;
  folderName?: string;
  quotaAvailableGb?: number;
  message: string;
}> {
  const cfg = getKuDriveConfig();
  if (!cfg) {
    return { ok: false, message: 'ยังไม่ได้ตั้งค่า KU_DRIVE_SHARE_URL' };
  }

  try {
    const session = await openKuDriveSession(cfg);
    const davUrl = `${session.origin}/public.php/dav/files/${encodeURIComponent(session.shareToken)}/`;

    const propRes = await fetch(davUrl, {
      method: 'PROPFIND',
      headers: {
        Cookie: session.cookieHeader,
        requesttoken: session.requestToken,
        Depth: '0',
        'X-Requested-With': 'XMLHttpRequest',
      },
    });

    if (propRes.status !== 207) {
      return {
        ok: false,
        message: `เชื่อมต่อลิงก์ KU Drive ได้ แต่ WebDAV ตอบกลับ HTTP ${propRes.status}`,
      };
    }

    const xml = await propRes.text();
    const quotaMatch = xml.match(/<d:quota-available-bytes>(\d+)<\/d:quota-available-bytes>/i);
    const quotaAvailableGb = quotaMatch
      ? Math.round((Number(quotaMatch[1]) / (1024 * 1024 * 1024)) * 10) / 10
      : undefined;

    // Nextcloud permission bit 4 = CREATE (upload)
    const canUpload = session.sharePermissions === null || (session.sharePermissions & 4) !== 0;
    if (!canUpload) {
      return {
        ok: false,
        folderName: session.folderName || undefined,
        message: `เชื่อมต่อโฟลเดอร์ "${session.folderName || 'KU Drive'}" ได้ แต่ยังไม่ได้เปิดสิทธิ์อัปโหลด (กรุณาตั้งเป็น Allow upload and editing)`,
      };
    }

    const folderLabel = session.folderName || 'KU Drive';
    const quotaText = quotaAvailableGb !== undefined ? ` (พื้นที่ว่าง ~${quotaAvailableGb} GB)` : '';
    return {
      ok: true,
      folderName: folderLabel,
      quotaAvailableGb,
      message: `เชื่อมต่อ KU Drive สำเร็จ พร้อมอัปโหลดเข้าโฟลเดอร์ "${folderLabel}/${cfg.rootSubFolder}"${quotaText}`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'เชื่อมต่อ KU Drive ไม่สำเร็จ',
    };
  }
}
