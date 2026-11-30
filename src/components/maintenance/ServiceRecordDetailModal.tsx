'use client';

import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Cloud,
  Coins,
  Edit3,
  ExternalLink,
  FileText,
  History,
  Paperclip,
  Printer,
  ShieldCheck,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { escapeHtml } from '@/lib/html-escape';
import {
  MaintenanceAttachment,
  formatAttachmentSize,
  normalizeMaintenanceAttachments,
} from '@/lib/maintenance-attachments';
import {
  MaintenanceLogRecord,
  getRepairStatusLabel,
  getServiceTypeLabel,
  getWarrantyStatusLabel,
  sanitizePartsUsed,
} from '@/lib/maintenance-records';

interface ServiceRecordDetailModalProps {
  record: MaintenanceLogRecord;
  canManage: boolean;
  onClose: () => void;
  onEdit?: (record: MaintenanceLogRecord) => void;
  onDelete?: (record: MaintenanceLogRecord) => Promise<void> | void;
  onViewAttachments: (title: string, attachments: MaintenanceAttachment[], index?: number) => void;
  onOpenAssetHistory?: (assetId: string) => void;
}

function formatThaiDate(raw?: string | null): string {
  if (!raw) return '-';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ServiceRecordDetailModal({
  record,
  canManage,
  onClose,
  onEdit,
  onDelete,
  onViewAttachments,
  onOpenAssetHistory,
}: ServiceRecordDetailModalProps) {
  const [deleting, setDeleting] = useState(false);

  const parts = sanitizePartsUsed(record.partsUsed);
  const files = normalizeMaintenanceAttachments(record.attachments);

  const handleDeleteClick = async () => {
    if (!onDelete) return;
    const confirmed = window.confirm(
      `ยืนยันลบรายการซ่อม "${record.serviceRecordNo || record.issue.slice(0, 40)}" ของครุภัณฑ์ ${record.asset?.assetCode || ''} ใช่หรือไม่?\n(การลบไม่สามารถย้อนกลับได้)`
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await onDelete(record);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  const handlePrintPdf = () => {
    const win = window.open('', '_blank', 'width=900,height=1050');
    if (!win) {
      alert('เบราว์เซอร์บล็อกหน้าต่างพิมพ์ กรุณาอนุญาต Pop-up แล้วลองอีกครั้ง');
      return;
    }

    const partsRowsHtml =
      parts.length > 0
        ? parts
            .map(
              (p, i) => `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td>${escapeHtml(p.name)}</td>
            <td style="font-family:monospace;">${escapeHtml(p.partNo || '-')}</td>
            <td style="text-align:center;">${p.qty}</td>
          </tr>`
            )
            .join('')
        : `<tr><td colspan="4" style="text-align:center;color:#64748b;">- ไม่มีรายการเปลี่ยนอะไหล่ที่ระบุ -</td></tr>`;

    const filesRowsHtml =
      files.length > 0
        ? files
            .map(
              (f, i) =>
                `<li>${i + 1}. ${escapeHtml(f.name)} (${escapeHtml(
                  f.storage === 'KU_DRIVE' || f.storage === 'KU_DRIVE_LINK' ? 'KU Drive' : 'Google Drive'
                )})</li>`
            )
            .join('')
        : '<li style="color:#64748b;">ไม่มีเอกสารแนบ</li>';

    const html = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>Service Record - ${escapeHtml(record.serviceRecordNo || record.asset?.assetCode || record.id)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: 'Sarabun', 'TH Sarabun New', 'Segoe UI', sans-serif; color: #0f172a; font-size: 13px; line-height: 1.5; margin: 0; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f766e; padding-bottom: 10px; margin-bottom: 14px; }
    .title { font-size: 20px; font-weight: 800; color: #0f766e; margin: 0; }
    .sub { font-size: 12px; color: #475569; margin-top: 2px; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; border: 1px solid #0f766e; color: #0f766e; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 9px; vertical-align: top; }
    th { background: #f1f5f9; text-align: left; font-weight: 700; font-size: 12px; }
    .section-title { font-size: 13px; font-weight: 800; background: #f8fafc; padding: 6px 10px; border: 1px solid #cbd5e1; border-bottom: none; color: #0f172a; }
    .box { border: 1px solid #cbd5e1; padding: 10px; margin-bottom: 12px; }
    .label { font-weight: 700; color: #334155; }
    .sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; }
    .sign-box { text-align: center; padding-top: 28px; }
    .sign-line { border-top: 1px dotted #475569; margin: 0 28px 6px; padding-top: 6px; }
    .footer { margin-top: 24px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 8px; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">ใบประวัติการซ่อมบำรุงครุภัณฑ์ (Service Record)</h1>
      <div class="sub">ระบบบริหารจัดการห้องปฏิบัติการพยาบาล (KUNurse+Lab) • คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์</div>
    </div>
    <div style="text-align:right;">
      <div style="font-family:monospace;font-weight:800;font-size:13px;">เลขที่ใบงาน: ${escapeHtml(record.serviceRecordNo || record.id.slice(-8).toUpperCase())}</div>
      <div style="margin-top:4px;"><span class="badge">${escapeHtml(getRepairStatusLabel(record.status))} • ${escapeHtml(getServiceTypeLabel(record.serviceType))}</span></div>
    </div>
  </div>

  <table>
    <tr>
      <th style="width:18%;">ครุภัณฑ์ / หุ่นจำลอง</th>
      <td style="width:32%;"><b>${escapeHtml(record.asset?.item?.name || '-')}</b></td>
      <th style="width:18%;">รหัสแล็บ / เลขครุภัณฑ์</th>
      <td style="width:32%;font-family:monospace;">${escapeHtml(record.asset?.assetCode || '-')}${record.asset?.govAssetCode ? `<br/>${escapeHtml(record.asset.govAssetCode)}` : ''}</td>
    </tr>
    <tr>
      <th>ยี่ห้อ / รุ่น</th>
      <td>${escapeHtml([record.asset?.brand, record.asset?.model].filter(Boolean).join(' / ') || '-')}</td>
      <th>สถานที่จัดเก็บ</th>
      <td>${escapeHtml(record.asset?.storageLocation?.name || record.asset?.location || '-')}</td>
    </tr>
    <tr>
      <th>วันที่แจ้งซ่อม</th>
      <td>${escapeHtml(formatThaiDate(record.reportedDate))}</td>
      <th>วันที่ส่งซ่อม / ปิดงาน</th>
      <td>ส่งซ่อม: ${escapeHtml(formatThaiDate(record.sentDate))} &nbsp;|&nbsp; ปิดงาน: ${escapeHtml(formatThaiDate(record.completedDate))}</td>
    </tr>
    <tr>
      <th>บริษัท / ศูนย์ซ่อม</th>
      <td>${escapeHtml(record.repairShop || '-')}</td>
      <th>ช่างผู้ดำเนินการ</th>
      <td>${escapeHtml(record.technicianName || '-')}</td>
    </tr>
    <tr>
      <th>สถานะการรับประกัน</th>
      <td>${escapeHtml(getWarrantyStatusLabel(record.warrantyStatus))}</td>
      <th>ค่าใช้จ่ายในการซ่อม</th>
      <td><b>${Number(record.repairCost) > 0 ? `฿${Number(record.repairCost).toLocaleString('th-TH')} บาท` : 'ไม่มีค่าใช้จ่าย (฿0)'}</b></td>
    </tr>
  </table>

  <div class="section-title">รายละเอียดอาการและการดำเนินการซ่อม</div>
  <div class="box">
    <div style="margin-bottom:8px;"><span class="label">อาการชำรุด / ปัญหาที่พบ (Problem Description):</span><br/>${escapeHtml(record.issue)}</div>
    <div style="margin-bottom:8px;"><span class="label">สาเหตุที่ตรวจพบ (Cause / Diagnosis):</span><br/>${escapeHtml(record.diagnosis || '-')}</div>
    <div style="margin-bottom:8px;"><span class="label">สรุปผลการแก้ไข (Conclusion):</span><br/>${escapeHtml(record.technicianNote || '-')}</div>
    <div><span class="label">คำแนะนำหลังการซ่อม (Recommendation):</span><br/>${escapeHtml(record.recommendation || '-')}</div>
  </div>

  <div class="section-title">รายการอะไหล่ที่เปลี่ยน (Parts Used)</div>
  <table>
    <thead>
      <tr>
        <th style="width:10%;text-align:center;">ลำดับ</th>
        <th style="width:50%;">รายการอะไหล่ (Part Name)</th>
        <th style="width:25%;">รหัส / ใบเสนอราคา</th>
        <th style="width:15%;text-align:center;">จำนวน</th>
      </tr>
    </thead>
    <tbody>${partsRowsHtml}</tbody>
  </table>

  <div class="section-title">เอกสารและรูปหลักฐานที่แนบไว้</div>
  <div class="box">
    <ul style="margin:0;padding-left:18px;">${filesRowsHtml}</ul>
  </div>

  <div class="sign-grid">
    <div class="sign-box">
      <div class="sign-line">(${escapeHtml(record.technicianName || '................................................')})</div>
      <div style="font-size:12px;color:#475569;">ช่างผู้ดำเนินการ / บริษัทผู้ให้บริการ</div>
    </div>
    <div class="sign-box">
      <div class="sign-line">(${escapeHtml(record.handledBy?.name || '................................................')})</div>
      <div style="font-size:12px;color:#475569;">เจ้าหน้าที่ผู้บันทึก / ผู้ตรวจรับ คณะพยาบาลศาสตร์</div>
    </div>
  </div>

  <div class="footer">
    <span>พิมพ์จากระบบ KUNurse+Lab</span>
    <span>วันที่พิมพ์: ${escapeHtml(new Date().toLocaleString('th-TH'))}</span>
  </div>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  const isCompleted = record.status === 'COMPLETED';
  const isCannotRepair = record.status === 'CANNOT_REPAIR';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isCompleted
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                  : isCannotRepair
                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
              }`}
            >
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100">
                  ใบประวัติการซ่อมบำรุง (Service Record)
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : isCannotRepair
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {getRepairStatusLabel(record.status)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {record.serviceRecordNo && (
                  <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                    No. {record.serviceRecordNo}
                  </span>
                )}
                <span>• {getServiceTypeLabel(record.serviceType)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์ / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 space-y-5 text-xs flex-1">
          {/* Asset Info Card */}
          <div className="p-4 rounded-2xl bg-teal-50/50 dark:bg-teal-950/25 border border-teal-200/70 dark:border-teal-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                ครุภัณฑ์ / หุ่นจำลอง
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-slate-100">
                {record.asset?.item?.name || 'ครุภัณฑ์ห้องปฏิบัติการ'}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                <span className="font-mono font-bold text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-teal-200 dark:border-teal-800">
                  {record.asset?.assetCode}
                </span>
                {record.asset?.govAssetCode && (
                  <span className="font-mono">เลขครุภัณฑ์: {record.asset.govAssetCode}</span>
                )}
                {record.asset?.brand && <span>• {record.asset.brand}</span>}
              </div>
            </div>

            {onOpenAssetHistory && record.assetId && (
              <button
                type="button"
                onClick={() => onOpenAssetHistory(record.assetId)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold transition cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>ประวัติซ่อมทั้งหมดของเครื่องนี้</span>
              </button>
            )}
          </div>

          {/* Dates Timeline */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> วันที่แจ้งซ่อม
              </div>
              <div className="font-bold text-slate-800 dark:text-slate-100 mt-1">
                {formatThaiDate(record.reportedDate)}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <Wrench className="w-3 h-3" /> วันที่ส่งซ่อม / รับงาน
              </div>
              <div className="font-bold text-slate-800 dark:text-slate-100 mt-1">
                {formatThaiDate(record.sentDate)}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" /> วันที่ปิดงาน / ซ่อมเสร็จ
              </div>
              <div className="font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                {formatThaiDate(record.completedDate)}
              </div>
            </div>
          </div>

          {/* Technical Findings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                อาการชำรุด / ปัญหาที่แจ้งซ่อม (Problem Description)
              </div>
              <div className="text-slate-900 dark:text-slate-100 font-medium leading-relaxed whitespace-pre-wrap">
                {record.issue}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                สาเหตุที่ตรวจพบ (Cause / Diagnosis)
              </div>
              <div className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {record.diagnosis || '-'}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/60">
              <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-1">
                สรุปผลการแก้ไข (Conclusion)
              </div>
              <div className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {record.technicianNote || '-'}
              </div>
            </div>

            {record.recommendation && (
              <div className="md:col-span-2 p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/60">
                <div className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase mb-0.5">
                  คำแนะนำหลังการซ่อม (Recommendation)
                </div>
                <div className="text-slate-800 dark:text-slate-200">{record.recommendation}</div>
              </div>
            )}
          </div>

          {/* Vendor, Technician, Warranty & Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40">
            <div className="flex items-start gap-2">
              <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">บริษัท / ศูนย์ซ่อม</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {record.repairShop || '-'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">ช่างผู้ดำเนินการ</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {record.technicianName || '-'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">สถานะการรับประกัน</div>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {getWarrantyStatusLabel(record.warrantyStatus)}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Coins className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold">ค่าใช้จ่ายในการซ่อม</div>
                <div className="font-mono font-black text-teal-700 dark:text-teal-400 text-sm">
                  {Number(record.repairCost) > 0
                    ? `฿${Number(record.repairCost).toLocaleString('th-TH')} บาท`
                    : 'ไม่มีค่าใช้จ่าย (฿0)'}
                </div>
              </div>
            </div>
          </div>

          {/* Parts Used Table */}
          {parts.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                รายการอะไหล่ที่เปลี่ยน ({parts.length} รายการ)
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 px-3">ชื่ออะไหล่</th>
                      <th className="py-2 px-3">Part No. / Quote</th>
                      <th className="py-2 px-3 text-center">จำนวน</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {parts.map((p, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {p.name}
                        </td>
                        <td className="py-2 px-3 font-mono text-slate-500">{p.partNo || '-'}</td>
                        <td className="py-2 px-3 text-center font-bold">{p.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Attachments Gallery */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-teal-600" />
                <span>เอกสารใบงานซ่อมและรูปหลักฐาน ({files.length} ไฟล์)</span>
              </div>
            </div>

            {files.length === 0 ? (
              <div className="p-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-center text-slate-400 text-[11px]">
                ยังไม่มีไฟล์แนบในรายการซ่อมนี้ {canManage ? '— กด "แก้ไข / แนบไฟล์เพิ่ม" ด้านล่างเพื่อแนบเอกสารเข้า KU Drive' : ''}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {files.map((f, idx) => {
                  const isKu = f.storage === 'KU_DRIVE' || f.storage === 'KU_DRIVE_LINK';
                  return (
                    <div
                      key={`${f.id}_${idx}`}
                      className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onViewAttachments(
                            `หลักฐานการซ่อม ${record.serviceRecordNo || record.asset?.assetCode || ''}`,
                            files,
                            idx
                          )
                        }
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-teal-600">
                            {f.name}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold">
                              <Cloud className="w-2.5 h-2.5" />
                              {isKu ? 'KU Drive' : 'Google Drive'}
                            </span>
                            {f.size ? <span>• {formatAttachmentSize(f.size)}</span> : null}
                          </div>
                        </div>
                      </button>

                      {f.url.startsWith('https://') && (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-white dark:hover:bg-slate-700 shrink-0"
                          title={`เปิดใน ${isKu ? 'KU Drive' : 'Google Drive'}`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
          <div>
            {canManage && onDelete && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteClick}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? 'กำลังลบ...' : 'ลบรายการ'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canManage && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(record)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>แก้ไข / แนบไฟล์เพิ่ม</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
