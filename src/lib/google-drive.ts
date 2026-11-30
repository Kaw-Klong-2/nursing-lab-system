import { getBangkokParts } from './date-time-utils';
import {
  MaintenanceAttachment,
  MaintenanceAttachmentCategory,
  inferAttachmentCategory,
  isImageMimeOrName,
} from './maintenance-attachments';
import {
  getKuDriveConfig,
  testKuDriveConnection,
  uploadFileToKuDrive,
} from './ku-drive';

export type GoogleDriveAuthMode = 'KU_DRIVE' | 'APPS_SCRIPT' | 'OAUTH2' | 'SERVICE_ACCOUNT' | 'NONE';

export interface GoogleDriveConfigStatus {
  configured: boolean;
  mode: GoogleDriveAuthMode;
  providerName: string;
  modeLabel: string;
  folderConfigured: boolean;
  folderIdMasked: string | null;
  publicLinkEnabled: boolean;
  notes: string[];
}

export interface GoogleDriveUploadInput {
  buffer: Uint8Array;
  fileName: string;
  mimeType: string;
  assetCode?: string;
  category?: MaintenanceAttachmentCategory;
  uploadedBy?: string;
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

function getRepairFolderId(): string | null {
  return (
    readRuntimeEnv('GOOGLE_DRIVE_REPAIR_FOLDER_ID') ||
    readRuntimeEnv('GOOGLE_DRIVE_FOLDER_ID') ||
    null
  );
}

function getOAuthCredentials(): {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
} | null {
  const refreshToken = readRuntimeEnv('GOOGLE_DRIVE_REFRESH_TOKEN');
  const clientSecret =
    readRuntimeEnv('GOOGLE_DRIVE_CLIENT_SECRET') || readRuntimeEnv('GOOGLE_CLIENT_SECRET');
  const clientId =
    readRuntimeEnv('GOOGLE_DRIVE_CLIENT_ID') ||
    readRuntimeEnv('GOOGLE_CLIENT_ID') ||
    readRuntimeEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID');

  if (refreshToken && clientSecret && clientId) {
    return { clientId, clientSecret, refreshToken };
  }
  return null;
}

interface ParsedServiceAccount {
  client_email: string;
  private_key: string;
}

function getServiceAccountCredentials(): ParsedServiceAccount | null {
  const raw = readRuntimeEnv('GOOGLE_SERVICE_ACCOUNT_KEY');
  if (!raw) return null;

  try {
    let jsonStr = raw;
    if (!raw.startsWith('{')) {
      jsonStr = Buffer.from(raw, 'base64').toString('utf8');
    }
    const parsed = JSON.parse(jsonStr);
    if (
      parsed &&
      typeof parsed.client_email === 'string' &&
      typeof parsed.private_key === 'string'
    ) {
      return {
        client_email: parsed.client_email,
        private_key: parsed.private_key.replace(/\\n/g, '\n'),
      };
    }
  } catch (err) {
    console.warn('[GoogleDrive] Invalid GOOGLE_SERVICE_ACCOUNT_KEY format:', err);
  }
  return null;
}

function getAppsScriptConfig(): { url: string; secret: string | null } | null {
  const url = readRuntimeEnv('GOOGLE_DRIVE_APPS_SCRIPT_URL');
  if (!url || !url.startsWith('https://')) return null;
  const secret = readRuntimeEnv('GOOGLE_DRIVE_APPS_SCRIPT_SECRET');
  return { url, secret };
}

function maskId(id: string | null): string | null {
  if (!id) return null;
  if (id.length <= 10) return `${id.slice(0, 3)}***`;
  return `${id.slice(0, 6)}...${id.slice(-4)}`;
}

/**
 * ตรวจสอบสถานะการตั้งค่า Cloud Drive ของเซิร์ฟเวอร์ (KU Drive หรือ Google Drive — ไม่เปิดเผยค่าความลับ)
 */
export function getGoogleDriveConfigStatus(): GoogleDriveConfigStatus {
  const kuDrive = getKuDriveConfig();
  const folderId = getRepairFolderId();
  const appsScript = getAppsScriptConfig();
  const oauth = getOAuthCredentials();
  const serviceAccount = getServiceAccountCredentials();
  const publicLinkEnabled = readRuntimeEnv('GOOGLE_DRIVE_PUBLIC_LINK') !== 'false';
  const notes: string[] = [];

  if (kuDrive) {
    return {
      configured: true,
      mode: 'KU_DRIVE',
      providerName: 'KU Drive',
      modeLabel: 'KU Drive (Nextcloud WebDAV — มหาวิทยาลัยเกษตรศาสตร์)',
      folderConfigured: true,
      folderIdMasked: `${kuDrive.rootSubFolder} (${maskId(kuDrive.shareToken)})`,
      publicLinkEnabled: true,
      notes: [
        `ไฟล์รายงานและรูปหลักฐานจะถูกอัปโหลดเข้า KU Drive ภายใต้โฟลเดอร์ "${kuDrive.rootSubFolder}/<ปี-เดือน>" อัตโนมัติ`,
        'สามารถเปิดดูพรีวิวรูปภาพและไฟล์ PDF ได้โดยตรงจากในระบบ',
      ],
    };
  }

  if (appsScript) {
    return {
      configured: true,
      mode: 'APPS_SCRIPT',
      providerName: 'Google Drive',
      modeLabel: 'Google Apps Script Bridge (บัญชี Google Drive ของคณะ)',
      folderConfigured: Boolean(folderId),
      folderIdMasked: maskId(folderId),
      publicLinkEnabled,
      notes: folderId
        ? ['ไฟล์จะถูกอัปโหลดเข้าสู่โฟลเดอร์ Google Drive ที่กำหนดและจัดแยกโฟลเดอร์รายเดือนอัตโนมัติ']
        : ['ใช้โฟลเดอร์เริ่มต้นที่กำหนดไว้ใน Google Apps Script'],
    };
  }

  if (oauth) {
    if (!folderId) {
      notes.push('ยังไม่ได้ระบุ GOOGLE_DRIVE_REPAIR_FOLDER_ID ไฟล์จะถูกบันทึกไว้ที่ Root ของ My Drive');
    }
    return {
      configured: true,
      mode: 'OAUTH2',
      providerName: 'Google Drive',
      modeLabel: 'Google Drive API v3 (OAuth 2.0 Refresh Token)',
      folderConfigured: Boolean(folderId),
      folderIdMasked: maskId(folderId),
      publicLinkEnabled,
      notes,
    };
  }

  if (serviceAccount) {
    if (!folderId) {
      notes.push('ต้องกำหนด GOOGLE_DRIVE_REPAIR_FOLDER_ID เป็นโฟลเดอร์ใน Google Shared Drive');
    } else {
      notes.push('โหมด Service Account จำเป็นต้องใช้โฟลเดอร์ใน Shared Drive เพื่อหลีกเลี่ยงโควต้า 0 GB');
    }
    return {
      configured: true,
      mode: 'SERVICE_ACCOUNT',
      providerName: 'Google Drive',
      modeLabel: 'Google Drive API v3 (Service Account)',
      folderConfigured: Boolean(folderId),
      folderIdMasked: maskId(folderId),
      publicLinkEnabled,
      notes,
    };
  }

  return {
    configured: false,
    mode: 'NONE',
    providerName: 'Cloud Drive',
    modeLabel: 'ยังไม่ได้เชื่อมต่อพื้นที่เก็บไฟล์อัตโนมัติ',
    folderConfigured: Boolean(folderId),
    folderIdMasked: maskId(folderId),
    publicLinkEnabled,
    notes: [
      'ตั้งค่า KU_DRIVE_SHARE_URL (KU Drive ของ มก.) หรือ GOOGLE_DRIVE_APPS_SCRIPT_URL (Google Drive) เพื่อเปิดอัปโหลดไฟล์อัตโนมัติ',
      'ระหว่างนี้สามารถวางลิงก์แชร์จาก KU Drive หรือ Google Drive โดยตรงได้ทันที',
    ],
  };
}

function buildSafeDriveFileName(originalName: string, assetCode?: string): {
  driveFileName: string;
  monthSubFolder: string;
} {
  const bkk = getBangkokParts(new Date());
  const thaiYear = bkk.year + 543;
  const dateStamp = `${thaiYear}${String(bkk.month).padStart(2, '0')}${String(bkk.day).padStart(2, '0')}`;
  const timeStamp = `${String(bkk.hours).padStart(2, '0')}${String(bkk.minutes).padStart(2, '0')}${String(bkk.seconds).padStart(2, '0')}`;
  const monthSubFolder = `${thaiYear}-${String(bkk.month).padStart(2, '0')}`;

  const cleanAsset = (assetCode || 'REPAIR')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32);

  // Strip directory segments and unsafe characters, keep Thai + Latin + digits + dot + dash + underscore
  const baseNameOnly = originalName.replace(/^.*[\\/]/, '').trim() || 'evidence';
  const lastDot = baseNameOnly.lastIndexOf('.');
  const rawStem = lastDot > 0 ? baseNameOnly.slice(0, lastDot) : baseNameOnly;
  const rawExt = lastDot > 0 ? baseNameOnly.slice(lastDot).toLowerCase() : '';

  const safeStem = rawStem
    .replace(/[^\wก-๙.-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'evidence';
  const safeExt = rawExt.replace(/[^.a-z0-9]/g, '').slice(0, 12);

  return {
    driveFileName: `${dateStamp}_${timeStamp}_${cleanAsset}_${safeStem}${safeExt}`,
    monthSubFolder,
  };
}

function base64UrlEncode(input: Uint8Array | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const clean = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const bytes = Buffer.from(clean, 'base64');
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

async function getOAuthAccessToken(creds: {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}): Promise<string> {
  const params = new URLSearchParams({
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    refresh_token: creds.refreshToken,
    grant_type: 'refresh_token',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    const detail = data?.error_description || data?.error || `HTTP ${res.status}`;
    throw new Error(`ไม่สามารถขอ Access Token จาก Google OAuth2 ได้ (${detail})`);
  }

  return String(data.access_token);
}

async function getServiceAccountAccessToken(sa: ParsedServiceAccount): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );

  const signingInput = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput)
  );
  const jwt = `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;

  const params = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: jwt,
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    const detail = data?.error_description || data?.error || `HTTP ${res.status}`;
    throw new Error(`ไม่สามารถยืนยันตัวตน Service Account กับ Google ได้ (${detail})`);
  }

  return String(data.access_token);
}

async function uploadViaGoogleDriveApiV3(params: {
  accessToken: string;
  folderId: string | null;
  driveFileName: string;
  originalName: string;
  mimeType: string;
  buffer: Uint8Array;
  category: MaintenanceAttachmentCategory;
  uploadedBy?: string;
  publicLinkEnabled: boolean;
}): Promise<MaintenanceAttachment> {
  const boundary = `lab_drive_boundary_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const metadata: Record<string, unknown> = {
    name: params.driveFileName,
    mimeType: params.mimeType,
  };
  if (params.folderId) {
    metadata.parents = [params.folderId];
  }

  const preamble = Buffer.from(
    `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${params.mimeType}\r\n\r\n`,
    'utf8'
  );
  const epilogue = Buffer.from(`\r\n--${boundary}--`, 'utf8');
  const bodyBuffer = Buffer.concat([preamble, Buffer.from(params.buffer), epilogue]);

  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,mimeType,size,webViewLink,webContentLink,thumbnailLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: bodyBuffer,
    }
  );

  const uploadData = await uploadRes.json().catch(() => ({}));
  if (!uploadRes.ok || !uploadData?.id) {
    const rawMsg =
      uploadData?.error?.message || uploadData?.error_description || `HTTP ${uploadRes.status}`;
    if (String(rawMsg).toLowerCase().includes('storagequotaexceeded') || String(rawMsg).toLowerCase().includes('quota')) {
      throw new Error(
        'Google Service Account ไม่มีพื้นที่จัดเก็บใน My Drive (ต้องใช้ Shared Drive หรือเปลี่ยนไปใช้ Google Apps Script / OAuth2 Refresh Token)'
      );
    }
    throw new Error(`อัปโหลดไฟล์เข้า Google Drive ไม่สำเร็จ: ${rawMsg}`);
  }

  const fileId = String(uploadData.id);

  // Best-effort: enable anyone-with-link reader access so lab staff & teachers can view evidence cleanly
  if (params.publicLinkEnabled) {
    try {
      await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${params.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ role: 'reader', type: 'anyone' }),
        }
      );
    } catch (permErr) {
      console.warn('[GoogleDrive] Non-fatal permission set warning:', permErr);
    }
  }

  const isImg = isImageMimeOrName(params.mimeType, params.originalName);
  return {
    id: fileId,
    name: params.originalName,
    mimeType: params.mimeType,
    size: Number(uploadData.size) || params.buffer.byteLength,
    url: uploadData.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
    previewUrl: isImg
      ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
      : `https://drive.google.com/file/d/${fileId}/preview`,
    downloadUrl:
      uploadData.webContentLink || `https://drive.google.com/uc?export=download&id=${fileId}`,
    driveFileId: fileId,
    storage: 'GOOGLE_DRIVE',
    category: params.category,
    uploadedAt: new Date().toISOString(),
    uploadedBy: params.uploadedBy,
  };
}

async function uploadViaAppsScript(params: {
  url: string;
  secret: string | null;
  folderId: string | null;
  subFolderName: string;
  driveFileName: string;
  originalName: string;
  mimeType: string;
  buffer: Uint8Array;
  category: MaintenanceAttachmentCategory;
  uploadedBy?: string;
  publicLinkEnabled: boolean;
}): Promise<MaintenanceAttachment> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(params.url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'UPLOAD',
        secret: params.secret || '',
        folderId: params.folderId || '',
        subFolderName: params.subFolderName,
        fileName: params.driveFileName,
        mimeType: params.mimeType,
        base64Data: Buffer.from(params.buffer).toString('base64'),
        publicLink: params.publicLinkEnabled,
      }),
    });

    const text = await res.text();
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        `Google Apps Script ส่งข้อมูลกลับมาไม่ถูกต้อง (HTTP ${res.status}) กรุณาตรวจสอบว่าตั้งค่าการเข้าถึง Web App เป็น "Anyone"`
      );
    }

    if (!res.ok || !data?.success || !data?.fileId) {
      throw new Error(data?.error || `Google Apps Script อัปโหลดไม่สำเร็จ (HTTP ${res.status})`);
    }

    const fileId = String(data.fileId);
    const isImg = isImageMimeOrName(params.mimeType, params.originalName);

    return {
      id: fileId,
      name: params.originalName,
      mimeType: params.mimeType,
      size: Number(data.size) || params.buffer.byteLength,
      url: data.url || `https://drive.google.com/file/d/${fileId}/view`,
      previewUrl:
        data.previewUrl ||
        (isImg
          ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
          : `https://drive.google.com/file/d/${fileId}/preview`),
      downloadUrl: data.downloadUrl || `https://drive.google.com/uc?export=download&id=${fileId}`,
      driveFileId: fileId,
      storage: 'GOOGLE_DRIVE',
      category: params.category,
      uploadedAt: new Date().toISOString(),
      uploadedBy: params.uploadedBy,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * อัปโหลดไฟล์รายงานหรือรูปภาพหลักฐานการแจ้งซ่อมเข้าสู่ Google Drive
 */
export async function uploadMaintenanceFileToGoogleDrive(
  input: GoogleDriveUploadInput
): Promise<MaintenanceAttachment> {
  const status = getGoogleDriveConfigStatus();
  if (!status.configured) {
    const err = new Error('ระบบยังไม่ได้ตั้งค่าการเชื่อมต่อพื้นที่เก็บไฟล์ (KU Drive / Google Drive)');
    (err as any).code = 'DRIVE_NOT_CONFIGURED';
    throw err;
  }

  if (status.mode === 'KU_DRIVE') {
    return uploadFileToKuDrive(input);
  }

  const folderId = getRepairFolderId();
  const { driveFileName, monthSubFolder } = buildSafeDriveFileName(input.fileName, input.assetCode);
  const category = inferAttachmentCategory(input.mimeType, input.fileName, input.category);

  if (status.mode === 'APPS_SCRIPT') {
    const cfg = getAppsScriptConfig()!;
    return uploadViaAppsScript({
      url: cfg.url,
      secret: cfg.secret,
      folderId,
      subFolderName: monthSubFolder,
      driveFileName,
      originalName: input.fileName,
      mimeType: input.mimeType,
      buffer: input.buffer,
      category,
      uploadedBy: input.uploadedBy,
      publicLinkEnabled: status.publicLinkEnabled,
    });
  }

  if (status.mode === 'OAUTH2') {
    const oauth = getOAuthCredentials()!;
    const accessToken = await getOAuthAccessToken(oauth);
    return uploadViaGoogleDriveApiV3({
      accessToken,
      folderId,
      driveFileName,
      originalName: input.fileName,
      mimeType: input.mimeType,
      buffer: input.buffer,
      category,
      uploadedBy: input.uploadedBy,
      publicLinkEnabled: status.publicLinkEnabled,
    });
  }

  const sa = getServiceAccountCredentials()!;
  const accessToken = await getServiceAccountAccessToken(sa);
  return uploadViaGoogleDriveApiV3({
    accessToken,
    folderId,
    driveFileName,
    originalName: input.fileName,
    mimeType: input.mimeType,
    buffer: input.buffer,
    category,
    uploadedBy: input.uploadedBy,
    publicLinkEnabled: status.publicLinkEnabled,
  });
}

/**
 * ทดสอบการเชื่อมต่อ Google Drive สำหรับผู้ดูแลระบบ
 */
export async function testGoogleDriveConnection(): Promise<{
  ok: boolean;
  mode: GoogleDriveAuthMode;
  message: string;
  folderName?: string;
}> {
  const status = getGoogleDriveConfigStatus();
  if (!status.configured) {
    return {
      ok: false,
      mode: 'NONE',
      message: 'ยังไม่ได้ตั้งค่าตัวแปรสภาพแวดล้อมสำหรับ Google Drive บนเซิร์ฟเวอร์',
    };
  }

  const folderId = getRepairFolderId();

  try {
    if (status.mode === 'KU_DRIVE') {
      const kuRes = await testKuDriveConnection();
      return {
        ok: kuRes.ok,
        mode: 'KU_DRIVE',
        message: kuRes.message,
        folderName: kuRes.folderName,
      };
    }

    if (status.mode === 'APPS_SCRIPT') {
      const cfg = getAppsScriptConfig()!;
      const res = await fetch(cfg.url, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'PING',
          secret: cfg.secret || '',
          folderId: folderId || '',
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        return {
          ok: false,
          mode: 'APPS_SCRIPT',
          message: data?.error || `เชื่อมต่อ Google Apps Script ไม่สำเร็จ (HTTP ${res.status})`,
        };
      }
      return {
        ok: true,
        mode: 'APPS_SCRIPT',
        message: 'เชื่อมต่อ Google Drive ผ่าน Apps Script สำเร็จพร้อมใช้งาน',
        folderName: data.folderName || undefined,
      };
    }

    const accessToken =
      status.mode === 'OAUTH2'
        ? await getOAuthAccessToken(getOAuthCredentials()!)
        : await getServiceAccountAccessToken(getServiceAccountCredentials()!);

    if (folderId) {
      const folderRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?supportsAllDrives=true&fields=id,name,mimeType`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const folderData = await folderRes.json().catch(() => ({}));
      if (!folderRes.ok || !folderData?.id) {
        return {
          ok: false,
          mode: status.mode,
          message: `ยืนยันตัวตนผ่านแล้ว แต่เข้าถึงโฟลเดอร์ไม่ได้: ${folderData?.error?.message || `HTTP ${folderRes.status}`}`,
        };
      }
      return {
        ok: true,
        mode: status.mode,
        message: `เชื่อมต่อ Google Drive สำเร็จ พร้อมอัปโหลดเข้าโฟลเดอร์ "${folderData.name}"`,
        folderName: folderData.name,
      };
    }

    return {
      ok: true,
      mode: status.mode,
      message: 'ยืนยันตัวตนกับ Google Drive API สำเร็จ (ยังไม่ระบุโฟลเดอร์ปลายทาง จะเก็บที่ Root)',
    };
  } catch (err: any) {
    return {
      ok: false,
      mode: status.mode,
      message: err?.message || 'เกิดข้อผิดพลาดระหว่างทดสอบการเชื่อมต่อ Google Drive',
    };
  }
}
