'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  Layers,
  Boxes,
  Package,
  FileText,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Search,
  CheckSquare,
  Square,
  ArrowRightLeft,
  Plus,
  Trash2,
  Settings2,
  Users,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL } from '@/lib/course-subgroup-utils';

interface CourseBreakdownModalProps {
  isOpen: boolean;
  courseId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
  defaultTab?: 'subgroups' | 'items' | 'records' | 'manage';
}

export default function CourseBreakdownModal({
  isOpen,
  courseId,
  onClose,
  onUpdated,
  defaultTab = 'subgroups',
}: CourseBreakdownModalProps) {
  const { isAdmin, isOfficer } = useAuth();
  const canManage = isAdmin || isOfficer;

  const [activeTab, setActiveTab] = useState<'subgroups' | 'items' | 'records' | 'manage'>(defaultTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any | null>(null);

  // Subgroups accordion
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // Items filter
  const [itemSearch, setItemSearch] = useState('');
  const [itemTypeFilter, setItemTypeFilter] = useState<'ALL' | 'CONSUMABLE' | 'EQUIPMENT'>('ALL');

  // Records filter & bulk reclassify
  const [recordFilter, setRecordFilter] = useState<'ALL' | 'UNASSIGNED' | 'REQUISITION' | 'BORROW' | 'POS_TX' | 'PRACTICE'>('ALL');
  const [selectedRecordKeys, setSelectedRecordKeys] = useState<Set<string>>(new Set());
  const [targetSubGroupId, setTargetSubGroupId] = useState<string>('');
  const [targetSectionLabel, setTargetSectionLabel] = useState<string>('');
  const [reclassifying, setReclassifying] = useState(false);

  // Manage tab state
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubType, setNewSubType] = useState<'LAB_TOPIC' | 'SECTION' | 'CUSTOM'>('LAB_TOPIC');
  const [newSubInstructor, setNewSubInstructor] = useState('');
  const [newSectionInput, setNewSectionInput] = useState('');
  const [savingManage, setSavingManage] = useState(false);

  const fetchBreakdown = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/courses/${courseId}/breakdown`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'ไม่สามารถโหลดข้อมูลเจาะลึกได้');
      }
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (isOpen && courseId) {
      setActiveTab(defaultTab);
      setSelectedRecordKeys(new Set());
      setTargetSubGroupId('');
      setTargetSectionLabel('');
      fetchBreakdown();
    }
  }, [isOpen, courseId, defaultTab, fetchBreakdown]);

  const activeSubGroups = useMemo(
    () => (data?.course?.subGroups || []).filter((sg: any) => sg.isActive !== false),
    [data]
  );

  const courseSections: string[] = useMemo(() => data?.course?.sections || [], [data]);

  const filteredItems = useMemo(() => {
    const list = data?.byItem || [];
    const q = itemSearch.trim().toLowerCase();
    return list.filter((it: any) => {
      if (itemTypeFilter !== 'ALL' && it.itemType !== itemTypeFilter) return false;
      if (!q) return true;
      return (
        String(it.name || '').toLowerCase().includes(q) ||
        String(it.code || '').toLowerCase().includes(q) ||
        (it.breakdown || []).some(
          (b: any) =>
            String(b.subGroupName || '').toLowerCase().includes(q) ||
            String(b.sectionLabel || '').toLowerCase().includes(q)
        )
      );
    });
  }, [data, itemSearch, itemTypeFilter]);

  const filteredRecords = useMemo(() => {
    const list = data?.records || [];
    return list.filter((rec: any) => {
      if (recordFilter === 'UNASSIGNED') return !rec.courseSubGroupId;
      if (recordFilter !== 'ALL') return rec.recordType === recordFilter;
      return true;
    });
  }, [data, recordFilter]);

  const unassignedCount = useMemo(
    () => (data?.records || []).filter((r: any) => !r.courseSubGroupId).length,
    [data]
  );

  if (!isOpen || !courseId) return null;

  const toggleRecordSelection = (key: string) => {
    setSelectedRecordKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleSelectAllFiltered = () => {
    const allKeys = filteredRecords.map((r: any) => `${r.recordType}:${r.id}`);
    const allSelected = allKeys.length > 0 && allKeys.every((k: string) => selectedRecordKeys.has(k));
    if (allSelected) {
      setSelectedRecordKeys(new Set());
    } else {
      setSelectedRecordKeys(new Set(allKeys));
    }
  };

  const handleBulkReclassify = async () => {
    if (selectedRecordKeys.size === 0) {
      alert('กรุณาเลือกรายการเอกสารที่ต้องการย้ายกลุ่มอย่างน้อย 1 รายการ');
      return;
    }
    setReclassifying(true);
    try {
      const items = Array.from(selectedRecordKeys).map((k) => {
        const [recordType, id] = k.split(':');
        return { recordType, id };
      });
      const res = await fetch(`/api/courses/${courseId}/reclassify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          courseSubGroupId: targetSubGroupId || null,
          sectionLabel: targetSectionLabel || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'ไม่สามารถย้ายกลุ่มได้');
        return;
      }
      setSelectedRecordKeys(new Set());
      await fetchBreakdown();
      onUpdated?.();
      alert('✅ ' + (json.message || 'จัดกลุ่มย้อนหลังเรียบร้อยแล้ว'));
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setReclassifying(false);
    }
  };

  const handleSingleReclassify = async (
    record: any,
    nextSubGroupId: string,
    nextSectionLabel: string
  ) => {
    setReclassifying(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/reclassify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ recordType: record.recordType, id: record.id }],
          courseSubGroupId: nextSubGroupId || null,
          sectionLabel: nextSectionLabel || null,
        }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        alert(json.error || 'ไม่สามารถอัปเดตกลุ่มย่อยได้');
        return;
      }
      await fetchBreakdown();
      onUpdated?.();
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setReclassifying(false);
    }
  };

  const handleCreateSubGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    setSavingManage(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/subgroups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newSubName.trim(),
          code: newSubCode.trim() || null,
          groupType: newSubType,
          instructorName: newSubInstructor.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'ไม่สามารถเพิ่มกลุ่มย่อยได้');
        return;
      }
      setNewSubName('');
      setNewSubCode('');
      setNewSubInstructor('');
      await fetchBreakdown();
      onUpdated?.();
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSavingManage(false);
    }
  };

  const handleDeleteSubGroup = async (sg: any) => {
    if (!confirm(`ต้องการลบ/ปิดใช้งาน "${sg.name}" หรือไม่?`)) return;
    setSavingManage(true);
    try {
      const res = await fetch(
        `/api/courses/${courseId}/subgroups?subGroupId=${encodeURIComponent(sg.id)}`,
        { method: 'DELETE' }
      );
      const json = await res.json();
      if (!res.ok) {
        alert(json.error || 'ไม่สามารถลบกลุ่มย่อยได้');
        return;
      }
      await fetchBreakdown();
      onUpdated?.();
      if (json.softDeleted) alert(json.message);
    } catch {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSavingManage(false);
    }
  };

  const handleAddSection = async () => {
    const raw = newSectionInput.trim();
    if (!raw) return;
    const toAdd = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nextSections = Array.from(new Set([...courseSections, ...toAdd]));
    setSavingManage(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/subgroups`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: nextSections }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        alert(json.error || 'ไม่สามารถบันทึกหมู่เรียนได้');
        return;
      }
      setNewSectionInput('');
      await fetchBreakdown();
      onUpdated?.();
    } finally {
      setSavingManage(false);
    }
  };

  const handleRemoveSection = async (sec: string) => {
    const nextSections = courseSections.filter((s) => s !== sec);
    setSavingManage(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/subgroups`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: nextSections }),
      });
      if (res.ok) {
        await fetchBreakdown();
        onUpdated?.();
      }
    } finally {
      setSavingManage(false);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const rows: string[][] = [
      ['รหัสวิชา', 'ชื่อรายวิชา', 'รหัสพัสดุ', 'รายการวัสดุ/ครุภัณฑ์', 'ประเภท', 'หัวข้อแล็บ/กลุ่มย่อย', 'หมู่เรียน (Sec)', 'จำนวน', 'หน่วย', 'ต้นทุน (บาท)', 'จำนวนเอกสาร'],
    ];
    for (const item of data.byItem || []) {
      for (const cell of item.breakdown || []) {
        rows.push([
          data.course.code,
          data.course.name,
          item.code,
          item.name,
          item.itemType === 'CONSUMABLE' ? 'วัสดุสิ้นเปลือง' : 'ครุภัณฑ์',
          cell.subGroupName,
          cell.sectionLabel,
          String(cell.quantity),
          cell.unit,
          String(cell.cost.toFixed(2)),
          String(cell.docCount),
        ]);
      }
    }
    const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course-breakdown-${data.course.code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const recordTypeBadge = (type: string) => {
    switch (type) {
      case 'REQUISITION':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">ใบเบิก REQ</span>;
      case 'BORROW':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">ใบยืม BRW</span>;
      case 'POS_TX':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">POS หน้าเคาน์เตอร์</span>;
      case 'PRACTICE':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">จองฝึกปฏิบัติ</span>;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92dvh] flex flex-col border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-700 text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
                เจาะลึกต้นทุนรายวิชา: {data?.course ? `[${data.course.code}] ${data.course.name}` : 'กำลังโหลด...'}
              </h2>
              <p className="text-xs text-indigo-100/90 truncate">
                แยกตามหัวข้อแล็บ / กลุ่มย่อย และหมู่เรียน (Sec) — ยอดรวมสะท้อนภาพใหญ่รายวิชา 100%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {data && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPI Roll-up Strip */}
        {data?.course && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 font-medium">งบประมาณรายวิชา</div>
              <div className="text-base font-black text-slate-900 dark:text-slate-100">
                ฿{(data.course.allocatedBudget || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 font-medium">ต้นทุนใช้จริงรวมทั้งวิชา</div>
              <div className="text-base font-black text-teal-600 dark:text-teal-400">
                ฿{(data.course.totalExpense || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 font-medium">หัวข้อแล็บ / กลุ่มย่อย</div>
              <div className="text-base font-black text-indigo-600 dark:text-indigo-400">
                {activeSubGroups.length} กลุ่ม{' '}
                {courseSections.length > 0 && (
                  <span className="text-xs font-semibold text-slate-500">({courseSections.length} Sec)</span>
                )}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 font-medium">เอกสารในส่วนกลาง (ยังไม่ระบุกลุ่ม)</div>
              <div className="text-base font-black text-amber-600 dark:text-amber-400">
                {unassignedCount} รายการ
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('subgroups')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'subgroups'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>สรุปตามกลุ่มย่อย & Sec</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('items')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'items'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>เจาะลึกรายวัสดุ / ครุภัณฑ์ ({data?.byItem?.length || 0})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('records')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === 'records'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>รายการเอกสาร & จัดกลุ่มย้อนหลัง</span>
            {unassignedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                {unassignedCount}
              </span>
            )}
          </button>
          {canManage && (
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
                activeTab === 'manage'
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>ตั้งค่ากลุ่มย่อย & Sec</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
              <span className="text-xs font-semibold">กำลังคำนวณต้นทุนแยกกลุ่มย่อยและหมู่เรียน...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : !data ? null : activeTab === 'subgroups' ? (
            /* TAB 1: By SubGroup & Section */
            <div className="space-y-5">
              {/* SubGroups breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <span>ต้นทุนและการใช้งานแยกตามหัวข้อแล็บ / กลุ่มย่อย</span>
                  </h3>
                  {canManage && activeSubGroups.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('manage')}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      + ตั้งค่าหัวข้อแล็บ / Sec ของวิชานี้
                    </button>
                  )}
                </div>

                {(data.bySubGroup || []).length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                    ยังไม่มีรายการเบิก-ยืมหรือข้อมูลการใช้งานในรายวิชานี้
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {(data.bySubGroup || []).map((sg: any) => {
                      const isExpanded = Boolean(expandedGroups[sg.key]);
                      const isGeneral = sg.key === UNASSIGNED_SUBGROUP_KEY;
                      return (
                        <div
                          key={sg.key}
                          className={`rounded-2xl border transition overflow-hidden ${
                            isGeneral
                              ? 'border-amber-200/80 dark:border-amber-800/60 bg-amber-50/30 dark:bg-amber-950/10'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedGroups((prev) => ({ ...prev, [sg.key]: !prev[sg.key] }))
                            }
                            className="w-full p-4 text-left flex flex-col gap-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-black text-slate-900 dark:text-slate-100">
                                    {sg.code ? `[${sg.code}] ` : ''}
                                    {sg.name}
                                  </span>
                                  {isGeneral && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
                                      ไม่ระบุกลุ่มย่อย
                                    </span>
                                  )}
                                  {sg.instructorName && (
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                      • {sg.instructorName}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                                  <span>เบิกวัสดุ: <b>{sg.requisitionCount}</b></span>
                                  <span>ยืมครุภัณฑ์: <b>{sg.borrowCount}</b></span>
                                  <span>POS: <b>{sg.posCount}</b></span>
                                  <span>จองฝึก: <b>{sg.practiceCount}</b></span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <div className="text-right">
                                  <div className="text-sm font-black text-teal-600 dark:text-teal-400">
                                    ฿{(sg.totalCost || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    {sg.percentOfSpent}% ของยอดใช้จริง
                                    {data.course.allocatedBudget > 0 ? ` (${sg.percentOfBudget}% ของงบ)` : ''}
                                  </div>
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4 text-slate-400" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  isGeneral ? 'bg-amber-500' : 'bg-gradient-to-r from-indigo-500 to-teal-500'
                                }`}
                                style={{ width: `${Math.min(100, sg.percentOfSpent || 0)}%` }}
                              />
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 dark:bg-slate-950/40">
                              {/* Consumables in this SubGroup */}
                              <div>
                                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1.5">
                                  <Boxes className="w-3.5 h-3.5" />
                                  <span>วัสดุสิ้นเปลืองที่ใช้จริง ({sg.itemsUsed?.length || 0} รายการ)</span>
                                </div>
                                {(sg.itemsUsed || []).length === 0 ? (
                                  <p className="text-[11px] text-slate-400">ยังไม่มีการตัดจ่ายวัสดุสิ้นเปลือง</p>
                                ) : (
                                  <div className="space-y-1.5">
                                    {sg.itemsUsed.map((it: any) => (
                                      <div
                                        key={it.itemId}
                                        className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800"
                                      >
                                        <span className="text-slate-700 dark:text-slate-200 truncate pr-2">
                                          {it.name}
                                        </span>
                                        <span className="shrink-0 font-bold text-slate-900 dark:text-slate-100">
                                          {it.totalQuantity} {it.unit}{' '}
                                          <span className="text-teal-600 dark:text-teal-400">
                                            (฿{it.totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                          </span>
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Equipment in this SubGroup */}
                              <div>
                                <div className="text-[11px] font-bold text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-1.5">
                                  <Package className="w-3.5 h-3.5" />
                                  <span>ครุภัณฑ์ที่ยืมใช้งาน ({sg.equipmentUsed?.length || 0} รายการ)</span>
                                </div>
                                {(sg.equipmentUsed || []).length === 0 ? (
                                  <p className="text-[11px] text-slate-400">ยังไม่มีการยืมครุภัณฑ์ในกลุ่มนี้</p>
                                ) : (
                                  <div className="space-y-1.5">
                                    {sg.equipmentUsed.map((eq: any) => (
                                      <div
                                        key={eq.itemId}
                                        className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800"
                                      >
                                        <span className="text-slate-700 dark:text-slate-200 truncate pr-2">
                                          {eq.name}
                                        </span>
                                        <span className="shrink-0 font-bold text-blue-600 dark:text-blue-400">
                                          {eq.totalQuantity} {eq.unit} ({eq.borrowCount} ครั้ง)
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Section-level summary */}
              {(data.bySection || []).length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-teal-500" />
                    <span>สรุปต้นทุนแยกตามหมู่เรียน (Sec)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {data.bySection.map((sec: any) => (
                      <div
                        key={sec.sectionLabel}
                        className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            {sec.sectionLabel}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {sec.totalDocs} เอกสาร • {sec.percentOfSpent}% ของยอดใช้จริง
                          </div>
                        </div>
                        <div className="text-sm font-black text-teal-600 dark:text-teal-400">
                          ฿{(sec.totalCost || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'items' ? (
            /* TAB 2: Item-to-SubGroup Matrix */
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="ค้นหาชื่อวัสดุ, ครุภัณฑ์, รหัส หรือชื่อกลุ่มย่อย/Sec..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {(['ALL', 'CONSUMABLE', 'EQUIPMENT'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setItemTypeFilter(t)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        itemTypeFilter === t
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t === 'ALL' ? 'ทั้งหมด' : t === 'CONSUMABLE' ? 'วัสดุสิ้นเปลือง' : 'ครุภัณฑ์'}
                    </button>
                  ))}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                  ไม่พบรายการวัสดุหรือครุภัณฑ์ที่ตรงกับเงื่อนไข
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredItems.map((it: any) => (
                    <div
                      key={`${it.itemType}-${it.itemId}`}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              it.itemType === 'CONSUMABLE'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            }`}
                          >
                            {it.itemType === 'CONSUMABLE' ? 'วัสดุ' : 'ครุภัณฑ์'}
                          </span>
                          <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                            [{it.code}] {it.name}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          รวมทั้งวิชา: <span className="text-indigo-600 dark:text-indigo-400">{it.totalQuantity} {it.unit}</span>
                          {it.itemType === 'CONSUMABLE' && (
                            <span className="ml-2 text-teal-600 dark:text-teal-400">
                              (฿{it.totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-2 border-l-2 border-indigo-200 dark:border-indigo-800">
                        {(it.breakdown || []).map((cell: any, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11px]"
                          >
                            <div className="truncate">
                              <span className="font-bold text-slate-700 dark:text-slate-200">
                                {cell.subGroupName}
                              </span>
                              {cell.sectionLabel && cell.sectionLabel !== 'ไม่ระบุ Sec' && (
                                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                                  {cell.sectionLabel}
                                </span>
                              )}
                            </div>
                            <div className="shrink-0 font-bold text-slate-800 dark:text-slate-100">
                              {cell.quantity} {cell.unit}
                              {it.itemType === 'CONSUMABLE' && (
                                <span className="ml-1 text-teal-600 dark:text-teal-400">
                                  (฿{cell.cost.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'records' ? (
            /* TAB 3: Records & Retroactive Reclassification */
            <div className="space-y-3">
              {/* Filter pills */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { key: 'ALL', label: 'ทั้งหมด' },
                    { key: 'UNASSIGNED', label: `เฉพาะส่วนกลาง (${unassignedCount})` },
                    { key: 'REQUISITION', label: 'ใบเบิก REQ' },
                    { key: 'BORROW', label: 'ใบยืม BRW' },
                    { key: 'POS_TX', label: 'POS' },
                    { key: 'PRACTICE', label: 'จองฝึกปฏิบัติ' },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setRecordFilter(f.key as any);
                        setSelectedRecordKeys(new Set());
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        recordFilter === f.key
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {canManage && filteredRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleSelectAllFiltered}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    เลือกทั้งหมด ({filteredRecords.length})
                  </button>
                )}
              </div>

              {/* Bulk Reclassify Bar (Admin / Officer) */}
              {canManage && selectedRecordKeys.size > 0 && (
                <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200 shrink-0">
                    เลือกแล้ว {selectedRecordKeys.size} รายการ → ย้ายไป:
                  </div>
                  <select
                    value={targetSubGroupId}
                    onChange={(e) => setTargetSubGroupId(e.target.value)}
                    className="flex-1 text-xs p-2 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  >
                    <option value="">-- {UNASSIGNED_SUBGROUP_LABEL} --</option>
                    {activeSubGroups.map((sg: any) => (
                      <option key={sg.id} value={sg.id}>
                        {sg.code ? `[${sg.code}] ` : ''}
                        {sg.name}
                      </option>
                    ))}
                  </select>
                  {courseSections.length > 0 && (
                    <select
                      value={targetSectionLabel}
                      onChange={(e) => setTargetSectionLabel(e.target.value)}
                      className="sm:w-36 text-xs p-2 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    >
                      <option value="">-- ไม่ระบุ Sec --</option>
                      {courseSections.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    disabled={reclassifying}
                    onClick={handleBulkReclassify}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white text-xs font-bold transition cursor-pointer shrink-0"
                  >
                    {reclassifying ? 'กำลังย้าย...' : 'บันทึกการย้ายกลุ่ม'}
                  </button>
                </div>
              )}

              {/* Records list */}
              {filteredRecords.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                  ไม่มีรายการเอกสารในหมวดนี้
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredRecords.map((rec: any) => {
                    const key = `${rec.recordType}:${rec.id}`;
                    const isChecked = selectedRecordKeys.has(key);
                    return (
                      <div
                        key={key}
                        className={`p-3 rounded-2xl border transition flex flex-col gap-2 ${
                          isChecked
                            ? 'border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/25'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-start gap-2.5 min-w-0">
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => toggleRecordSelection(key)}
                                className="mt-0.5 text-indigo-600 dark:text-indigo-400 cursor-pointer shrink-0"
                              >
                                {isChecked ? (
                                  <CheckSquare className="w-4 h-4" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400" />
                                )}
                              </button>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {recordTypeBadge(rec.recordType)}
                                <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                                  {rec.referenceNumber}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  • {rec.requesterName} • {new Date(rec.date).toLocaleDateString('th-TH')}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                                {rec.itemSummary || rec.purpose}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            {rec.totalCost > 0 && (
                              <div className="text-xs font-black text-teal-600 dark:text-teal-400">
                                ฿{rec.totalCost.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400">{rec.status}</div>
                          </div>
                        </div>

                        {/* Inline Reclassify Controls for Staff or Read-only badges */}
                        <div className="flex items-center justify-between gap-2 flex-wrap pl-0 sm:pl-6 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                          {canManage ? (
                            <div className="flex items-center gap-2 flex-wrap w-full">
                              <span className="text-[10px] font-bold text-slate-500">จัดกลุ่ม:</span>
                              <select
                                disabled={reclassifying}
                                value={rec.courseSubGroupId || ''}
                                onChange={(e) =>
                                  handleSingleReclassify(rec, e.target.value, rec.sectionLabel || '')
                                }
                                className="flex-1 min-w-[180px] text-[11px] p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                              >
                                <option value="">-- {UNASSIGNED_SUBGROUP_LABEL} --</option>
                                {activeSubGroups.map((sg: any) => (
                                  <option key={sg.id} value={sg.id}>
                                    {sg.code ? `[${sg.code}] ` : ''}
                                    {sg.name}
                                  </option>
                                ))}
                              </select>
                              {courseSections.length > 0 && (
                                <select
                                  disabled={reclassifying}
                                  value={rec.sectionLabel || ''}
                                  onChange={(e) =>
                                    handleSingleReclassify(rec, rec.courseSubGroupId || '', e.target.value)
                                  }
                                  className="w-32 text-[11px] p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                                >
                                  <option value="">-- ไม่ระบุ Sec --</option>
                                  {courseSections.map((sec) => (
                                    <option key={sec} value={sec}>
                                      {sec}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                                {rec.courseSubGroupName}
                              </span>
                              {rec.sectionLabel && (
                                <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
                                  {rec.sectionLabel}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* TAB 4: Manage SubGroups & Sections (Admin / Officer) */
            <div className="space-y-6">
              {/* Sections manager */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100">
                  <Users className="w-4 h-4 text-teal-600" />
                  <span>หมู่เรียน / Sec ของรายวิชานี้</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {courseSections.length === 0 ? (
                    <span className="text-xs text-slate-400">ยังไม่ได้ตั้งค่าหมู่เรียน (Sec)</span>
                  ) : (
                    courseSections.map((sec) => (
                      <span
                        key={sec}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-800 dark:text-teal-300"
                      >
                        <span>{sec}</span>
                        <button
                          type="button"
                          disabled={savingManage}
                          onClick={() => handleRemoveSection(sec)}
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          title="ลบ Sec นี้"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSectionInput}
                    onChange={(e) => setNewSectionInput(e.target.value)}
                    placeholder="เช่น Sec 1, Sec 2, กลุ่ม A (คั่นด้วยจุลภาคเพื่อเพิ่มหลาย Sec พร้อมกัน)"
                    className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    disabled={savingManage || !newSectionInput.trim()}
                    onClick={handleAddSection}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:bg-slate-300 text-white text-xs font-bold transition cursor-pointer shrink-0"
                  >
                    + เพิ่ม Sec
                  </button>
                </div>
              </div>

              {/* SubGroups manager */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>หัวข้อแล็บ / กลุ่มย่อย (Dropdown สำหรับผู้ขอเบิก-ยืม)</span>
                </div>

                <form onSubmit={handleCreateSubGroup} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="ชื่อหัวข้อแล็บ / กลุ่มย่อย เช่น แล็บ 1: การฉีดยา"
                    className="sm:col-span-5 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    value={newSubCode}
                    onChange={(e) => setNewSubCode(e.target.value)}
                    placeholder="รหัสย่อ (เช่น LAB-1)"
                    className="sm:col-span-2 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                  <select
                    value={newSubType}
                    onChange={(e: any) => setNewSubType(e.target.value)}
                    className="sm:col-span-2 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  >
                    <option value="LAB_TOPIC">หัวข้อแล็บ</option>
                    <option value="SECTION">กลุ่มย่อย/Sec</option>
                    <option value="CUSTOM">อื่นๆ</option>
                  </select>
                  <input
                    type="text"
                    value={newSubInstructor}
                    onChange={(e) => setNewSubInstructor(e.target.value)}
                    placeholder="อ.ประจำกลุ่ม (ไม่บังคับ)"
                    className="sm:col-span-3 text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                  <div className="sm:col-span-12 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingManage || !newSubName.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>เพิ่มหัวข้อแล็บ / กลุ่มย่อย</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {(data.course.subGroups || []).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      ยังไม่มีหัวข้อแล็บ/กลุ่มย่อยในรายวิชานี้
                    </p>
                  ) : (
                    (data.course.subGroups || []).map((sg: any) => (
                      <div
                        key={sg.id}
                        className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                          sg.isActive === false
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 opacity-60'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              {sg.code ? `[${sg.code}] ` : ''}
                              {sg.name}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                              {sg.groupType === 'LAB_TOPIC'
                                ? 'หัวข้อแล็บ'
                                : sg.groupType === 'SECTION'
                                  ? 'กลุ่มย่อย/Sec'
                                  : 'อื่นๆ'}
                            </span>
                            {sg.isActive === false && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                ปิดใช้งาน
                              </span>
                            )}
                          </div>
                          {sg.instructorName && (
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              อาจารย์ประจำกลุ่ม: {sg.instructorName}
                            </div>
                          )}
                        </div>
                        {sg.isActive !== false && (
                          <button
                            type="button"
                            disabled={savingManage}
                            onClick={() => handleDeleteSubGroup(sg)}
                            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer shrink-0"
                            title="ลบหรือปิดใช้งาน"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
