'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Cloud,
  CloudOff,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  Paperclip,
  Plus,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { formatImageUrl } from '@/lib/image-helper';
import {
  MAINTENANCE_FILE_INPUT_ACCEPT,
  MAX_MAINTENANCE_ATTACHMENTS,
  MAX_MAINTENANCE_FILE_BYTES,
  MaintenanceAttachment,
  MaintenanceAttachmentCategory,
  SERVERLESS_RECOMMENDED_FILE_BYTES,
  formatAttachmentSize,
  inferAttachmentCategory,
  isImageMimeOrName,
  isPdfMimeOrName,
  parseGoogleDriveShareLink,
  validateMaintenanceFileMeta,
} from '@/lib/maintenance-attachments';

interface DriveStatusResponse {
  configured: boolean;
  mode: 'KU_DRIVE' | 'APPS_SCRIPT' | 'OAUTH2' | 'SERVICE_ACCOUNT' | 'NONE';
  providerName?: string;
  modeLabel: string;
  folderConfigured: boolean;
  folderIdMasked: string | null;
}

// Module-level cache so multiple forms/modals don't repeatedly poll status
let cachedDriveStatus: DriveStatusResponse | null = null;
let driveStatusPromise: Promise<DriveStatusResponse | null> | null = null;

async function fetchDriveStatusOnce(): Promise<DriveStatusResponse | null> {
  if (cachedDriveStatus) return cachedDriveStatus;
  if (!driveStatusPromise) {
    driveStatusPromise = fetch('/api/maintenance/attachments')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.configured === 'boolean') {
          cachedDriveStatus = data;
          return data as DriveStatusResponse;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        driveStatusPromise = null;
      });
  }
  return driveStatusPromise;
}

export function clearCachedDriveStatus() {
  cachedDriveStatus = null;
}

/**
 * บีบอัดไฟล์รูปถ่ายขนาดใหญ่จากมือถืออัตโนมัติ (คงความคมชัดสูงสุด 1920px)
 * เพื่อให้อัปโหลดเข้า Google Drive เร็วขึ้นและปลอดภัยต่อขีดจำกัดขนาด Request ของ Serverless
 */
async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  if (file.size <= 1.2 * 1024 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const MAX_DIM = 1920;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (blob && blob.size < file.size) {
              const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
              resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          0.84
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export interface MaintenanceAttachmentUploaderProps {
  attachments: MaintenanceAttachment[];
  onChange: (next: MaintenanceAttachment[]) => void;
  assetId?: string;
  assetCode?: string;
  uploadedBy?: string;
  userId?: string;
  defaultCategory?: MaintenanceAttachmentCategory;
  compact?: boolean;
  maxFiles?: number;
  label?: string;
  helperText?: string;
  onUploadingChange?: (uploading: boolean) => void;
}

export default function MaintenanceAttachmentUploader({
  attachments,
  onChange,
  assetId,
  assetCode,
  uploadedBy,
  userId,
  defaultCategory,
  compact = false,
  maxFiles = MAX_MAINTENANCE_ATTACHMENTS,
  label = 'แนบไฟล์รายงานหรือรูปภาพหลักฐาน (KU Drive / Cloud Drive)',
  helperText = 'รองรับรูปถ่าย (JPG, PNG, WebP) และไฟล์รายงาน (PDF, Word, Excel, PowerPoint) สูงสุด 5 ไฟล์',
  onUploadingChange,
}: MaintenanceAttachmentUploaderProps) {
  const [driveStatus, setDriveStatus] = useState<DriveStatusResponse | null>(cachedDriveStatus);
  const [mode, setMode] = useState<'UPLOAD' | 'LINK'>('UPLOAD');
  const [uploadingCount, setUploadingCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Google Drive Link state
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [linkCategory, setLinkCategory] = useState<MaintenanceAttachmentCategory>(
    defaultCategory || 'REPORT'
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchDriveStatusOnce().then((status) => {
      if (active && status) {
        setDriveStatus(status);
        if (!status.configured) {
          setMode('LINK');
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    onUploadingChange?.(uploadingCount > 0);
  }, [uploadingCount, onUploadingChange]);

  const remainingSlots = Math.max(0, maxFiles - attachments.length);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (remainingSlots <= 0) {
      setErrorMsg(`แนบไฟล์ได้สูงสุด ${maxFiles} ไฟล์ต่อรายการ`);
      return;
    }

    const selectedFiles = Array.from(fileList).slice(0, remainingSlots);
    const newlyUploaded: MaintenanceAttachment[] = [];
    const errors: string[] = [];

    setUploadingCount((c) => c + selectedFiles.length);

    try {
      for (const rawFile of selectedFiles) {
        const preError = validateMaintenanceFileMeta(rawFile.name, rawFile.type, rawFile.size);
        if (preError) {
          errors.push(`${rawFile.name}: ${preError}`);
          continue;
        }

        const preparedFile = await compressImageIfNeeded(rawFile);

        if (preparedFile.size > MAX_MAINTENANCE_FILE_BYTES) {
          errors.push(`${rawFile.name}: ขนาดไฟล์เกิน ${Math.round(MAX_MAINTENANCE_FILE_BYTES / (1024 * 1024))} MB`);
          continue;
        }

        if (preparedFile.size > SERVERLESS_RECOMMENDED_FILE_BYTES) {
          // Proceed, but if server rejects with 413 we'll show a friendly Thai guide
        }

        const fd = new FormData();
        fd.append('file', preparedFile);
        if (assetId) fd.append('assetId', assetId);
        if (assetCode) fd.append('assetCode', assetCode);
        if (uploadedBy) fd.append('uploadedBy', uploadedBy);
        if (userId) fd.append('userId', userId);
        fd.append(
          'category',
          inferAttachmentCategory(preparedFile.type, preparedFile.name, defaultCategory)
        );

        try {
          const res = await fetch('/api/maintenance/attachments', {
            method: 'POST',
            body: fd,
          });

          if (res.status === 413) {
            errors.push(
              `${rawFile.name}: ไฟล์มีขนาดใหญ่เกินขีดจำกัดการส่งตรง (แนะนำไม่เกิน 4 MB) กรุณาอัปโหลดขึ้น Google Drive แล้วนำลิงก์มาวางในแท็บ "แนบลิงก์ Google Drive"`
            );
            continue;
          }

          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data?.attachment) {
            if (data?.code === 'DRIVE_NOT_CONFIGURED') {
              setDriveStatus((prev) =>
                prev ? { ...prev, configured: false, mode: 'NONE' } : null
              );
              setMode('LINK');
            }
            errors.push(`${rawFile.name}: ${data?.error || 'อัปโหลดเข้า Google Drive ไม่สำเร็จ'}`);
            continue;
          }

          newlyUploaded.push(data.attachment as MaintenanceAttachment);
        } catch {
          errors.push(`${rawFile.name}: เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ระหว่างอัปโหลด`);
        }
      }

      if (newlyUploaded.length > 0) {
        onChange([...attachments, ...newlyUploaded]);
        const targetLabel = driveStatus?.providerName || 'Cloud Drive';
        setSuccessMsg(`อัปโหลดขึ้น ${targetLabel} สำเร็จ ${newlyUploaded.length} ไฟล์`);
      }
      if (errors.length > 0) {
        setErrorMsg(errors.join(' • '));
      }
    } finally {
      setUploadingCount((c) => Math.max(0, c - selectedFiles.length));
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleAddDriveLink = () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (remainingSlots <= 0) {
      setErrorMsg(`แนบไฟล์ได้สูงสุด ${maxFiles} ไฟล์ต่อรายการ`);
      return;
    }

    const parsed = parseGoogleDriveShareLink(linkUrl, linkName, linkCategory, uploadedBy);
    if (!parsed.ok) {
      setErrorMsg(parsed.error);
      return;
    }

    if (attachments.some((a) => a.url === parsed.attachment.url)) {
      setErrorMsg('ลิงก์ไฟล์นี้ถูกแนบไว้แล้ว');
      return;
    }

    onChange([...attachments, parsed.attachment]);
    setLinkUrl('');
    setLinkName('');
    setSuccessMsg('แนบลิงก์ Google Drive เรียบร้อยแล้ว');
  };

  const handleRemove = (idx: number) => {
    onChange(attachments.filter((_, i) => i !== idx));
  };

  const getCategoryLabel = (cat?: MaintenanceAttachmentCategory) => {
    switch (cat) {
      case 'PHOTO':
        return 'รูปหลักฐาน';
      case 'RECEIPT':
        return 'เอกสาร/ใบเสร็จรับคืน';
      case 'REPORT':
        return 'รายงาน/ใบแจ้งซ่อม';
      default:
        return 'ไฟล์แนบ';
    }
  };

  const renderFileIcon = (att: MaintenanceAttachment) => {
    if (isImageMimeOrName(att.mimeType, att.name)) {
      const thumb = formatImageUrl(att.previewUrl || att.url);
      if (thumb) {
        return (
          <img
            src={thumb}
            alt={att.name}
            className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
          />
        );
      }
      return (
        <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <ImageIcon className="w-5 h-5" />
        </div>
      );
    }
    if (isPdfMimeOrName(att.mimeType, att.name)) {
      return (
        <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
      );
    }
    if (/\.(xls|xlsx)$/i.test(att.name) || att.mimeType.includes('sheet') || att.mimeType.includes('excel')) {
      return (
        <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
        <Paperclip className="w-5 h-5" />
      </div>
    );
  };

  const isDriveConnected = driveStatus?.configured === true;
  const activeProviderName = driveStatus?.providerName || (driveStatus?.mode === 'KU_DRIVE' ? 'KU Drive' : 'Google Drive');

  const getStorageLabel = (storage?: string) => {
    if (storage === 'KU_DRIVE' || storage === 'KU_DRIVE_LINK') return 'KU Drive';
    if (storage === 'GOOGLE_DRIVE' || storage === 'GOOGLE_DRIVE_LINK') return 'Google Drive';
    return 'ไฟล์แนบ';
  };

  return (
    <div className="space-y-3">
      {/* Header & Drive status badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className={`block font-bold text-slate-700 dark:text-slate-300 ${compact ? 'text-[11px]' : 'text-xs'}`}>
          {label}
          <span className="ml-1.5 font-normal text-slate-400">
            ({attachments.length}/{maxFiles})
          </span>
        </label>

        {driveStatus && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              isDriveConnected
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
            }`}
          >
            {isDriveConnected ? (
              <>
                <Cloud className="w-3 h-3" />
                <span>เชื่อมต่อ {activeProviderName} พร้อมอัปโหลด</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3 h-3" />
                <span>โหมดแนบลิงก์ Drive</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
        <button
          type="button"
          onClick={() => {
            setMode('UPLOAD');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
            mode === 'UPLOAD'
              ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>อัปโหลดขึ้น {isDriveConnected ? activeProviderName : 'Drive'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('LINK');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
            mode === 'LINK'
              ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>วางลิงก์ KU / Google Drive</span>
        </button>
      </div>

      {/* MODE 1: Direct File Upload to Google Drive */}
      {mode === 'UPLOAD' && (
        <div className="space-y-2">
          {!isDriveConnected && driveStatus && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">ยังไม่ได้เชื่อมต่ออัปโหลดอัตโนมัติเข้า Google Drive</div>
                <div className="opacity-90 mt-0.5">
                  ผู้ดูแลระบบสามารถตั้งค่า Google Drive ได้ที่ปุ่ม &quot;ตั้งค่า Google Drive&quot; ในหน้าซ่อมบำรุง หรือสลับไปที่แท็บ{' '}
                  <button
                    type="button"
                    onClick={() => setMode('LINK')}
                    className="underline font-bold hover:opacity-80 cursor-pointer"
                  >
                    วางลิงก์ Google Drive
                  </button>{' '}
                  เพื่อแนบไฟล์ทันที
                </div>
              </div>
            </div>
          )}

          <div
            className={`border-2 border-dashed rounded-2xl transition-all ${
              uploadingCount > 0
                ? 'border-amber-400 bg-amber-50/40 dark:bg-amber-950/20'
                : 'border-slate-300 dark:border-slate-700 hover:border-amber-500 hover:bg-amber-50/20 dark:hover:bg-amber-950/10'
            } ${compact ? 'p-3' : 'p-5'}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={MAINTENANCE_FILE_INPUT_ACCEPT}
              disabled={uploadingCount > 0 || remainingSlots <= 0}
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              disabled={uploadingCount > 0 || remainingSlots <= 0}
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="hidden"
            />

            {uploadingCount > 0 ? (
              <div className="flex flex-col items-center justify-center py-2 gap-2 text-amber-700 dark:text-amber-300">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-xs font-bold">
                  กำลังอัปโหลดไฟล์เข้า {activeProviderName} ({uploadingCount} ไฟล์)...
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center gap-2">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={remainingSlots <= 0}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>เลือกไฟล์รายงาน / รูปภาพ</span>
                  </button>
                  <button
                    type="button"
                    disabled={remainingSlots <= 0}
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>ถ่ายรูปจากกล้อง</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">{helperText}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: Paste Google Drive Link */}
      {mode === 'LINK' && (
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
          <div>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="วางลิงก์ KU Drive หรือ Google Drive เช่น https://kudrive.ku.ac.th/index.php/s/..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              placeholder="ชื่อเอกสาร/รูปภาพ (ไม่บังคับ)"
              className="sm:col-span-5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
            />
            <select
              value={linkCategory}
              onChange={(e) => setLinkCategory(e.target.value as MaintenanceAttachmentCategory)}
              className="sm:col-span-4 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="REPORT">ไฟล์รายงาน / ใบแจ้งซ่อม</option>
              <option value="PHOTO">รูปภาพหลักฐานความเสียหาย</option>
              <option value="RECEIPT">ใบเสร็จ / เอกสารรับคืน</option>
              <option value="OTHER">เอกสารประกอบอื่น ๆ</option>
            </select>
            <button
              type="button"
              disabled={!linkUrl.trim() || remainingSlots <= 0}
              onClick={handleAddDriveLink}
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>แนบลิงก์</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-400">
            แนะนำ: ตั้งสิทธิ์แชร์ใน Google Drive เป็น &quot;ทุกคนที่มีลิงก์สามารถดูได้&quot; เพื่อให้เจ้าหน้าที่เปิดดูหลักฐานได้ทันที
          </p>
        </div>
      )}

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-[11px] text-rose-700 dark:text-rose-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}
      {successMsg && !errorMsg && (
        <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Attached Files List */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att, idx) => (
            <div
              key={`${att.id}_${idx}`}
              className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {renderFileIcon(att)}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                    {att.name}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className="px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold">
                      {getCategoryLabel(att.category)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Cloud className="w-2.5 h-2.5" />
                      {getStorageLabel(att.storage)}
                    </span>
                    {att.size ? <span>• {formatAttachmentSize(att.size)}</span> : null}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-white dark:hover:bg-slate-700 transition"
                  title="เปิดใน Google Drive"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                  title="ลบไฟล์แนบนี้"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
