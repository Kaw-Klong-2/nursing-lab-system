'use client';

import React, { useMemo, useRef, useState } from 'react';
import { X, Printer, Download, FileText, Loader2, Eye } from 'lucide-react';
import { ProcurementRoundDTO } from '@/lib/procurement-types';
import {
  ProcurementPreviewType,
  renderProcurementPreviewHtml,
} from '@/lib/procurement-preview-html';
import {
  generateStep1PrincipleAndTorDocxBlob,
  generateStep2Kong006DocxBlob,
  generateStep2LoanMemoDocxBlob,
  generateStep3SettlementBundleDocxBlob,
} from '@/lib/procurement-docx';

interface ProcurementPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  round: ProcurementRoundDTO;
  initialDocType: ProcurementPreviewType;
  canDownloadWord?: boolean;
  downloadBlockedMessage?: string;
}

const DOC_OPTIONS: Array<{ type: ProcurementPreviewType; label: string; filenameSuffix: string }> = [
  { type: 'STEP1_PRINCIPLE_TOR', label: 'ไฟล์ 1: ขออนุมัติหลักการ + ตาราง TOR', filenameSuffix: '1_ขออนุมัติหลักการและTOR' },
  { type: 'STEP2_LOAN_MEMO', label: 'ไฟล์ 2: บันทึกขออนุมัติยืมเงิน', filenameSuffix: '2_บันทึกขออนุมัติยืมเงิน' },
  { type: 'STEP2_KONG006', label: 'ไฟล์ 3: สัญญาการยืมเงิน (กง.006)', filenameSuffix: '3_สัญญาการยืมเงิน_กง006' },
  { type: 'STEP3_ALL', label: 'ไฟล์ 4 (ชุดรวม): สรุปผล + ส่งใช้คืน + ใบสำคัญรับเงิน', filenameSuffix: '4_ชุดสรุปผลและส่งใช้คืนเงินยืม' },
  { type: 'STEP3_SUMMARY', label: 'แยกส่วน 4.1: รายงานสรุปผลการซื้อ', filenameSuffix: '4-1_รายงานสรุปผลการซื้อ' },
  { type: 'STEP3_SETTLEMENT', label: 'แยกส่วน 4.2: บันทึกส่งใช้คืนเงินยืม', filenameSuffix: '4-2_บันทึกส่งใช้คืนเงินยืม' },
  { type: 'STEP3_RECEIPT', label: 'แยกส่วน 4.3: ใบสำคัญรับเงิน', filenameSuffix: '4-3_ใบสำคัญรับเงิน' },
];

export async function downloadProcurementDocx(
  round: ProcurementRoundDTO,
  docType: ProcurementPreviewType
): Promise<void> {
  let sealBytes: Uint8Array | null = null;
  if (docType !== 'STEP2_KONG006' && docType !== 'STEP3_RECEIPT') {
    try {
      const res = await fetch('/images/ku-seal.png');
      if (res.ok) {
        sealBytes = new Uint8Array(await res.arrayBuffer());
      }
    } catch {
      // optional seal fallback
    }
  }

  let blob: Blob;
  if (docType === 'STEP1_PRINCIPLE_TOR') {
    blob = await generateStep1PrincipleAndTorDocxBlob(round, sealBytes);
  } else if (docType === 'STEP2_LOAN_MEMO') {
    blob = await generateStep2LoanMemoDocxBlob(round, sealBytes);
  } else if (docType === 'STEP2_KONG006') {
    blob = await generateStep2Kong006DocxBlob(round);
  } else if (docType === 'STEP3_SUMMARY') {
    blob = await generateStep3SettlementBundleDocxBlob(round, sealBytes, 'SUMMARY');
  } else if (docType === 'STEP3_SETTLEMENT') {
    blob = await generateStep3SettlementBundleDocxBlob(round, sealBytes, 'SETTLEMENT');
  } else if (docType === 'STEP3_RECEIPT') {
    blob = await generateStep3SettlementBundleDocxBlob(round, sealBytes, 'RECEIPT');
  } else {
    blob = await generateStep3SettlementBundleDocxBlob(round, sealBytes, 'ALL');
  }

  const meta = DOC_OPTIONS.find((o) => o.type === docType);
  const filename = `${round.roundCode}_${meta?.filenameSuffix || docType}.docx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function ProcurementPreviewModal({
  isOpen,
  onClose,
  round,
  initialDocType,
  canDownloadWord = true,
  downloadBlockedMessage,
}: ProcurementPreviewModalProps) {
  const [docType, setDocType] = useState<ProcurementPreviewType>(initialDocType);
  const [highlightDynamic, setHighlightDynamic] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [warnMsg, setWarnMsg] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setDocType(initialDocType);
      setWarnMsg('');
    }
  }, [isOpen, initialDocType]);

  const html = useMemo(() => {
    if (!isOpen) return '';
    return renderProcurementPreviewHtml(round, docType, '/images/ku-seal.png', { highlightDynamic });
  }, [isOpen, round, docType, highlightDynamic]);

  if (!isOpen) return null;

  const handlePrint = () => {
    iframeRef.current?.contentWindow?.focus();
    iframeRef.current?.contentWindow?.print();
  };

  const handleDownload = async () => {
    if (!canDownloadWord) {
      setWarnMsg(downloadBlockedMessage || 'กรุณากรอกข้อมูลที่จำเป็นให้ครบก่อนดาวน์โหลดเอกสาร Word ครับ');
      return;
    }
    setWarnMsg('');
    setDownloading(true);
    try {
      await downloadProcurementDocx(round, docType);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-2 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-6xl h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 flex-wrap">
            <FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span className="text-sm font-black text-slate-900 dark:text-white">
              พรีวิวเอกสารราชการ A4
            </span>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as ProcurementPreviewType)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none"
            >
              {DOC_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setHighlightDynamic((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                highlightDynamic
                  ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
              title="ไฮไลต์ข้อความที่เติมลงในแบบฟอร์มเป็นสีม่วงเฉพาะในหน้าพรีวิว (ตอนพิมพ์และดาวน์โหลด Word เป็นสีดำล้วนเสมอ)"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  highlightDynamic ? 'bg-purple-600' : 'bg-slate-400'
                }`}
              />
              <Eye className="w-3.5 h-3.5" />
              <span>{highlightDynamic ? 'โหมดตรวจทาน (สีม่วง)' : 'แสดงสีดำล้วน'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ / Save PDF</span>
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:opacity-50 transition cursor-pointer"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>ดาวน์โหลด Word (.docx)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {warnMsg && (
          <div className="px-6 py-2.5 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-200">
            {warnMsg}
          </div>
        )}

        <div className="flex-1 bg-slate-200 dark:bg-slate-950 overflow-hidden">
          <iframe
            ref={iframeRef}
            title="Procurement Document Preview"
            srcDoc={html}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
