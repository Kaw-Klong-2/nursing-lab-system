'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckSquare,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Gift,
  Loader2,
  Printer,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Square,
  Users,
  X,
} from 'lucide-react';
import {
  formatMemoDateText,
  THAI_MONTHS,
  type MemoUrgencyLevel,
} from '@/lib/ac-memo-docx';
import { formatTermName, toLegacySemesterCode } from '@/lib/academicTerm';
import {
  buildCourseConsumableAttachmentPrintHtml,
  buildCourseConsumableMemoPrintHtml,
  DEFAULT_COURSE_CONSUMABLE_MEMO_CONFIG,
  downloadCourseConsumableAttachmentExcel,
  downloadCourseConsumableMemoDocx,
  formatCourseListText,
  formatCurrencyAmount,
  hasDonatedItemsInCourses,
  type CourseConsumableMemoConfig,
  type CourseConsumableSummaryCourse,
} from '@/lib/course-consumable-memo-docx';
import { numberToThaiBahtText } from '@/lib/procurement-types';
import { formatUserName } from '@/lib/user-utils';
import ThaiDatePicker from '@/components/common/ThaiDatePicker';

interface CourseConsumableMemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: CourseConsumableSummaryCourse[];
  currentTerm?: { term?: string; academicYear?: string } | null;
}

type EditorTab = 'courses' | 'content' | 'signers';

interface StaffOption {
  id: string;
  prefix?: string | null;
  name: string;
  department?: string | null;
  role?: string | null;
}

interface TermKeyOption {
  key: string; // e.g. "2569::1"
  semesterCode: string; // "1" | "2" | "3"
  termLabel: string; // "ภาคต้น" | "ภาคปลาย" | "ภาคฤดูร้อน"
  academicYear: string; // "2569"
  courseCount: number;
  usedCourseCount: number;
}

function makeTermKey(semester: string, academicYear: string): string {
  return `${String(academicYear || '2569').trim()}::${toLegacySemesterCode(semester)}`;
}

function formatStaffParenName(staff: StaffOption): string {
  const full = formatUserName(staff).trim();
  if (!full) return '';
  return full.startsWith('(') && full.endsWith(')') ? full : `(${full})`;
}

export default function CourseConsumableMemoModal({
  isOpen,
  onClose,
  courses,
  currentTerm,
}: CourseConsumableMemoModalProps) {
  const [config, setConfig] = useState<CourseConsumableMemoConfig>(
    DEFAULT_COURSE_CONSUMABLE_MEMO_CONFIG
  );
  const [activeTab, setActiveTab] = useState<EditorTab>('courses');
  const [staffList, setStaffList] = useState<StaffOption[]>([]);

  // Available academic terms derived from courses + currentTerm
  const termOptions = useMemo<TermKeyOption[]>(() => {
    const map = new Map<string, TermKeyOption>();

    for (const c of courses || []) {
      const semCode = toLegacySemesterCode(c.semester);
      const year = String(c.academicYear || '2569').trim();
      const key = `${year}::${semCode}`;
      const hasUsage = (c.itemsUsed || []).length > 0 || Number(c.totalExpense || 0) > 0;
      const existing = map.get(key);
      if (existing) {
        existing.courseCount += 1;
        if (hasUsage) existing.usedCourseCount += 1;
      } else {
        map.set(key, {
          key,
          semesterCode: semCode,
          termLabel: formatTermName(semCode),
          academicYear: year,
          courseCount: 1,
          usedCourseCount: hasUsage ? 1 : 0,
        });
      }
    }

    if (currentTerm?.academicYear) {
      const semCode = toLegacySemesterCode(currentTerm.term || '1');
      const year = String(currentTerm.academicYear).trim();
      const key = `${year}::${semCode}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          semesterCode: semCode,
          termLabel: formatTermName(semCode),
          academicYear: year,
          courseCount: 0,
          usedCourseCount: 0,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const yDiff = Number(b.academicYear) - Number(a.academicYear);
      if (yDiff !== 0) return yDiff;
      return Number(b.semesterCode) - Number(a.semesterCode);
    });
  }, [courses, currentTerm]);

  const defaultTermKey = useMemo(() => {
    if (currentTerm?.academicYear) {
      const k = makeTermKey(currentTerm.term || '1', currentTerm.academicYear);
      if (termOptions.some((t) => t.key === k)) return k;
    }
    return termOptions[0]?.key || '2569::1';
  }, [currentTerm, termOptions]);

  const [selectedTermKey, setSelectedTermKey] = useState<string>(defaultTermKey);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [customCoursesText, setCustomCoursesText] = useState<string>('');
  const [useCustomCoursesText, setUseCustomCoursesText] = useState<boolean>(false);

  // Financial & Donation overrides
  const [useCustomTotal, setUseCustomTotal] = useState<boolean>(false);
  const [customTotalInput, setCustomTotalInput] = useState<string>('');
  const [customBahtText, setCustomBahtText] = useState<string>('');
  const [donationOverride, setDonationOverride] = useState<boolean | null>(null);

  // Memo date settings
  const now = new Date();
  const [blankDay, setBlankDay] = useState<boolean>(true);
  const [docMonth, setDocMonth] = useState<number>(now.getMonth() + 1);
  const [docYearCE, setDocYearCE] = useState<number>(now.getFullYear());
  const [docIsoDate, setDocIsoDate] = useState<string>(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  );

  // UI & Action states
  const [highlightDynamic, setHighlightDynamic] = useState<boolean>(true);
  const [loadingConfig, setLoadingConfig] = useState<boolean>(false);
  const [savingConfig, setSavingConfig] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [exportingDocx, setExportingDocx] = useState<boolean>(false);
  const [exportingExcel, setExportingExcel] = useState<boolean>(false);

  // Courses filtered by selected term
  const termCourses = useMemo(() => {
    const [year, semCode] = selectedTermKey.split('::');
    return (courses || []).filter(
      (c) =>
        String(c.academicYear || '').trim() === year &&
        toLegacySemesterCode(c.semester) === semCode
    );
  }, [courses, selectedTermKey]);

  const selectedTermInfo = useMemo(() => {
    const found = termOptions.find((t) => t.key === selectedTermKey);
    if (found) return found;
    const [year, semCode] = selectedTermKey.split('::');
    return {
      key: selectedTermKey,
      semesterCode: semCode || '1',
      termLabel: formatTermName(semCode || '1'),
      academicYear: year || '2569',
      courseCount: termCourses.length,
      usedCourseCount: termCourses.filter(
        (c) => (c.itemsUsed || []).length > 0 || Number(c.totalExpense || 0) > 0
      ).length,
    };
  }, [selectedTermKey, termOptions, termCourses]);

  // Initialize modal on open: fetch saved config & staff list, reset selection to default term
  useEffect(() => {
    if (!isOpen) return;

    setSelectedTermKey(defaultTermKey);
    setUseCustomCoursesText(false);
    setCustomCoursesText('');
    setUseCustomTotal(false);
    setCustomTotalInput('');
    setCustomBahtText('');
    setDonationOverride(null);
    setSaveMessage(null);

    let cancelled = false;
    setLoadingConfig(true);

    Promise.all([
      fetch('/api/courses/consumable-memo-config')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch('/api/users?role=APPROVER')
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ])
      .then(([cfgJson, staffJson]) => {
        if (cancelled) return;
        if (cfgJson?.success && cfgJson.config) {
          setConfig(cfgJson.config);
        }
        if (Array.isArray(staffJson)) {
          setStaffList(staffJson);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingConfig(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, defaultTermKey]);

  // Auto-select courses with actual usage whenever term changes or modal opens
  useEffect(() => {
    if (!isOpen) return;
    const withUsage = termCourses.filter(
      (c) => (c.itemsUsed || []).length > 0 || Number(c.totalExpense || 0) > 0
    );
    const initialIds =
      withUsage.length > 0 ? withUsage.map((c) => c.id) : termCourses.map((c) => c.id);
    setSelectedCourseIds(initialIds);
    setDonationOverride(null);
  }, [isOpen, selectedTermKey, termCourses]);

  const selectedCourses = useMemo(
    () => termCourses.filter((c) => selectedCourseIds.includes(c.id)),
    [termCourses, selectedCourseIds]
  );

  const autoCoursesText = useMemo(
    () => formatCourseListText(selectedCourses),
    [selectedCourses]
  );

  const effectiveCoursesText = useMemo(() => {
    if (useCustomCoursesText && customCoursesText.trim()) {
      return customCoursesText.trim();
    }
    return autoCoursesText;
  }, [useCustomCoursesText, customCoursesText, autoCoursesText]);

  const autoTotalAmount = useMemo(() => {
    const sum = selectedCourses.reduce((acc, c) => acc + Number(c.totalExpense || 0), 0);
    return Number(sum.toFixed(2));
  }, [selectedCourses]);

  const effectiveTotalAmount = useMemo(() => {
    if (useCustomTotal) {
      const parsed = Number(String(customTotalInput).replace(/,/g, ''));
      if (Number.isFinite(parsed) && parsed >= 0) {
        return Number(parsed.toFixed(2));
      }
    }
    return autoTotalAmount;
  }, [useCustomTotal, customTotalInput, autoTotalAmount]);

  const autoHasDonation = useMemo(
    () => hasDonatedItemsInCourses(selectedCourses),
    [selectedCourses]
  );

  const includeDonationNote = donationOverride !== null ? donationOverride : autoHasDonation;

  const docDateText = useMemo(() => {
    if (blankDay) {
      return formatMemoDateText({
        blankDay: true,
        month: docMonth,
        yearCE: docYearCE,
        useThaiDigits: config.useThaiDigitsMemo,
      });
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(docIsoDate);
    if (m) {
      return formatMemoDateText({
        blankDay: false,
        day: Number(m[3]),
        month: Number(m[2]),
        yearCE: Number(m[1]),
        useThaiDigits: config.useThaiDigitsMemo,
      });
    }
    return formatMemoDateText({
      blankDay: true,
      month: docMonth,
      yearCE: docYearCE,
      useThaiDigits: config.useThaiDigitsMemo,
    });
  }, [blankDay, docMonth, docYearCE, docIsoDate, config.useThaiDigitsMemo]);

  const renderParams = useMemo(
    () => ({
      config,
      termLabel: selectedTermInfo.termLabel,
      academicYear: selectedTermInfo.academicYear,
      docDateText,
      coursesText: effectiveCoursesText,
      totalAmount: effectiveTotalAmount,
      includeDonationNote,
      customBahtText: customBahtText.trim() || undefined,
    }),
    [
      config,
      selectedTermInfo.termLabel,
      selectedTermInfo.academicYear,
      docDateText,
      effectiveCoursesText,
      effectiveTotalAmount,
      includeDonationNote,
      customBahtText,
    ]
  );

  const previewHtml = useMemo(() => {
    if (!isOpen) return '';
    return buildCourseConsumableMemoPrintHtml(renderParams, '/images/ku-seal.png', {
      highlightDynamic,
      autoPrint: false,
    });
  }, [isOpen, renderParams, highlightDynamic]);

  const updateField = <K extends keyof CourseConsumableMemoConfig>(
    key: K,
    value: CourseConsumableMemoConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setSaveMessage(null);
  };

  const toggleCourseSelection = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleSelectUsedOnly = () => {
    const usedIds = termCourses
      .filter((c) => (c.itemsUsed || []).length > 0 || Number(c.totalExpense || 0) > 0)
      .map((c) => c.id);
    setSelectedCourseIds(usedIds);
  };

  const handleSelectAllCourses = () => {
    setSelectedCourseIds(termCourses.map((c) => c.id));
  };

  const handleClearCourses = () => {
    setSelectedCourseIds([]);
  };

  const handleSaveDefaultConfig = async () => {
    setSavingConfig(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/courses/consumable-memo-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        alert(json.error || 'ไม่สามารถบันทึกค่าตั้งต้นได้');
        return;
      }
      setConfig(json.config);
      setSaveMessage('บันทึกค่าตั้งต้นของคณะแล้ว');
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อเพื่อบันทึกค่าตั้งต้น');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleResetDefault = () => {
    if (!confirm('ต้องการคืนค่าข้อความและรายชื่อผู้ลงนามกลับเป็นค่าต้นฉบับของระบบใช่หรือไม่?')) {
      return;
    }
    setConfig(DEFAULT_COURSE_CONSUMABLE_MEMO_CONFIG);
    setSaveMessage('คืนค่าต้นฉบับในตัวอย่างแล้ว (กดบันทึกหากต้องการบันทึกทับบนระบบ)');
  };

  const handleDownloadDocx = async () => {
    setExportingDocx(true);
    try {
      await downloadCourseConsumableMemoDocx(renderParams);
    } catch (err) {
      console.error('Failed to generate consumable memo docx:', err);
      alert('ไม่สามารถสร้างไฟล์ Word (.docx) ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setExportingDocx(false);
    }
  };

  const handlePrintMemo = () => {
    const win = window.open('', '_blank');
    if (!win) {
      alert('กรุณาอนุญาตให้เบราว์เซอร์เปิดหน้าต่าง Pop-up เพื่อพิมพ์เอกสาร');
      return;
    }
    const sealUrl = `${window.location.origin}/images/ku-seal.png`;
    const html = buildCourseConsumableMemoPrintHtml(renderParams, sealUrl, {
      highlightDynamic: false,
      autoPrint: true,
    });
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  const buildAttachmentParams = () => ({
    termLabel: selectedTermInfo.termLabel,
    academicYear: selectedTermInfo.academicYear,
    courses: selectedCourses,
    grandTotal: effectiveTotalAmount,
    includeDonationNote,
    donationNoteText: config.donationNoteText,
    useThaiDigits: config.useThaiDigitsAttachment,
    reporterName: config.signer1Name,
    reporterTitle: config.signer1Title,
  });

  const handlePrintAttachment = () => {
    if (selectedCourses.length === 0) {
      alert('กรุณาเลือกอย่างน้อย 1 รายวิชาเพื่อพิมพ์เอกสารแนบ');
      return;
    }
    const win = window.open('', '_blank');
    if (!win) {
      alert('กรุณาอนุญาตให้เบราว์เซอร์เปิดหน้าต่าง Pop-up เพื่อพิมพ์เอกสาร');
      return;
    }
    const html = buildCourseConsumableAttachmentPrintHtml(buildAttachmentParams());
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  const handleDownloadAttachmentExcel = async () => {
    if (selectedCourses.length === 0) {
      alert('กรุณาเลือกอย่างน้อย 1 รายวิชาเพื่อดาวน์โหลดไฟล์ Excel เอกสารแนบ');
      return;
    }
    setExportingExcel(true);
    try {
      await downloadCourseConsumableAttachmentExcel(buildAttachmentParams());
    } catch (err) {
      console.error('Failed to export attachment Excel:', err);
      alert('ไม่สามารถสร้างไฟล์ Excel เอกสารแนบได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setExportingExcel(false);
    }
  };

  const applyStaffToSigner = (
    staffId: string,
    nameField: 'signer1Name' | 'signer2Name' | 'signer3Name' | 'signer4Name',
    titleField: 'signer1Title' | 'signer2Title' | 'signer3Title' | 'signer4Title'
  ) => {
    if (!staffId) return;
    const found = staffList.find((s) => s.id === staffId);
    if (!found) return;
    updateField(nameField, formatStaffParenName(found));
    if (found.department && found.department.trim()) {
      updateField(titleField, found.department.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consumable-memo-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-[1380px] h-[94vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="consumable-memo-modal-title"
                  className="text-base font-black tracking-tight truncate"
                >
                  ออกบันทึกข้อความสรุปการใช้วัสดุสิ้นเปลือง
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  เฉพาะแอดมิน
                </span>
              </div>
              <p className="text-[11px] text-teal-100 truncate">
                มาตรฐานสารบรรณ A4 (TH SarabunPSK / Thai Distributed) พร้อมเอกสารแนบตารางหลายรายวิชา (A4 &amp; Excel)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer shrink-0"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 2-Column Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left Side: Controls & Tabs */}
          <div className="lg:col-span-5 border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0 bg-slate-50/70 dark:bg-slate-950/50">
            {/* Tabs Bar */}
            <div className="px-4 pt-3 pb-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'courses'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">1. รายวิชา &amp; ยอด</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'content'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Settings2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">2. เนื้อหาบันทึก</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('signers')}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'signers'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">3. ผู้ลงนาม 4 ขั้น</span>
              </button>
            </div>

            {/* Scrollable Form Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {loadingConfig && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 text-xs font-bold">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>กำลังโหลดค่าตั้งต้นของคณะ...</span>
                </div>
              )}

              {/* TAB 1: Courses, Term, Date, Total, Numeral Switches */}
              {activeTab === 'courses' && (
                <div className="space-y-3.5">
                  {/* Academic Term Selector */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <label className="block text-xs font-black text-slate-800 dark:text-slate-100">
                      ภาคเรียนและปีการศึกษา
                    </label>
                    <select
                      value={selectedTermKey}
                      onChange={(e) => setSelectedTermKey(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      {termOptions.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.termLabel} ปีการศึกษา {t.academicYear} ({t.courseCount} วิชา / มีเบิกใช้{' '}
                          {t.usedCourseCount} วิชา)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Course Multi-Select List */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                        เลือกรายวิชาใน{selectedTermInfo.termLabel} ({selectedCourses.length}/
                        {termCourses.length})
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={handleSelectUsedOnly}
                          className="px-2 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[10px] font-bold hover:bg-teal-100 transition cursor-pointer"
                        >
                          เฉพาะที่มีเบิกใช้
                        </button>
                        <button
                          type="button"
                          onClick={handleSelectAllCourses}
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold hover:bg-slate-200 transition cursor-pointer"
                        >
                          เลือกทั้งหมด
                        </button>
                        <button
                          type="button"
                          onClick={handleClearCourses}
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-bold hover:bg-slate-200 transition cursor-pointer"
                        >
                          ล้าง
                        </button>
                      </div>
                    </div>

                    {termCourses.length === 0 ? (
                      <div className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                        ไม่พบรายวิชาใน{selectedTermInfo.termLabel} ปีการศึกษา{' '}
                        {selectedTermInfo.academicYear}
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                        {termCourses.map((c) => {
                          const checked = selectedCourseIds.includes(c.id);
                          const itemCount = (c.itemsUsed || []).length;
                          const donated = hasDonatedItemsInCourses([c]);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => toggleCourseSelection(c.id)}
                              className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border transition cursor-pointer select-none ${
                                checked
                                  ? 'bg-teal-50/70 dark:bg-teal-950/30 border-teal-300 dark:border-teal-700'
                                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/70 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <span className="mt-0.5 text-teal-600 dark:text-teal-400 shrink-0">
                                {checked ? (
                                  <CheckSquare className="w-4 h-4" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400" />
                                )}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {c.code} {c.name}
                                  </span>
                                  <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 shrink-0">
                                    ฿{formatCurrencyAmount(Number(c.totalExpense || 0), false)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 flex-wrap">
                                  <span>{itemCount} รายการวัสดุ</span>
                                  <span>• นิสิต {Number(c.studentCount || 0)} คน</span>
                                  {donated && (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-bold">
                                      <Gift className="w-2.5 h-2.5" />
                                      มีวัสดุบริจาค (0 บาท)
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Total & Donation Summary */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                        มูลค่ารวมของวัสดุสิ้นเปลือง
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useCustomTotal}
                          onChange={(e) => {
                            const next = e.target.checked;
                            setUseCustomTotal(next);
                            if (next && !customTotalInput) {
                              setCustomTotalInput(autoTotalAmount.toFixed(2));
                            }
                          }}
                          className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span>แก้ไขยอดเอง</span>
                      </label>
                    </div>

                    {useCustomTotal ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={customTotalInput}
                            onChange={(e) => setCustomTotalInput(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-black text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setCustomTotalInput(autoTotalAmount.toFixed(2));
                              setCustomBahtText('');
                            }}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                          >
                            ดึงยอดอัตโนมัติ
                          </button>
                        </div>
                        <input
                          type="text"
                          value={customBahtText}
                          onChange={(e) => setCustomBahtText(e.target.value)}
                          placeholder={`คำอ่านอัตโนมัติ: ${numberToThaiBahtText(effectiveTotalAmount)}`}
                          className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
                        <div className="text-sm font-black text-emerald-800 dark:text-emerald-300">
                          {formatCurrencyAmount(effectiveTotalAmount, false)} บาท
                        </div>
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          ({numberToThaiBahtText(effectiveTotalAmount)})
                        </div>
                      </div>
                    )}

                    {/* Donation Sentence Toggle */}
                    <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={includeDonationNote}
                        onChange={(e) => setDonationOverride(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                        <b className="text-slate-900 dark:text-white">
                          ใส่ประโยควัสดุไม่คิดมูลค่า (บริจาค)
                        </b>{' '}
                        {autoHasDonation ? (
                          <span className="text-amber-700 dark:text-amber-400 font-bold">
                            — ตรวจพบวัสดุ 0 บาทในวิชาที่เลือก
                          </span>
                        ) : (
                          <span className="text-slate-400">— ไม่พบรายการ 0 บาท</span>
                        )}
                      </span>
                    </label>
                  </div>

                  {/* Document Number & Date */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="text-xs font-black text-slate-800 dark:text-slate-100">
                      เลขที่หนังสือและวันที่บันทึกข้อความ
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          เลขที่หนังสือ (นำหน้า)
                        </label>
                        <input
                          type="text"
                          value={config.docNumberPrefix}
                          onChange={(e) => updateField('docNumberPrefix', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          เลขต่อท้าย (เว้นว่างได้)
                        </label>
                        <input
                          type="text"
                          value={config.docNumberSuffix}
                          onChange={(e) => updateField('docNumberSuffix', e.target.value)}
                          placeholder="เว้นว่างไว้เขียนมือ"
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blankDay}
                        onChange={(e) => setBlankDay(e.target.checked)}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span>เว้นเลขวันไว้เติมมือ (ใส่เฉพาะเดือน + พ.ศ. ตามต้นฉบับ)</span>
                    </label>

                    {blankDay ? (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={docMonth}
                          onChange={(e) => setDocMonth(Number(e.target.value))}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                        >
                          {THAI_MONTHS.map((m, idx) => (
                            <option key={m} value={idx + 1}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          value={docYearCE + 543}
                          onChange={(e) => {
                            const be = Number(e.target.value);
                            if (be >= 2500 && be <= 2700) setDocYearCE(be - 543);
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                    ) : (
                      <ThaiDatePicker
                        value={docIsoDate}
                        onChange={(nextIso) => setDocIsoDate(nextIso)}
                        allowClear={false}
                        compact
                      />
                    )}
                  </div>

                  {/* Independent Numeral Style Switches */}
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black text-slate-800 dark:text-slate-100">
                      รูปแบบตัวเลข (แยกอิสระระหว่างบันทึกข้อความและตารางเอกสารแนบ)
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.useThaiDigitsMemo}
                        onChange={(e) => updateField('useThaiDigitsMemo', e.target.checked)}
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span>
                        <b>บันทึกข้อความ (Word / A4):</b> ใช้เลขไทย (๐-๙){' '}
                        <span className="text-[10px] text-teal-600 dark:text-teal-400 font-bold">
                          (ค่าเริ่มต้น)
                        </span>
                      </span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.useThaiDigitsAttachment}
                        onChange={(e) =>
                          updateField('useThaiDigitsAttachment', e.target.checked)
                        }
                        className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span>
                        <b>ตารางเอกสารแนบแต่ละรายวิชา (A4 / Excel):</b> เปลี่ยนเป็นเลขไทย{' '}
                        <span className="text-[10px] text-slate-500">
                          (ปกติคงเป็นเลขอารบิก)
                        </span>
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: Memo Text Content */}
              {activeTab === 'content' && (
                <div className="space-y-3">
                  <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ชั้นความเร็ว (มุมขวาบน)
                      </label>
                      <select
                        value={config.urgencyLevel}
                        onChange={(e) =>
                          updateField('urgencyLevel', e.target.value as MemoUrgencyLevel)
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      >
                        <option value="">ปกติ (ไม่ระบุ)</option>
                        <option value="ด่วน">ด่วน</option>
                        <option value="ด่วนมาก">ด่วนมาก</option>
                        <option value="ด่วนที่สุด">ด่วนที่สุด</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ส่วนงาน
                      </label>
                      <input
                        type="text"
                        value={config.departmentLine}
                        onChange={(e) => updateField('departmentLine', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        คำขึ้นต้นเรื่อง (ต่อด้วยภาคเรียน/ปีการศึกษาอัตโนมัติ)
                      </label>
                      <input
                        type="text"
                        value={config.subjectPrefix}
                        onChange={(e) => updateField('subjectPrefix', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ๑. เรียน
                      </label>
                      <input
                        type="text"
                        value={config.recipient1}
                        onChange={(e) => updateField('recipient1', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ย่อหน้า ๑ (ข้อความนำหน้ารายชื่อรายวิชา)
                      </label>
                      <textarea
                        rows={3}
                        value={config.paragraph1Prefix}
                        onChange={(e) => updateField('paragraph1Prefix', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="pt-1 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useCustomCoursesText}
                          onChange={(e) => {
                            const next = e.target.checked;
                            setUseCustomCoursesText(next);
                            if (next && !customCoursesText) {
                              setCustomCoursesText(autoCoursesText);
                            }
                          }}
                          className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span>ปรับแต่งข้อความรายชื่อรายวิชาในย่อหน้า ๑ เอง</span>
                      </label>
                      {useCustomCoursesText && (
                        <textarea
                          rows={2}
                          value={customCoursesText}
                          onChange={(e) => setCustomCoursesText(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ย่อหน้า ๒ (ข้อความนำหน้าภาคเรียน)
                      </label>
                      <textarea
                        rows={2}
                        value={config.paragraph2Prefix}
                        onChange={(e) => updateField('paragraph2Prefix', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ข้อความอ้างอิงเอกสารแนบ
                      </label>
                      <input
                        type="text"
                        value={config.paragraph2AttachmentNote}
                        onChange={(e) => updateField('paragraph2AttachmentNote', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        ข้อความวัสดุบริจาค (แสดงเมื่อติ๊กเปิด)
                      </label>
                      <textarea
                        rows={2}
                        value={config.donationNoteText}
                        onChange={(e) => updateField('donationNoteText', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          ข้อความนำหน้ายอดรวม
                        </label>
                        <input
                          type="text"
                          value={config.paragraph2TotalPrefix}
                          onChange={(e) => updateField('paragraph2TotalPrefix', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                          คำลงท้าย
                        </label>
                        <input
                          type="text"
                          value={config.closingText}
                          onChange={(e) => updateField('closingText', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: 4-Step Signers */}
              {activeTab === 'signers' && (
                <div className="space-y-3">
                  <label className="flex items-center gap-2 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showSignatureBorders}
                      onChange={(e) => updateField('showSignatureBorders', e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span>แสดงเส้นกรอบตารางผู้ลงนาม (ปกติไม่แสดงตามแบบฟอร์มต้นฉบับ)</span>
                  </label>

                  {/* Signer 1 */}
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black text-teal-700 dark:text-teal-400">
                      ขั้นที่ ๑ — ผู้รายงาน (นักวิทยาศาสตร์ประจำห้องปฏิบัติการ)
                    </div>
                    {staffList.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          applyStaffToSigner(e.target.value, 'signer1Name', 'signer1Title');
                          e.target.value = '';
                        }}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <option value="">-- เลือกจากฐานข้อมูลบุคลากร (ถ้าต้องการเปลี่ยน) --</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {formatUserName(s)}
                            {s.department ? ` (${s.department})` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      value={config.signer1Name}
                      onChange={(e) => updateField('signer1Name', e.target.value)}
                      placeholder="ชื่อ-สกุล (ในวงเล็บ)"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer1Title}
                      onChange={(e) => updateField('signer1Title', e.target.value)}
                      placeholder="ตำแหน่ง"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Signer 2 */}
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black text-teal-700 dark:text-teal-400">
                      ขั้นที่ ๒ — ประธานคณะกรรมการ ฯ
                    </div>
                    {staffList.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          applyStaffToSigner(e.target.value, 'signer2Name', 'signer2Title');
                          e.target.value = '';
                        }}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <option value="">-- เลือกจากฐานข้อมูลบุคลากร (ถ้าต้องการเปลี่ยน) --</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {formatUserName(s)}
                            {s.department ? ` (${s.department})` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={config.signer2Recipient}
                        onChange={(e) => updateField('signer2Recipient', e.target.value)}
                        placeholder="เรียน..."
                        className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={config.signer2Through}
                        onChange={(e) => updateField('signer2Through', e.target.value)}
                        placeholder="ผ่าน..."
                        className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={config.signer2Note}
                      onChange={(e) => updateField('signer2Note', e.target.value)}
                      placeholder="ข้อความเสนอ"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer2Name}
                      onChange={(e) => updateField('signer2Name', e.target.value)}
                      placeholder="ชื่อ-สกุล (ในวงเล็บ)"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer2Title}
                      onChange={(e) => updateField('signer2Title', e.target.value)}
                      placeholder="ตำแหน่ง"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Signer 3 */}
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black text-teal-700 dark:text-teal-400">
                      ขั้นที่ ๓ — หัวหน้าสำนักงานเลขานุการ ฯ
                    </div>
                    {staffList.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          applyStaffToSigner(e.target.value, 'signer3Name', 'signer3Title');
                          e.target.value = '';
                        }}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <option value="">-- เลือกจากฐานข้อมูลบุคลากร (ถ้าต้องการเปลี่ยน) --</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {formatUserName(s)}
                            {s.department ? ` (${s.department})` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={config.signer3Recipient}
                        onChange={(e) => updateField('signer3Recipient', e.target.value)}
                        placeholder="เรียน..."
                        className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={config.signer3Note}
                        onChange={(e) => updateField('signer3Note', e.target.value)}
                        placeholder="ข้อความเสนอ"
                        className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={config.signer3Name}
                      onChange={(e) => updateField('signer3Name', e.target.value)}
                      placeholder="ชื่อ-สกุล (ในวงเล็บ)"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer3Title}
                      onChange={(e) => updateField('signer3Title', e.target.value)}
                      placeholder="ตำแหน่ง"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Signer 4 */}
                  <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black text-teal-700 dark:text-teal-400">
                      ขั้นที่ ๔ — คณบดีคณะพยาบาลศาสตร์
                    </div>
                    {staffList.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          applyStaffToSigner(e.target.value, 'signer4Name', 'signer4Title');
                          e.target.value = '';
                        }}
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        <option value="">-- เลือกจากฐานข้อมูลบุคลากร (ถ้าต้องการเปลี่ยน) --</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {formatUserName(s)}
                            {s.department ? ` (${s.department})` : ''}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      value={config.signer4Action}
                      onChange={(e) => updateField('signer4Action', e.target.value)}
                      placeholder="คำสั่ง (เช่น ทราบ)"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer4Name}
                      onChange={(e) => updateField('signer4Name', e.target.value)}
                      placeholder="ชื่อ-สกุล (ในวงเล็บ)"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={config.signer4Title}
                      onChange={(e) => updateField('signer4Title', e.target.value)}
                      placeholder="ตำแหน่ง"
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Persistence Bar */}
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>คืนค่าต้นฉบับ</span>
                </button>

                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={handleSaveDefaultConfig}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  {savingConfig ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>บันทึกเป็นค่าเริ่มต้นของคณะ</span>
                </button>
              </div>

              {saveMessage && (
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{saveMessage}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Live True A4 Paper Preview */}
          <div className="lg:col-span-7 bg-slate-200/80 dark:bg-slate-950 flex flex-col overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-300/70 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                พรีวิวกระดาษ A4 จริง (210×297 มม. • TH SarabunPSK){' '}
                {highlightDynamic && (
                  <span className="text-violet-600 dark:text-violet-400">
                    • สีม่วงคือจุดที่เปลี่ยนในแต่ละรอบ
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setHighlightDynamic((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                  highlightDynamic
                    ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
                title="ไฮไลต์ข้อมูลที่เปลี่ยนในแต่ละรอบเป็นสีม่วงเฉพาะในหน้าพรีวิว (ตอนดาวน์โหลด Word และสั่งพิมพ์เป็นสีดำล้วนเสมอ)"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    highlightDynamic ? 'bg-purple-600' : 'bg-slate-400'
                  }`}
                />
                <Eye className="w-3.5 h-3.5" />
                <span>{highlightDynamic ? 'โหมดตรวจทาน (สีม่วง)' : 'แสดงสีดำล้วน'}</span>
              </button>
            </div>

            <div className="flex-1 min-h-[420px] overflow-hidden bg-slate-200 dark:bg-slate-950">
              <iframe
                title="ตัวอย่างบันทึกข้อความสรุปการใช้วัสดุสิ้นเปลือง A4"
                srcDoc={previewHtml}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>

        {/* Bottom Export Action Bar */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            เลือกแล้ว{' '}
            <b className="text-slate-800 dark:text-slate-200">
              {selectedCourses.length} รายวิชา
            </b>{' '}
            ({selectedTermInfo.termLabel}/{selectedTermInfo.academicYear}) • รวม{' '}
            <b className="text-emerald-700 dark:text-emerald-400">
              ฿{formatCurrencyAmount(effectiveTotalAmount, false)}
            </b>
            <span className="ml-2 text-[11px] text-slate-400">
              [บันทึก: {config.useThaiDigitsMemo ? 'เลขไทย' : 'อารบิก'} | แนบ:{' '}
              {config.useThaiDigitsAttachment ? 'เลขไทย' : 'อารบิก'}]
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exportingExcel || selectedCourses.length === 0}
              onClick={handleDownloadAttachmentExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              title="ดาวน์โหลด Excel เอกสารแนบสรุปรายการใช้วัสดุสิ้นเปลืองทุกวิชาที่เลือก"
            >
              {exportingExcel ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-4 h-4" />
              )}
              <span>Excel เอกสารแนบ</span>
            </button>

            <button
              type="button"
              disabled={selectedCourses.length === 0}
              onClick={handlePrintAttachment}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-cyan-300 dark:border-cyan-800 bg-cyan-50 dark:bg-cyan-950/50 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 text-cyan-800 dark:text-cyan-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              title="พิมพ์เอกสารแนบตารางรายการวัสดุสิ้นเปลืองแยกตามแต่ละรายวิชา (A4)"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์เอกสารแนบ (A4)</span>
            </button>

            <button
              type="button"
              onClick={handlePrintMemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
              title="พิมพ์บันทึกข้อความ A4 (สีดำล้วน)"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์บันทึก (A4)</span>
            </button>

            <button
              type="button"
              disabled={exportingDocx}
              onClick={handleDownloadDocx}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black shadow-md shadow-teal-600/25 transition cursor-pointer disabled:opacity-50"
              title="ดาวน์โหลดบันทึกข้อความเป็นไฟล์ Microsoft Word (.docx) ฟอนต์ TH SarabunPSK"
            >
              {exportingDocx ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>ดาวน์โหลด Word (.docx)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
