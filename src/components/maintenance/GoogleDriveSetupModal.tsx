'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
  AlertTriangle,
} from 'lucide-react';
import { clearCachedDriveStatus } from './MaintenanceAttachmentUploader';

interface GoogleDriveStatus {
  configured: boolean;
  mode: 'KU_DRIVE' | 'APPS_SCRIPT' | 'OAUTH2' | 'SERVICE_ACCOUNT' | 'NONE';
  providerName?: string;
  modeLabel: string;
  folderConfigured: boolean;
  folderIdMasked: string | null;
  publicLinkEnabled: boolean;
  notes: string[];
}

interface GoogleDriveSetupModalProps {
  onClose: () => void;
}

const APPS_SCRIPT_SNIPPET = `const DEFAULT_FOLDER_ID = 'PUT_YOUR_GOOGLE_DRIVE_FOLDER_ID_HERE';
const SHARED_SECRET = 'PUT_YOUR_RANDOM_SECRET_TOKEN_HERE';

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSubFolder(parentFolder, subFolderName) {
  if (!subFolderName) return parentFolder;
  const cleanName = String(subFolderName).replace(/[\\\\/:*?"<>|]/g, '_').trim();
  if (!cleanName) return parentFolder;
  const existing = parentFolder.getFoldersByName(cleanName);
  return existing.hasNext() ? existing.next() : parentFolder.createFolder(cleanName);
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (SHARED_SECRET && SHARED_SECRET !== 'PUT_YOUR_RANDOM_SECRET_TOKEN_HERE') {
      if (String(body.secret || '') !== SHARED_SECRET) {
        return jsonResponse({ success: false, error: 'Unauthorized: Secret mismatch' });
      }
    }
    const folderId = String(body.folderId || DEFAULT_FOLDER_ID || '').trim();
    const rootFolder = DriveApp.getFolderById(folderId);

    if (body.action === 'PING') {
      return jsonResponse({ success: true, folderName: rootFolder.getName() });
    }

    if (body.action === 'UPLOAD') {
      const targetFolder = getOrCreateSubFolder(rootFolder, body.subFolderName);
      const bytes = Utilities.base64Decode(String(body.base64Data || ''));
      const mimeType = String(body.mimeType || 'application/octet-stream');
      const file = targetFolder.createFile(Utilities.newBlob(bytes, mimeType, String(body.fileName || 'repair')));
      if (body.publicLink !== false) {
        try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
      }
      const id = file.getId();
      const isImg = mimeType.toLowerCase().indexOf('image/') === 0;
      return jsonResponse({
        success: true,
        fileId: id,
        name: file.getName(),
        mimeType: file.getMimeType(),
        size: file.getSize(),
        url: 'https://drive.google.com/file/d/' + id + '/view',
        previewUrl: isImg ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1200' : 'https://drive.google.com/file/d/' + id + '/preview',
        downloadUrl: 'https://drive.google.com/uc?export=download&id=' + id,
      });
    }
    return jsonResponse({ success: false, error: 'Unsupported action' });
  } catch (err) {
    return jsonResponse({ success: false, error: String(err && err.message || err) });
  }
}`;

export default function GoogleDriveSetupModal({ onClose }: GoogleDriveSetupModalProps) {
  const [status, setStatus] = useState<GoogleDriveStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    folderName?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadStatus = async () => {
    setLoading(true);
    try {
      clearCachedDriveStatus();
      const res = await fetch('/api/maintenance/attachments');
      if (res.ok) setStatus(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/maintenance/attachments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TEST' }),
      });
      const data = await res.json().catch(() => ({}));
      setTestResult({
        ok: Boolean(res.ok && data.ok),
        message: data.message || data.error || 'ไม่สามารถทดสอบการเชื่อมต่อได้',
        folderName: data.folderName,
      });
    } catch {
      setTestResult({ ok: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์' });
    } finally {
      setTesting(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                การเชื่อมต่อพื้นที่เก็บไฟล์หลักฐานแจ้งซ่อม ({status?.providerName || 'KU Drive / Google Drive'})
              </h3>
              <p className="text-[11px] text-slate-400">
                เก็บไฟล์รายงานการชำรุด ใบแจ้งซ่อม และรูปถ่ายหลักฐานไว้บน KU Drive หรือ Google Drive โดยตรง
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Live Status Card */}
          <div
            className={`p-4 rounded-2xl border space-y-2.5 ${
              status?.configured
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                ) : status?.configured ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <CloudOff className="w-4 h-4 text-amber-600" />
                )}
                <span>{loading ? 'กำลังตรวจสอบสถานะ...' : status?.modeLabel}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadStatus}
                  disabled={loading}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                  title="ตรวจสอบสถานะใหม่"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={testing || !status?.configured}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>ทดสอบการเชื่อมต่อสด</span>
                </button>
              </div>
            </div>

            {status && (
              <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <div>
                  โฟลเดอร์ปลายทาง:{' '}
                  <span className="font-mono font-bold">
                    {status.folderIdMasked || 'ใช้ค่าเริ่มต้นของสคริปต์ / Root'}
                  </span>
                </div>
                {status.notes.map((n, i) => (
                  <div key={i} className="opacity-90">
                    • {n}
                  </div>
                ))}
              </div>
            )}

            {testResult && (
              <div
                className={`p-2.5 rounded-xl border text-[11px] font-bold flex items-start gap-2 ${
                  testResult.ok
                    ? 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-100/80 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div>
                  <div>{testResult.message}</div>
                  {testResult.folderName && (
                    <div className="font-normal mt-0.5">
                      ชื่อโฟลเดอร์ที่พบ: <b>{testResult.folderName}</b>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Setup Guide — KU Drive (Recommended for KU) */}
          <div className="space-y-2.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                วิธีที่ 1: KU Drive (แนะนำสำหรับ มก. — เชื่อมตรงผ่าน Nextcloud WebDAV)
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                ง่ายที่สุด
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              สร้างลิงก์แชร์โฟลเดอร์บน <b>kudrive.ku.ac.th</b> เปิดสิทธิ์ <b>Allow upload and editing</b> แล้วตั้งค่าตัวแปรสภาพแวดล้อมด้านล่าง (ระบบจะแยกโฟลเดอร์ย่อยตามปี-เดือนให้อัตโนมัติ)
            </p>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <pre className="p-3 bg-slate-950 text-emerald-300 text-[11px] overflow-x-auto font-mono leading-relaxed">
{`KU_DRIVE_SHARE_URL="https://kudrive.ku.ac.th/index.php/s/YOUR_SHARE_TOKEN"
KU_DRIVE_SHARE_PASSWORD=""
KU_DRIVE_SUBFOLDER="การแจ้งซ่อมบำรุง"`}
              </pre>
            </div>
          </div>

          {/* Setup Guide — Method 2 (Google Drive via Apps Script) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                วิธีที่ 2: Google Drive ผ่าน Google Apps Script Bridge (ทางเลือก)
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                Google Drive
              </span>
            </div>

            <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                เปิด Google Drive ของห้องปฏิบัติการ สร้างโฟลเดอร์ใหม่ เช่น{' '}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">
                  KUNurseLab_Repair_Evidence
                </code>{' '}
                แล้วคัดลอก <b>Folder ID</b> จากท้าย URL (ส่วนหลัง <code>/folders/</code>)
              </li>
              <li>
                เปิด{' '}
                <a
                  href="https://script.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 dark:text-teal-400 underline font-bold"
                >
                  script.google.com
                </a>{' '}
                กด <b>New project</b> แล้ววางโค้ดด้านล่างแทนที่ทั้งหมด จากนั้นใส่ Folder ID และตั้งรหัสลับ (SHARED_SECRET)
              </li>
              <li>
                กด <b>Deploy → New deployment → Web app</b> เลือก Execute as: <b>Me</b> และ Who has access:{' '}
                <b>Anyone</b> แล้วคัดลอก Web App URL
              </li>
              <li>
                เพิ่มตัวแปรสภาพแวดล้อมด้านล่างใน <code className="font-mono">.env</code> หรือหน้า Environment Variables ของ Vercel/Cloudflare แล้วรีสตาร์ทระบบ
              </li>
            </ol>

            {/* Env vars block */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>Environment Variables (.env / Vercel)</span>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'env',
                      `GOOGLE_DRIVE_APPS_SCRIPT_URL="https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec"\nGOOGLE_DRIVE_APPS_SCRIPT_SECRET="your-random-secret"\nGOOGLE_DRIVE_REPAIR_FOLDER_ID="your-folder-id"`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] hover:text-teal-600 cursor-pointer"
                >
                  {copiedKey === 'env' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'env' ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-950 text-emerald-300 text-[11px] overflow-x-auto font-mono leading-relaxed">
{`GOOGLE_DRIVE_APPS_SCRIPT_URL="https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec"
GOOGLE_DRIVE_APPS_SCRIPT_SECRET="your-random-secret"
GOOGLE_DRIVE_REPAIR_FOLDER_ID="your-folder-id"`}
              </pre>
            </div>

            {/* Apps Script Code Block */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                <span>โค้ด Google Apps Script (ไฟล์ต้นฉบับ: scripts/google-drive-apps-script.gs)</span>
                <button
                  type="button"
                  onClick={() => copyText('gs', APPS_SCRIPT_SNIPPET)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] hover:text-teal-600 cursor-pointer"
                >
                  {copiedKey === 'gs' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'gs' ? 'คัดลอกแล้ว' : 'คัดลอกโค้ด'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-950 text-slate-200 text-[10px] max-h-48 overflow-auto font-mono leading-relaxed">
                {APPS_SCRIPT_SNIPPET}
              </pre>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
              <b>ทางเลือกเพิ่มเติม:</b> ระบบยังรองรับ <b>Google Drive API v3 (OAuth2 Refresh Token)</b> ผ่าน{' '}
              <code>GOOGLE_DRIVE_REFRESH_TOKEN</code> + <code>GOOGLE_DRIVE_CLIENT_SECRET</code> และ{' '}
              <b>Google Service Account</b> (สำหรับ Shared Drive) ผ่าน <code>GOOGLE_SERVICE_ACCOUNT_KEY</code> (ดูรายละเอียดในไฟล์ <code>.env.example</code>)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
