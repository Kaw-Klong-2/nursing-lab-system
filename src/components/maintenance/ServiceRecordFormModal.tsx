'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import MaintenanceAttachmentUploader from './MaintenanceAttachmentUploader';
import {
  MaintenanceAttachment,
  normalizeMaintenanceAttachments,
} from '@/lib/maintenance-attachments';
import {
  MaintenanceLogRecord,
  RepairStatusValue,
  ServicePartItem,
  ServiceTypeValue,
  WarrantyStatusValue,
  sanitizePartsUsed,
  toDateInputValue,
} from '@/lib/maintenance-records';

interface ServiceRecordFormModalProps {
  assets: any[];
  initialRecord?: MaintenanceLogRecord | null;
  defaultAssetId?: string;
  currentUser?: { id?: string; name?: string; role?: string } | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export default function ServiceRecordFormModal({
  assets,
  initialRecord,
  defaultAssetId,
  currentUser,
  onClose,
  onSaved,
}: ServiceRecordFormModalProps) {
  const isEdit = Boolean(initialRecord?.id);
  const todayStr = toDateInputValue(new Date());

  const [assetId, setAssetId] = useState<string>(
    initialRecord?.assetId || defaultAssetId || ''
  );
  const [assetQuery, setAssetQuery] = useState('');
  const [serviceRecordNo, setServiceRecordNo] = useState(
    initialRecord?.serviceRecordNo || ''
  );
  const [serviceType, setServiceType] = useState<ServiceTypeValue>(
    (initialRecord?.serviceType as ServiceTypeValue) || 'REPAIR'
  );
  const [status, setStatus] = useState<RepairStatusValue>(
    (initialRecord?.status as RepairStatusValue) || 'COMPLETED'
  );
  const [reportedDate, setReportedDate] = useState(
    toDateInputValue(initialRecord?.reportedDate)
  );
  const [sentDate, setSentDate] = useState(
    toDateInputValue(initialRecord?.sentDate) || todayStr
  );
  const [completedDate, setCompletedDate] = useState(
    toDateInputValue(initialRecord?.completedDate) || (isEdit ? '' : todayStr)
  );
  const [repairShop, setRepairShop] = useState(
    initialRecord?.repairShop || 'ศูนย์ซ่อมบำรุงพัสดุ / ช่างประจำคณะ'
  );
  const [technicianName, setTechnicianName] = useState(
    initialRecord?.technicianName || ''
  );
  const [warrantyStatus, setWarrantyStatus] = useState<WarrantyStatusValue | ''>(
    (initialRecord?.warrantyStatus as WarrantyStatusValue) || ''
  );
  const [repairCost, setRepairCost] = useState<number>(
    Number(initialRecord?.repairCost) || 0
  );
  const [issue, setIssue] = useState(initialRecord?.issue || '');
  const [diagnosis, setDiagnosis] = useState(initialRecord?.diagnosis || '');
  const [technicianNote, setTechnicianNote] = useState(
    initialRecord?.technicianNote || ''
  );
  const [recommendation, setRecommendation] = useState(
    initialRecord?.recommendation || ''
  );
  const [partsUsed, setPartsUsed] = useState<ServicePartItem[]>(
    sanitizePartsUsed(initialRecord?.partsUsed)
  );
  const [attachments, setAttachments] = useState<MaintenanceAttachment[]>(
    normalizeMaintenanceAttachments(initialRecord?.attachments)
  );

  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI Service Record Reader states
  const aiInputRef = useRef<HTMLInputElement | null>(null);
  const [aiParsing, setAiParsing] = useState(false);
  const [aiBanner, setAiBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === assetId) || initialRecord?.asset || null,
    [assets, assetId, initialRecord]
  );

  const filteredAssets = useMemo(() => {
    const q = assetQuery.trim().toLowerCase();
    if (!q) return assets.slice(0, 80);
    return assets
      .filter((a) => {
        const code = (a.assetCode || '').toLowerCase();
        const gov = (a.govAssetCode || '').toLowerCase();
        const name = (a.item?.name || '').toLowerCase();
        const sn = (a.serialNumber || '').toLowerCase();
        const loc = (a.location || '').toLowerCase();
        return (
          code.includes(q) ||
          gov.includes(q) ||
          name.includes(q) ||
          sn.includes(q) ||
          loc.includes(q)
        );
      })
      .slice(0, 80);
  }, [assets, assetQuery]);

  const handleAiParseFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiParsing(true);
    setAiBanner(null);
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('autoUpload', 'true');
      if (currentUser?.name) fd.append('uploadedBy', currentUser.name);

      const res = await fetch('/api/maintenance/parse-service-record', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.extracted) {
        setAiBanner({
          type: 'error',
          text: data?.error || 'AI ไม่สามารถอ่านข้อมูลจากเอกสารนี้ได้ กรุณากรอกข้อมูลด้วยตนเอง',
        });
        return;
      }

      const ex = data.extracted;
      if (ex.serviceRecordNo) setServiceRecordNo(ex.serviceRecordNo);
      if (ex.serviceType) setServiceType(ex.serviceType);
      if (ex.status) setStatus(ex.status);
      if (ex.reportedDate) setReportedDate(ex.reportedDate);
      if (ex.sentDate) setSentDate(ex.sentDate);
      if (ex.completedDate) setCompletedDate(ex.completedDate);
      if (ex.repairShop) setRepairShop(ex.repairShop);
      if (ex.technicianName) setTechnicianName(ex.technicianName);
      if (ex.issue) setIssue(ex.issue);
      if (ex.diagnosis) setDiagnosis(ex.diagnosis);
      if (ex.technicianNote) setTechnicianNote(ex.technicianNote);
      if (ex.recommendation) setRecommendation(ex.recommendation);
      if (ex.warrantyStatus) setWarrantyStatus(ex.warrantyStatus);
      if (typeof ex.repairCost === 'number' && ex.repairCost > 0) setRepairCost(ex.repairCost);
      if (Array.isArray(ex.partsUsed) && ex.partsUsed.length > 0) {
        setPartsUsed(ex.partsUsed);
      }

      if (!assetId && data.matchedAsset?.id) {
        setAssetId(data.matchedAsset.id);
      }

      if (data.attachment) {
        setAttachments((prev) => {
          if (prev.some((p) => p.driveFileId && p.driveFileId === data.attachment.driveFileId)) {
            return prev;
          }
          return [...prev, data.attachment];
        });
      }

      const matchMsg = data.matchedAsset
        ? ` และจับคู่ครุภัณฑ์ "${data.matchedAsset.assetCode} - ${data.matchedAsset.name}" ให้อัตโนมัติ`
        : ex.assetNameHint
          ? ` (พบชื่อเครื่อง "${ex.assetNameHint}" กรุณาเลือกครุภัณฑ์ให้ตรงด้านล่าง)`
          : '';
      const uploadMsg = data.attachment
        ? ' พร้อมอัปโหลดไฟล์แนบเข้า KU Drive เรียบร้อยแล้ว'
        : data.uploadWarning
          ? ` (${data.uploadWarning})`
          : '';

      setAiBanner({
        type: 'success',
        text: `AI อ่านใบงานซ่อมและกรอกข้อมูลให้เรียบร้อยแล้ว${matchMsg}${uploadMsg} — กรุณาตรวจสอบความถูกต้องก่อนกดบันทึก`,
      });
    } catch {
      setAiBanner({
        type: 'error',
        text: 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI อ่านใบงานซ่อม',
      });
    } finally {
      setAiParsing(false);
      if (aiInputRef.current) aiInputRef.current.value = '';
    }
  };

  const addPartRow = () => {
    setPartsUsed((prev) => [...prev, { name: '', partNo: '', qty: 1, cost: 0 }]);
  };

  const updatePartRow = (idx: number, field: keyof ServicePartItem, value: string | number) => {
    setPartsUsed((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removePartRow = (idx: number) => {
    setPartsUsed((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (uploadingFiles || aiParsing) {
      setErrorMsg('กรุณารอให้อัปโหลดไฟล์หรือ AI อ่านเอกสารเสร็จสิ้นก่อนกดบันทึก');
      return;
    }
    if (!assetId) {
      setErrorMsg('กรุณาเลือกครุภัณฑ์ / หุ่นจำลองที่ต้องการบันทึกประวัติซ่อม');
      return;
    }
    if (!issue.trim()) {
      setErrorMsg('กรุณาระบุอาการชำรุดหรือรายละเอียดงานซ่อม');
      return;
    }

    setSubmitting(true);
    try {
      const cleanParts = partsUsed.filter((p) => p.name.trim());
      const payload = {
        action: 'CREATE_RECORD',
        assetId,
        serviceRecordNo: serviceRecordNo.trim() || null,
        serviceType,
        status,
        reportedDate: reportedDate || null,
        sentDate: sentDate || null,
        completedDate: status === 'COMPLETED' ? completedDate || todayStr : completedDate || null,
        repairShop: repairShop.trim() || null,
        technicianName: technicianName.trim() || null,
        warrantyStatus: warrantyStatus || null,
        repairCost: Number(repairCost) || 0,
        issue: issue.trim(),
        diagnosis: diagnosis.trim() || null,
        technicianNote: technicianNote.trim() || null,
        recommendation: recommendation.trim() || null,
        partsUsed: cleanParts,
        attachments,
        userId: currentUser?.id,
      };

      const url = isEdit ? `/api/maintenance/${initialRecord!.id}` : '/api/maintenance';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'ไม่สามารถบันทึกใบงานซ่อมได้');
        return;
      }

      await onSaved();
      onClose();
    } catch {
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-sm">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                {isEdit ? 'แก้ไขใบงานซ่อม & จัดการไฟล์หลักฐาน' : 'บันทึกใบงานซ่อมแซม (Service Record)'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                กรอกบังคับเฉพาะ ครุภัณฑ์ และ อาการชำรุด — ช่องอื่นกรอกตามเอกสารที่มี หรือใช้ AI อ่านไฟล์ PDF/รูปได้เลย
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 text-xs flex-1">
          {/* AI Service Record Auto-Fill Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 via-teal-50/70 to-emerald-50 dark:from-indigo-950/40 dark:via-teal-950/30 dark:to-emerald-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                    AI ช่วยอ่านใบงานซ่อมจากบริษัท (PDF / รูปถ่าย Service Record)
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    อัปโหลดไฟล์ใบงานซ่อมเพียงครั้งเดียว AI จะดึงเลขที่ใบงาน วันที่ บริษัท ช่าง สาเหตุ สรุปผล กรอกลงฟอร์ม พร้อมเก็บไฟล์ลง KU Drive ให้อัตโนมัติ
                  </div>
                </div>
              </div>

              <input
                ref={aiInputRef}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={handleAiParseFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={aiParsing}
                onClick={() => aiInputRef.current?.click()}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
              >
                {aiParsing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>AI กำลังอ่านเอกสาร...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>เลือก PDF / รูปให้ AI อ่าน</span>
                  </>
                )}
              </button>
            </div>

            {aiBanner && (
              <div
                className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 ${
                  aiBanner.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                }`}
              >
                {aiBanner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{aiBanner.text}</span>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Equipment Selection & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-2">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                ครุภัณฑ์ / หุ่นจำลองที่ซ่อมบำรุง <span className="text-rose-500">*</span>
              </label>

              {selectedAsset && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {selectedAsset.item?.name}
                    </div>
                    <div className="text-[11px] font-mono text-teal-700 dark:text-teal-300">
                      {selectedAsset.assetCode}
                      {selectedAsset.govAssetCode ? ` • เลขครุภัณฑ์: ${selectedAsset.govAssetCode}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAssetId('')}
                    className="text-[11px] font-bold text-teal-700 dark:text-teal-300 hover:underline shrink-0 cursor-pointer"
                  >
                    เปลี่ยนเครื่อง
                  </button>
                </div>
              )}

              {!selectedAsset && (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={assetQuery}
                      onChange={(e) => setAssetQuery(e.target.value)}
                      placeholder="พิมพ์ค้นหาชื่อครุภัณฑ์, รหัสแล็บ (EQ-...), เลขครุภัณฑ์ราชการ..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <select
                    required
                    value={assetId}
                    onChange={(e) => setAssetId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="">-- เลือกครุภัณฑ์ ({filteredAssets.length} รายการ) --</option>
                    {filteredAssets.map((a) => (
                      <option key={a.id} value={a.id}>
                        [{a.assetCode}] {a.item?.name} {a.location ? `(${a.location})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Repair Status */}
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                สถานะงานซ่อม
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  {
                    val: 'COMPLETED' as RepairStatusValue,
                    label: '✅ ซ่อมเสร็จ / บันทึกประวัติ',
                    desc: 'เก็บประวัติ & ไฟล์แนบ ไม่ล็อกเครื่อง',
                    activeClass:
                      'bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 ring-2 ring-emerald-500/20',
                  },
                  {
                    val: 'UNDER_REPAIR' as RepairStatusValue,
                    label: '🔧 กำลังส่งซ่อม',
                    desc: 'เปลี่ยนสถานะเครื่องเป็นส่งซ่อมทันที',
                    activeClass:
                      'bg-amber-50 border-amber-500 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 ring-2 ring-amber-500/20',
                  },
                  {
                    val: 'CANNOT_REPAIR' as RepairStatusValue,
                    label: '⛔ ซ่อมไม่ได้ / รอจำหน่าย',
                    desc: 'งดใช้และติดสถานะชำรุด',
                    activeClass:
                      'bg-rose-50 border-rose-500 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 ring-2 ring-rose-500/20',
                  },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setStatus(opt.val);
                      if (opt.val === 'COMPLETED' && !completedDate) {
                        setCompletedDate(todayStr);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      status === opt.val
                        ? opt.activeClass
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-xs">{opt.label}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Service Record No & Service Type */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                เลขที่ใบงานซ่อม (Service Record No.)
              </label>
              <input
                type="text"
                value={serviceRecordNo}
                onChange={(e) => setServiceRecordNo(e.target.value)}
                placeholder="เช่น UR-SER-MAT-MSH-2026-00561"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                ประเภทงาน (Service Type)
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceTypeValue)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="REPAIR">งานซ่อมแซม (Repair)</option>
                <option value="PART_REPLACEMENT">เปลี่ยนอะไหล่ / บำรุงรักษา (Part Replacement)</option>
                <option value="INSPECTION">งานตรวจเช็ค / สอบเทียบ (Inspection / Calibration)</option>
              </select>
            </div>
          </div>

          {/* Section 2: Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                วันที่แจ้งซ่อม
              </label>
              <input
                type="date"
                value={reportedDate}
                onChange={(e) => setReportedDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                วันที่ส่งซ่อม / รับงาน
              </label>
              <input
                type="date"
                value={sentDate}
                onChange={(e) => setSentDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                วันที่ปิดงาน / ซ่อมเสร็จ
              </label>
              <input
                type="date"
                value={completedDate}
                onChange={(e) => setCompletedDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          {/* Section 3: Technical Details */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                อาการชำรุด / รายละเอียดปัญหา (Problem Description) <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="เช่น แบตเตอรี่ชาร์จไฟไม่เข้า / แจ้งซ่อมเปลี่ยนแบตเตอรี่เครื่องชั่งน้ำหนัก"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  สาเหตุที่ตรวจพบ (Cause / Diagnosis)
                </label>
                <textarea
                  rows={2}
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="เช่น อายุการทำงานของแบตเตอรี่เสื่อมสภาพ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  สรุปผลการแก้ไข (Conclusion)
                </label>
                <textarea
                  rows={2}
                  value={technicianNote}
                  onChange={(e) => setTechnicianNote(e.target.value)}
                  placeholder="เช่น เปลี่ยนแบตตัวใหม่พร้อมใช้งานเรียบร้อย แนะนำการชาร์จ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                คำแนะนำหลังการซ่อม (Recommendation)
              </label>
              <input
                type="text"
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                placeholder="เช่น พบปัญหาแจ้งบริษัท / แนะนำให้ชาร์จเมื่อแบตเตอรี่ต่ำกว่า 20%"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
          </div>

          {/* Section 4: Vendor, Technician, Warranty & Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                บริษัทผู้ให้บริการ / ศูนย์ซ่อม
              </label>
              <input
                type="text"
                value={repairShop}
                onChange={(e) => setRepairShop(e.target.value)}
                placeholder="เช่น Upright Simulation CO.,LTD / ช่างประจำคณะ"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อช่างผู้ดำเนินการ (Technical Specialist)
              </label>
              <input
                type="text"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="เช่น ศุภโชค บุตรสุริย์"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                สถานะการรับประกัน / สิทธิ์บริการ
              </label>
              <select
                value={warrantyStatus}
                onChange={(e) => {
                  const val = e.target.value as WarrantyStatusValue | '';
                  setWarrantyStatus(val);
                  if (val === 'IN_WARRANTY' || val === 'FREE_SERVICE') {
                    setRepairCost(0);
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="">-- ไม่ระบุ --</option>
                <option value="IN_WARRANTY">ในประกัน (ไม่มีค่าใช้จ่าย)</option>
                <option value="FREE_SERVICE">บริการฟรี / ซ่อมเอง (฿0)</option>
                <option value="OUT_OF_WARRANTY">นอกประกัน (มีค่าใช้จ่าย)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                ค่าใช้จ่ายในการซ่อม (บาท)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={repairCost}
                onChange={(e) => setRepairCost(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold"
              />
            </div>
          </div>

          {/* Section 5: Parts Used */}
          <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                รายการอะไหล่ที่เปลี่ยน (Parts Used — ไม่บังคับ)
              </label>
              <button
                type="button"
                onClick={addPartRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 text-[11px] font-bold hover:bg-teal-50 dark:hover:bg-teal-950/40 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>เพิ่มรายการอะไหล่</span>
              </button>
            </div>

            {partsUsed.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                ยังไม่มีรายการอะไหล่ (กด &quot;+ เพิ่มรายการอะไหล่&quot; หากมีการเปลี่ยนชิ้นส่วน)
              </p>
            ) : (
              <div className="space-y-2">
                {partsUsed.map((part, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="ชื่ออะไหล่ เช่น แบตเตอรี่ 6V"
                      value={part.name}
                      onChange={(e) => updatePartRow(idx, 'name', e.target.value)}
                      className="col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Part No. / Quote"
                      value={part.partNo || ''}
                      onChange={(e) => updatePartRow(idx, 'partNo', e.target.value)}
                      className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="จำนวน"
                      value={part.qty}
                      onChange={(e) => updatePartRow(idx, 'qty', Math.max(1, Number(e.target.value) || 1))}
                      className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-center"
                    />
                    <button
                      type="button"
                      onClick={() => removePartRow(idx)}
                      className="col-span-2 flex items-center justify-center p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                      title="ลบแถวนี้"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 6: KU Drive / Cloud Drive Attachments */}
          <MaintenanceAttachmentUploader
            attachments={attachments}
            onChange={setAttachments}
            assetId={assetId || undefined}
            assetCode={selectedAsset?.assetCode}
            uploadedBy={currentUser?.name}
            userId={currentUser?.id}
            defaultCategory={status === 'COMPLETED' ? 'RECEIPT' : 'REPORT'}
            compact
            onUploadingChange={setUploadingFiles}
            label="ไฟล์ใบงานซ่อม / รายงาน / รูปหลักฐาน (จัดเก็บใน KU Drive)"
            helperText="แนบเพิ่มหรือลบไฟล์ได้ตลอดเวลา รองรับ PDF, รูปถ่าย, Word, Excel สูงสุด 5 ไฟล์"
          />
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={submitting || uploadingFiles || aiParsing}
            onClick={handleSubmit}
            className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            ) : uploadingFiles ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>กำลังอัปโหลดไฟล์...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isEdit ? 'บันทึกการแก้ไขใบงาน' : 'บันทึกใบงานซ่อม'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
