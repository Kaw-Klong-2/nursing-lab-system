'use client';

import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Paperclip,
  X,
} from 'lucide-react';
import { formatImageUrl, getGoogleDriveDirectUrls } from '@/lib/image-helper';
import {
  MaintenanceAttachment,
  formatAttachmentSize,
  isImageMimeOrName,
  isPdfMimeOrName,
} from '@/lib/maintenance-attachments';

interface MaintenanceAttachmentViewerModalProps {
  title?: string;
  attachments: MaintenanceAttachment[];
  initialIndex?: number;
  onClose: () => void;
}

export default function MaintenanceAttachmentViewerModal({
  title = 'ไฟล์รายงานและรูปหลักฐานการแจ้งซ่อม',
  attachments,
  initialIndex = 0,
  onClose,
}: MaintenanceAttachmentViewerModalProps) {
  const [selectedIdx, setSelectedIdx] = useState(
    initialIndex >= 0 && initialIndex < attachments.length ? initialIndex : 0
  );
  const [imgFallbackStage, setImgFallbackStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setImgFallbackStage(0);
  }, [selectedIdx]);

  if (!attachments || attachments.length === 0) return null;

  const active = attachments[selectedIdx] || attachments[0];
  const isImage = isImageMimeOrName(active.mimeType, active.name);
  const isPdf = isPdfMimeOrName(active.mimeType, active.name);
  const isKuDrive = active.storage === 'KU_DRIVE' || active.storage === 'KU_DRIVE_LINK';
  const storageLabel = isKuDrive ? 'KU Drive' : 'Google Drive';
  const driveUrls = !isKuDrive ? getGoogleDriveDirectUrls(active.url || active.previewUrl) : null;

  const imageSrc = (() => {
    if (imgFallbackStage === 0) {
      if (active.previewUrl?.startsWith('/api/maintenance/attachments/file?')) {
        return active.previewUrl;
      }
      return formatImageUrl(active.previewUrl || active.url);
    }
    if (imgFallbackStage === 1 && driveUrls?.direct) {
      return driveUrls.direct;
    }
    return '';
  })();

  const iframePreviewUrl = (() => {
    if (isPdf && active.previewUrl?.startsWith('/api/maintenance/attachments/file?')) {
      return active.previewUrl;
    }
    if (!isKuDrive && active.driveFileId) {
      return `https://drive.google.com/file/d/${active.driveFileId}/preview`;
    }
    if (active.previewUrl && active.previewUrl.includes('/preview')) {
      return active.previewUrl;
    }
    return null;
  })();

  const getCategoryLabel = (cat?: string) => {
    switch (cat) {
      case 'PHOTO':
        return 'รูปหลักฐาน';
      case 'RECEIPT':
        return 'เอกสารรับคืน/ใบเสร็จ';
      case 'REPORT':
        return 'รายงาน/ใบแจ้งซ่อม';
      default:
        return 'เอกสารแนบ';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative max-w-4xl w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[260px]">
                {active.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
                {getCategoryLabel(active.category)}
              </span>
              {active.storage !== 'LEGACY' && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                  <Cloud className="w-3 h-3" />
                  {storageLabel}
                </span>
              )}
              {active.size ? <span>• {formatAttachmentSize(active.size)}</span> : null}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {active.url.startsWith('https://') && (
              <a
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">เปิดใน {storageLabel}</span>
              </a>
            )}
            {active.downloadUrl && (
              <a
                href={active.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition"
                title="ดาวน์โหลดไฟล์"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Multi-file Selector Strip */}
        {attachments.length > 1 && (
          <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 overflow-x-auto">
            {attachments.map((att, idx) => {
              const selected = idx === selectedIdx;
              const itemIsImg = isImageMimeOrName(att.mimeType, att.name);
              const itemIsPdf = isPdfMimeOrName(att.mimeType, att.name);
              return (
                <button
                  key={`${att.id}_${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                    selected
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-800 dark:text-teal-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  {itemIsImg ? (
                    <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                  ) : itemIsPdf ? (
                    <FileText className="w-3.5 h-3.5 text-rose-500" />
                  ) : /\.(xls|xlsx)$/i.test(att.name) ? (
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Paperclip className="w-3.5 h-3.5 text-blue-500" />
                  )}
                  <span className="max-w-[160px] truncate">{att.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main Preview Viewport */}
        <div className="flex-1 overflow-auto p-4 bg-slate-100/70 dark:bg-slate-950/60 flex items-center justify-center min-h-[340px]">
          {isImage && imageSrc && imgFallbackStage < 2 ? (
            <img
              src={imageSrc}
              alt={active.name}
              onError={() => setImgFallbackStage((s) => (s < 2 ? ((s + 1) as 0 | 1 | 2) : 2))}
              className="max-h-[65vh] w-auto object-contain rounded-2xl shadow-md bg-white dark:bg-slate-900"
            />
          ) : iframePreviewUrl ? (
            <iframe
              src={iframePreviewUrl}
              title={active.name}
              className="w-full h-[65vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white"
              allow="autoplay"
            />
          ) : (
            <div className="text-center p-8 space-y-3 max-w-md">
              <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                <FileText className="w-7 h-7" />
              </div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {active.name}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ไม่สามารถแสดงตัวอย่างไฟล์ประเภทนี้ในหน้าต่างได้โดยตรง กรุณากดปุ่มด้านล่างเพื่อเปิดดูหรือดาวน์โหลดไฟล์
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {active.downloadUrl && (
                  <a
                    href={active.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>ดาวน์โหลดไฟล์</span>
                  </a>
                )}
                {active.url.startsWith('https://') && (
                  <a
                    href={active.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>เปิดโฟลเดอร์ใน {storageLabel}</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
