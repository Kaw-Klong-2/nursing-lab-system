import { extractGoogleDriveFileId } from './image-helper';

export type MaintenanceAttachmentCategory = 'PHOTO' | 'REPORT' | 'RECEIPT' | 'OTHER';
export type MaintenanceAttachmentStorage =
  | 'KU_DRIVE'
  | 'KU_DRIVE_LINK'
  | 'GOOGLE_DRIVE'
  | 'GOOGLE_DRIVE_LINK'
  | 'LEGACY';

export interface MaintenanceAttachment {
  id: string;
  name: string;
  mimeType: string;
  size?: number;
  url: string;
  previewUrl?: string;
  downloadUrl?: string;
  driveFileId?: string;
  storage: MaintenanceAttachmentStorage;
  category?: MaintenanceAttachmentCategory;
  uploadedAt: string;
  uploadedBy?: string;
}

export const MAX_MAINTENANCE_ATTACHMENTS = 5;
export const MAX_MAINTENANCE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB hard cap
export const SERVERLESS_RECOMMENDED_FILE_BYTES = 4 * 1024 * 1024; // 4 MB safe for Vercel serverless body limit

export const ALLOWED_MAINTENANCE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.heic',
  '.heif',
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
] as const;

export const ALLOWED_MAINTENANCE_MIME_TYPES = new Set<string>([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
]);

export const MAINTENANCE_FILE_INPUT_ACCEPT =
  'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt';

export function isImageMimeOrName(mimeType?: string, name?: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  if (mime.startsWith('image/')) return true;
  const lower = (name || '').toLowerCase();
  return /\.(jpg|jpeg|png|webp|gif|heic|heif)$/i.test(lower);
}

export function isPdfMimeOrName(mimeType?: string, name?: string): boolean {
  const mime = (mimeType || '').toLowerCase();
  if (mime === 'application/pdf') return true;
  const lower = (name || '').toLowerCase();
  return lower.endsWith('.pdf');
}

export function inferAttachmentCategory(
  mimeType?: string,
  name?: string,
  preferred?: MaintenanceAttachmentCategory
): MaintenanceAttachmentCategory {
  if (preferred) return preferred;
  if (isImageMimeOrName(mimeType, name)) return 'PHOTO';
  return 'REPORT';
}

export function formatAttachmentSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getFileExtension(fileName: string): string {
  const clean = fileName.trim().toLowerCase();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === clean.length - 1) return '';
  return clean.slice(lastDot);
}

export function validateMaintenanceFileMeta(fileName: string, mimeType: string, size: number): string | null {
  if (!fileName || !fileName.trim()) {
    return 'ไม่พบชื่อไฟล์';
  }
  if (size <= 0) {
    return 'ไฟล์มีขนาดว่างเปล่า ไม่สามารถอัปโหลดได้';
  }
  if (size > MAX_MAINTENANCE_FILE_BYTES) {
    return `ขนาดไฟล์เกินกำหนด (สูงสุดไม่เกิน ${Math.round(MAX_MAINTENANCE_FILE_BYTES / (1024 * 1024))} MB)`;
  }

  const ext = getFileExtension(fileName);
  const normalizedMime = (mimeType || '').toLowerCase().trim();
  const hasAllowedExt = ext
    ? (ALLOWED_MAINTENANCE_EXTENSIONS as readonly string[]).includes(ext)
    : false;
  const hasAllowedMime = normalizedMime ? ALLOWED_MAINTENANCE_MIME_TYPES.has(normalizedMime) : false;

  if (!hasAllowedExt && !hasAllowedMime) {
    return 'รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP, HEIC) และไฟล์เอกสารรายงาน (PDF, Word, Excel, PowerPoint, TXT)';
  }

  return null;
}

/**
 * ตรวจสอบและแปลงลิงก์ KU Drive หรือ Google Drive / Google Docs ที่ผู้ใช้คัดลอกมาวาง
 */
export function parseGoogleDriveShareLink(
  rawUrl: string,
  customName?: string,
  category: MaintenanceAttachmentCategory = 'REPORT',
  uploadedBy?: string
): { ok: true; attachment: MaintenanceAttachment } | { ok: false; error: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'กรุณาวางลิงก์ KU Drive หรือ Google Drive' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return { ok: false, error: 'รูปแบบ URL ไม่ถูกต้อง กรุณาวางลิงก์ที่ขึ้นต้นด้วย https://' };
  }

  if (parsedUrl.protocol !== 'https:') {
    return { ok: false, error: 'รองรับเฉพาะลิงก์ HTTPS ของ KU Drive หรือ Google Drive เท่านั้น' };
  }

  const host = parsedUrl.hostname.toLowerCase();
  const isKuDriveHost = host === 'kudrive.ku.ac.th' || host.endsWith('.kudrive.ku.ac.th');
  const isGoogleDriveHost =
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    host.endsWith('.drive.google.com');

  if (!isKuDriveHost && !isGoogleDriveHost) {
    return {
      ok: false,
      error:
        'กรุณาวางลิงก์จาก KU Drive (kudrive.ku.ac.th) หรือ Google Drive (drive.google.com / docs.google.com) เท่านั้น',
    };
  }

  if (isKuDriveHost) {
    const tokenMatch = parsedUrl.pathname.match(/\/s\/([a-zA-Z0-9_-]+)/);
    const cleanName = (customName || '').trim() || 'ไฟล์หลักฐานบน KU Drive';
    return {
      ok: true,
      attachment: {
        id: `kudrive_link_${tokenMatch?.[1] || Date.now()}`,
        name: cleanName.slice(0, 180),
        mimeType: category === 'PHOTO' ? 'image/jpeg' : 'application/pdf',
        url: trimmed,
        previewUrl: trimmed,
        driveFileId: tokenMatch?.[1] || undefined,
        storage: 'KU_DRIVE_LINK',
        category,
        uploadedAt: new Date().toISOString(),
        uploadedBy: uploadedBy?.trim() || undefined,
      },
    };
  }

  const fileId = extractGoogleDriveFileId(trimmed);
  const cleanName =
    (customName || '').trim() ||
    (fileId ? `ไฟล์หลักฐาน Google Drive (${fileId.slice(0, 8)})` : 'เอกสารหลักฐานบน Google Drive');

  const isDocOrSheet = host === 'docs.google.com';
  const canonicalUrl =
    fileId && !isDocOrSheet ? `https://drive.google.com/file/d/${fileId}/view` : trimmed;
  const previewUrl =
    fileId && !isDocOrSheet
      ? category === 'PHOTO'
        ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`
        : `https://drive.google.com/file/d/${fileId}/preview`
      : trimmed;
  const downloadUrl =
    fileId && !isDocOrSheet ? `https://drive.google.com/uc?export=download&id=${fileId}` : undefined;

  return {
    ok: true,
    attachment: {
      id: fileId || `gdrive_${Date.now()}`,
      name: cleanName.slice(0, 180),
      mimeType: category === 'PHOTO' ? 'image/jpeg' : 'application/pdf',
      url: canonicalUrl,
      previewUrl,
      downloadUrl,
      driveFileId: fileId || undefined,
      storage: 'GOOGLE_DRIVE_LINK',
      category,
      uploadedAt: new Date().toISOString(),
      uploadedBy: uploadedBy?.trim() || undefined,
    },
  };
}

function isSafeAttachmentUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('https://')) return true;
  if (trimmed.startsWith('/api/maintenance/attachments/file?')) return true;
  if (trimmed.startsWith('/uploads/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  return false;
}

/**
 * ทำความสะอาดและตรวจสอบรายการไฟล์แนบก่อนบันทึกลงฐานข้อมูล
 */
export function sanitizeAttachmentsForStorage(raw: unknown): MaintenanceAttachment[] {
  if (!Array.isArray(raw)) return [];

  const result: MaintenanceAttachment[] = [];
  const seenUrls = new Set<string>();

  for (const entry of raw) {
    if (result.length >= MAX_MAINTENANCE_ATTACHMENTS) break;
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;

    const url = typeof obj.url === 'string' ? obj.url.trim() : '';
    if (!isSafeAttachmentUrl(url) || seenUrls.has(url)) continue;
    seenUrls.add(url);

    const previewUrl =
      typeof obj.previewUrl === 'string' && isSafeAttachmentUrl(obj.previewUrl)
        ? obj.previewUrl.trim()
        : undefined;
    const downloadUrl =
      typeof obj.downloadUrl === 'string' &&
      (obj.downloadUrl.trim().startsWith('https://') ||
        obj.downloadUrl.trim().startsWith('/api/maintenance/attachments/file?'))
        ? obj.downloadUrl.trim()
        : undefined;

    const name =
      typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim().slice(0, 180)
        : 'ไฟล์แนบแจ้งซ่อม';
    const mimeType =
      typeof obj.mimeType === 'string' && obj.mimeType.trim()
        ? obj.mimeType.trim().slice(0, 120)
        : 'application/octet-stream';
    const driveFileId =
      typeof obj.driveFileId === 'string' && obj.driveFileId.trim()
        ? obj.driveFileId.trim().slice(0, 128)
        : extractGoogleDriveFileId(url) || undefined;

    const rawStorage = typeof obj.storage === 'string' ? obj.storage : '';
    const storage: MaintenanceAttachmentStorage =
      rawStorage === 'KU_DRIVE' ||
      rawStorage === 'KU_DRIVE_LINK' ||
      rawStorage === 'GOOGLE_DRIVE' ||
      rawStorage === 'GOOGLE_DRIVE_LINK' ||
      rawStorage === 'LEGACY'
        ? rawStorage
        : url.includes('kudrive.ku.ac.th')
          ? 'KU_DRIVE_LINK'
          : driveFileId
            ? 'GOOGLE_DRIVE_LINK'
            : 'LEGACY';

    const rawCategory = typeof obj.category === 'string' ? obj.category : '';
    const category: MaintenanceAttachmentCategory =
      rawCategory === 'PHOTO' ||
      rawCategory === 'REPORT' ||
      rawCategory === 'RECEIPT' ||
      rawCategory === 'OTHER'
        ? rawCategory
        : inferAttachmentCategory(mimeType, name);

    const size =
      typeof obj.size === 'number' && Number.isFinite(obj.size) && obj.size > 0
        ? Math.round(obj.size)
        : undefined;

    const id =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim().slice(0, 128)
        : driveFileId || `att_${Date.now()}_${result.length}`;

    const uploadedAt =
      typeof obj.uploadedAt === 'string' && obj.uploadedAt.trim()
        ? obj.uploadedAt.trim()
        : new Date().toISOString();

    const uploadedBy =
      typeof obj.uploadedBy === 'string' && obj.uploadedBy.trim()
        ? obj.uploadedBy.trim().slice(0, 100)
        : undefined;

    result.push({
      id,
      name,
      mimeType,
      size,
      url,
      previewUrl,
      downloadUrl,
      driveFileId,
      storage,
      category,
      uploadedAt,
      uploadedBy,
    });
  }

  return result;
}

/**
 * รวมรายการไฟล์แนบจากฟิลด์ JSON `attachments` และฟิลด์เก่า `photoUrl` เพื่อรองรับข้อมูลย้อนหลัง 100%
 */
export function normalizeMaintenanceAttachments(
  attachments: unknown,
  legacyPhotoUrl?: string | null
): MaintenanceAttachment[] {
  const list = sanitizeAttachmentsForStorage(attachments);

  if (legacyPhotoUrl && typeof legacyPhotoUrl === 'string' && isSafeAttachmentUrl(legacyPhotoUrl)) {
    const trimmed = legacyPhotoUrl.trim();
    const legacyDriveId = extractGoogleDriveFileId(trimmed);
    const alreadyExists = list.some(
      (a) =>
        a.url === trimmed ||
        a.previewUrl === trimmed ||
        (legacyDriveId && a.driveFileId && a.driveFileId === legacyDriveId)
    );

    if (!alreadyExists) {
      list.unshift({
        id: legacyDriveId || 'legacy_photo',
        name: legacyDriveId ? 'รูปภาพหลักฐาน (Google Drive)' : 'ภาพถ่ายจุดที่ชำรุด',
        mimeType: 'image/jpeg',
        url: legacyDriveId ? `https://drive.google.com/file/d/${legacyDriveId}/view` : trimmed,
        previewUrl: legacyDriveId
          ? `https://drive.google.com/thumbnail?id=${legacyDriveId}&sz=w1200`
          : trimmed,
        downloadUrl: legacyDriveId
          ? `https://drive.google.com/uc?export=download&id=${legacyDriveId}`
          : undefined,
        driveFileId: legacyDriveId || undefined,
        storage: legacyDriveId ? 'GOOGLE_DRIVE' : 'LEGACY',
        category: 'PHOTO',
        uploadedAt: '',
      });
    }
  }

  return list;
}

/**
 * ดึง URL รูปภาพหลักสำหรับบันทึกในฟิลด์ photoUrl เดิม (Backward compatibility)
 */
export function extractPrimaryPhotoUrl(
  attachments: MaintenanceAttachment[],
  fallbackPhotoUrl?: string | null
): string | null {
  const firstImage = attachments.find(
    (a) => a.category === 'PHOTO' || isImageMimeOrName(a.mimeType, a.name)
  );
  if (firstImage) {
    if (firstImage.driveFileId) {
      return `https://drive.google.com/thumbnail?id=${firstImage.driveFileId}&sz=w1200`;
    }
    return firstImage.previewUrl || firstImage.url;
  }
  if (fallbackPhotoUrl && isSafeAttachmentUrl(fallbackPhotoUrl)) {
    return fallbackPhotoUrl.trim();
  }
  return null;
}

/**
 * รวมรายการไฟล์แนบสองชุดแบบไม่ซ้ำกัน (ใช้ตอนส่งซ่อมต่อหรือแนบเอกสารตอนซ่อมเสร็จ)
 */
export function mergeMaintenanceAttachments(
  existing: unknown,
  incoming: unknown
): MaintenanceAttachment[] {
  const base = sanitizeAttachmentsForStorage(existing);
  const added = sanitizeAttachmentsForStorage(incoming);
  const merged = [...base];
  const seen = new Set(base.map((a) => a.driveFileId || a.url));

  for (const item of added) {
    if (merged.length >= MAX_MAINTENANCE_ATTACHMENTS) break;
    const key = item.driveFileId || item.url;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  return merged;
}
