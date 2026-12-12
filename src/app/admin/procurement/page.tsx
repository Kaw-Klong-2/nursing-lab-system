'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Copy,
  Trash2,
  Edit3,
  Store,
  UserCheck,
  BookOpen,
  ClipboardList,
  ShieldCheck,
  AlertTriangle,
  Package,
  ChevronRight,
  Save,
  Loader2,
  CheckCircle2,
  Link2,
  ShoppingCart,
} from 'lucide-react';
import {
  DEFAULT_SIGNERS_CONFIG,
  formatMoney,
  getCurrentThaiFiscalYear,
  PROCUREMENT_TOR_CATEGORIES,
  ProcurementMaterialTorDTO,
  ProcurementPersonnelOption,
  ProcurementRoundDTO,
  ProcurementSignerProfileDTO,
  ProcurementSignersConfig,
  ProcurementVendorDTO,
} from '@/lib/procurement-types';
import TorMaterialModal, { InventoryItemOption } from '@/components/procurement/TorMaterialModal';
import ProcurementRoundWorkspace from '@/components/procurement/ProcurementRoundWorkspace';

interface RoundListSummary {
  id: string;
  roundCode: string;
  title: string;
  materialCategory: string;
  fiscalYear: string;
  budgetLimit: number;
  estimatedTotal: number;
  actualTotal: number;
  status: string;
  currentStep: number;
  approvalDocNo?: string | null;
  loanContractNo?: string | null;
  createdAt: string;
  items: Array<{ id: string; isPurchased: boolean; stockedIn: boolean }>;
}

interface CategoryOption {
  id: string;
  code?: string | null;
  name: string;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  STEP1_DRAFT: {
    label: 'ขั้น 1: ร่างขออนุมัติ + TOR',
    cls: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  STEP1_APPROVED: {
    label: 'ขั้น 2: อนุมัติหลักการแล้ว (รอยืมเงิน)',
    cls: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  },
  STEP2_LOAN_SUBMITTED: {
    label: 'ขั้น 3: ได้เลขสัญญาแล้ว (รอสรุปผลซื้อ)',
    cls: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  },
  STEP3_SETTLED: {
    label: 'สรุปผล & ส่งใช้คืนเงินยืมแล้ว',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  COMPLETED: {
    label: 'ปิดรอบเสร็จสมบูรณ์',
    cls: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  },
};

export default function AdminProcurementPage() {
  const router = useRouter();
  const { isAdmin, isLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ROUNDS' | 'TOR' | 'VENDORS' | 'PROFILES'>('ROUNDS');

  const [rounds, setRounds] = useState<RoundListSummary[]>([]);
  const [activeRound, setActiveRound] = useState<ProcurementRoundDTO | null>(null);
  const [torMaterials, setTorMaterials] = useState<ProcurementMaterialTorDTO[]>([]);
  const [vendors, setVendors] = useState<ProcurementVendorDTO[]>([]);
  const [borrowers, setBorrowers] = useState<ProcurementSignerProfileDTO[]>([]);
  const [personnel, setPersonnel] = useState<ProcurementPersonnelOption[]>([]);
  const [signersConfig, setSignersConfig] = useState<ProcurementSignersConfig>(DEFAULT_SIGNERS_CONFIG);
  const [inventoryItems, setInventoryItems] = useState<InventoryItemOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [creatingRound, setCreatingRound] = useState(false);

  // TOR Catalog state
  const [torSearch, setTorSearch] = useState('');
  const [torCategory, setTorCategory] = useState('ALL');
  const [selectedTorIds, setSelectedTorIds] = useState<Set<string>>(new Set());
  const [torModalOpen, setTorModalOpen] = useState(false);
  const [editingTor, setEditingTor] = useState<ProcurementMaterialTorDTO | null>(null);
  const [onTorCreatedCallback, setOnTorCreatedCallback] = useState<
    ((created: ProcurementMaterialTorDTO) => void) | null
  >(null);

  // Vendor form state
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorNote, setNewVendorNote] = useState('');
  const [savingVendor, setSavingVendor] = useState(false);

  // Borrower form state
  const [editingBorrower, setEditingBorrower] = useState<Partial<ProcurementSignerProfileDTO> | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingSigners, setSavingSigners] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace('/');
    }
  }, [isLoading, isAdmin, router]);

  const loadAll = useCallback(async () => {
    try {
      const [roundsRes, torRes, vendorsRes, profilesRes, invRes] = await Promise.all([
        fetch('/api/admin/procurement/rounds'),
        fetch('/api/admin/procurement/tor'),
        fetch('/api/admin/procurement/vendors'),
        fetch('/api/admin/procurement/profiles'),
        fetch('/api/admin/procurement/inventory-items'),
      ]);

      if (roundsRes.ok) setRounds(await roundsRes.json());
      if (torRes.ok) setTorMaterials(await torRes.json());
      if (vendorsRes.ok) setVendors(await vendorsRes.json());
      if (profilesRes.ok) {
        const pData = await profilesRes.json();
        setBorrowers(pData.borrowers || []);
        setPersonnel(pData.personnel || []);
        if (pData.signersConfig) setSignersConfig(pData.signersConfig);
      }
      if (invRes.ok) {
        const iData = await invRes.json();
        setInventoryItems(iData.items || []);
        setCategories(iData.categories || []);
      }
    } catch (err) {
      console.error('Failed to load procurement data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadAll();
    } else if (!isLoading) {
      setLoading(false);
    }
  }, [isAdmin, isLoading, loadAll]);

  const openRound = async (roundId: string) => {
    const res = await fetch(`/api/admin/procurement/rounds/${roundId}`);
    if (res.ok) {
      const full: ProcurementRoundDTO = await res.json();
      setActiveRound(full);
    } else {
      showToast('error', 'ไม่สามารถเปิดรอบการจัดซื้อได้');
    }
  };

  const handleCreateRound = async (opts?: { cloneFromRoundId?: string; torMaterialIds?: string[] }) => {
    setCreatingRound(true);
    try {
      const res = await fetch('/api/admin/procurement/rounds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cloneFromRoundId: opts?.cloneFromRoundId,
          torMaterialIds: opts?.torMaterialIds,
          budgetLimit: signersConfig.defaultBudgetLimit || 50000,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'สร้างรอบจัดซื้อไม่สำเร็จ');
        return;
      }
      setSelectedTorIds(new Set());
      await loadAll();
      await openRound(data.id);
    } finally {
      setCreatingRound(false);
    }
  };

  const handleDeleteRound = async (roundId: string, code: string) => {
    if (!window.confirm(`ยืนยันลบรอบจัดซื้อ ${code} ?`)) return;
    const res = await fetch(`/api/admin/procurement/rounds/${roundId}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('success', `ลบรอบจัดซื้อ ${code} แล้ว`);
      await loadAll();
    }
  };

  const handleDeleteTor = async (mat: ProcurementMaterialTorDTO) => {
    if (!window.confirm(`ยืนยันลบรายการ "${mat.name}" ออกจากฐานข้อมูล TOR ?`)) return;
    const res = await fetch(`/api/admin/procurement/tor/${mat.id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('success', `ลบ "${mat.name}" เรียบร้อยแล้ว`);
      await loadAll();
    }
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendorName.trim()) return;
    setSavingVendor(true);
    try {
      const res = await fetch('/api/admin/procurement/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newVendorName.trim(), note: newVendorNote.trim() || null }),
      });
      if (res.ok) {
        setNewVendorName('');
        setNewVendorNote('');
        showToast('success', 'เพิ่มร้านค้า/ผู้ประกอบการเรียบร้อยแล้ว');
        await loadAll();
      }
    } finally {
      setSavingVendor(false);
    }
  };

  const handleSaveSignersConfig = async () => {
    setSavingSigners(true);
    try {
      const res = await fetch('/api/admin/procurement/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleType: 'SIGNER_CONFIG', configJson: signersConfig }),
      });
      if (res.ok) {
        showToast('success', 'บันทึกการตั้งค่าผู้ลงนามและข้อความ ว 804 เรียบร้อยแล้ว');
      }
    } finally {
      setSavingSigners(false);
    }
  };

  const handleSaveBorrower = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBorrower?.fullName?.trim()) return;
    setSavingProfile(true);
    try {
      const method = editingBorrower.id ? 'PATCH' : 'POST';
      const res = await fetch('/api/admin/procurement/profiles', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editingBorrower, roleType: 'BORROWER' }),
      });
      if (res.ok) {
        setEditingBorrower(null);
        showToast('success', 'บันทึกข้อมูลผู้ยืมเงิน/ผู้รับผิดชอบเรียบร้อยแล้ว');
        await loadAll();
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const lowStockTorCount = useMemo(
    () =>
      torMaterials.filter(
        (m) =>
          m.linkedItem &&
          m.linkedItem.currentStock !== undefined &&
          m.linkedItem.minStockAlert !== undefined &&
          m.linkedItem.currentStock <= m.linkedItem.minStockAlert
      ).length,
    [torMaterials]
  );

  const filteredTor = useMemo(() => {
    return torMaterials.filter((m) => {
      if (torCategory !== 'ALL' && m.categoryLabel !== torCategory) return false;
      if (!torSearch.trim()) return true;
      const q = torSearch.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        (m.code || '').toLowerCase().includes(q) ||
        m.specification.toLowerCase().includes(q) ||
        (m.lastReceiptName || '').toLowerCase().includes(q) ||
        (m.linkedItem?.name || '').toLowerCase().includes(q)
      );
    });
  }, [torMaterials, torCategory, torSearch]);

  if (isLoading || loading) {
    return (
      <LoadingSpinner
        message="กำลังโหลดระบบจัดซื้อวัสดุและฐานข้อมูล TOR..."
        submessage="สงวนสิทธิ์การเข้าถึงเฉพาะผู้ดูแลระบบ (Admin Only)"
      />
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-teal-50/80 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-850 dark:to-teal-950/40 p-6 sm:p-7 border border-teal-200/80 dark:border-teal-900/60 shadow-lg shadow-teal-900/5">
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-400/10 dark:bg-teal-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider mb-2 bg-purple-100/90 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Only • ระบบจัดซื้อวัสดุ & คลัง TOR (ว 804 / กง.006)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              จัดซื้อวัสดุและคลังคุณลักษณะเฉพาะ (TOR)
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              เก็บฐานข้อมูลคุณลักษณะเฉพาะ (TOR) ราคาซื้อล่าสุด และร้านค้า พร้อมระบบสร้างเอกสารราชการ Word (.docx) ฟอนต์ TH SarabunPSK ครบทั้ง 3 ขั้นตอนตามแบบฟอร์มคณะพยาบาลศาสตร์ มก.
            </p>
          </div>

          {!activeRound && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={creatingRound}
                onClick={() => handleCreateRound()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-md shadow-teal-600/20 disabled:opacity-50 transition cursor-pointer"
              >
                {creatingRound ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                <span>สร้างรอบจัดซื้อใหม่ (ขั้นที่ 1)</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Global Toast */}
      {toast && !activeRound && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold border flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Active Round 3-Step Workspace */}
      {activeRound ? (
        <ProcurementRoundWorkspace
          round={activeRound}
          torMaterials={torMaterials}
          vendors={vendors}
          borrowers={borrowers}
          personnel={personnel}
          inventoryItems={inventoryItems}
          categories={categories}
          onBack={() => {
            setActiveRound(null);
            loadAll();
          }}
          onRoundUpdated={(updated) => setActiveRound(updated)}
          onRefreshAll={loadAll}
          onOpenNewTorModal={(cb) => {
            setEditingTor(null);
            setOnTorCreatedCallback(() => cb);
            setTorModalOpen(true);
          }}
        />
      ) : (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">รอบจัดซื้อทั้งหมด</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{rounds.length}</div>
              <div className="text-[10px] text-slate-400">ติดตามสถานะครบ 3 ขั้นตอน</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">ฐานข้อมูลวัสดุ TOR</div>
              <div className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">{torMaterials.length}</div>
              <div className="text-[10px] text-slate-400">พร้อมเลือกซื้อซ้ำได้ทันที</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">ร้านค้า/ผู้ประกอบการ</div>
              <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{vendors.length}</div>
              <div className="text-[10px] text-slate-400">บันทึกอัตโนมัติเมื่อซื้อเพิ่ม</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">วัสดุ TOR ที่ผูกสต็อกใกล้หมด</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{lowStockTorCount}</div>
              <div className="text-[10px] text-slate-400">ดึงลงใบขอซื้อได้ใน 1 คลิก</div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            {[
              { id: 'ROUNDS', label: `รอบการจัดซื้อ (${rounds.length})`, icon: ClipboardList },
              { id: 'TOR', label: `คลังวัสดุ TOR (${torMaterials.length})`, icon: BookOpen },
              { id: 'VENDORS', label: `ทะเบียนร้านค้า (${vendors.length})`, icon: Store },
              { id: 'PROFILES', label: 'ผู้ยืมเงิน & ตั้งค่าผู้ลงนาม', icon: UserCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ============================================================== */}
          {/* TAB 1: รอบการจัดซื้อ (Purchase Rounds)                          */}
          {/* ============================================================== */}
          {activeTab === 'ROUNDS' && (
            <div className="space-y-3.5">
              {rounds.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-950/50 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <FileSpreadsheet className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      ยังไม่มีรอบการจัดซื้อวัสดุ
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                      ระบบนำเข้าฐานข้อมูล TOR ตั้งต้นครบ 40 รายการพร้อมร้านค้าและราคาอ้างอิงไว้ให้แล้ว กดสร้างรอบจัดซื้อเพื่อเริ่มขั้นที่ 1 ได้ทันที!
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      disabled={creatingRound}
                      onClick={() => handleCreateRound()}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>สร้างรอบจัดซื้อใหม่</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('TOR')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>เปิดดูคลัง TOR ทั้ง 40 รายการ</span>
                    </button>
                  </div>
                </div>
              ) : (
                rounds.map((r) => {
                  const badge = STATUS_BADGE[r.status] || STATUS_BADGE.STEP1_DRAFT;
                  const stockedCount = r.items.filter((i) => i.stockedIn).length;
                  return (
                    <div
                      key={r.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600 shadow-xs transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                            {r.roundCode}
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="text-[11px] text-slate-500 font-bold">
                            ปีงบ {r.fiscalYear} • {r.items.length} รายการ
                          </span>
                          {stockedCount > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                              เข้าสต็อกแล้ว {stockedCount}/{r.items.length}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                          {r.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span>วงเงิน: <strong className="text-slate-800 dark:text-slate-200">฿{formatMoney(r.budgetLimit)}</strong></span>
                          {r.actualTotal > 0 && (
                            <span>ซื้อจริง: <strong className="text-teal-700 dark:text-teal-300">฿{formatMoney(r.actualTotal)}</strong></span>
                          )}
                          {r.approvalDocNo && <span>อนุมัติหลักการ: <strong>{r.approvalDocNo}</strong></span>}
                          {r.loanContractNo && <span>สัญญายืม: <strong className="font-mono">{r.loanContractNo}</strong></span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCreateRound({ cloneFromRoundId: r.id })}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                          title="สร้างรอบใหม่โดยคัดลอกรายการวัสดุทั้งหมดจากรอบนี้"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>ซื้อซ้ำจากรอบนี้</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRound(r.id, r.roundCode)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                          title="ลบรอบจัดซื้อ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openRound(r.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition cursor-pointer"
                        >
                          <span>เปิดจัดการ (ขั้นที่ {r.currentStep})</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: ฐานข้อมูลวัสดุ TOR (TOR Master Catalog)                  */}
          {/* ============================================================== */}
          {activeTab === 'TOR' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={torSearch}
                      onChange={(e) => setTorSearch(e.target.value)}
                      placeholder="ค้นหาชื่อวัสดุ TOR, รหัส, ชื่อบนใบเสร็จ, หรือชื่อในสต็อก..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <select
                    value={torCategory}
                    onChange={(e) => setTorCategory(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none"
                  >
                    <option value="ALL">ทุกหมวดหมู่ ({torMaterials.length})</option>
                    {PROCUREMENT_TOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedTorIds.size > 0 && (
                    <button
                      type="button"
                      disabled={creatingRound}
                      onClick={() => handleCreateRound({ torMaterialIds: Array.from(selectedTorIds) })}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>สร้างรอบจัดซื้อจาก {selectedTorIds.size} รายการที่เลือก</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTor(null);
                      setOnTorCreatedCallback(null);
                      setTorModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่มวัสดุ TOR ใหม่</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500">
                      <th className="py-2.5 px-2 w-10 text-center">เลือก</th>
                      <th className="py-2.5 px-2 w-24">รหัส</th>
                      <th className="py-2.5 px-3">รายการ & คุณลักษณะเฉพาะ (TOR)</th>
                      <th className="py-2.5 px-2 w-36">ผูกสต็อกคลัง</th>
                      <th className="py-2.5 px-2 w-32 text-right">ราคาล่าสุด</th>
                      <th className="py-2.5 px-2 w-24 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {filteredTor.map((mat) => {
                      const isChecked = selectedTorIds.has(mat.id);
                      const isLow =
                        mat.linkedItem &&
                        mat.linkedItem.currentStock !== undefined &&
                        mat.linkedItem.minStockAlert !== undefined &&
                        mat.linkedItem.currentStock <= mat.linkedItem.minStockAlert;

                      return (
                        <tr key={mat.id} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <td className="py-3 px-2 text-center">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                setSelectedTorIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(mat.id)) next.delete(mat.id);
                                  else next.add(mat.id);
                                  return next;
                                });
                              }}
                              className="w-4 h-4 accent-teal-600 mt-0.5"
                            />
                          </td>
                          <td className="py-3 px-2 font-mono text-[11px] font-bold text-slate-500">
                            {mat.code || '-'}
                          </td>
                          <td className="py-3 px-3 space-y-1">
                            <div className="font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                              <span>{mat.name}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                                {mat.categoryLabel}
                              </span>
                              {Array.isArray(mat.subItems) && mat.subItems.length > 0 && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                                  {mat.subItems.length} ข้อย่อย
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {mat.specification}
                            </p>
                            {(mat.lastReceiptName || mat.lastVendor) && (
                              <div className="text-[10px] text-slate-400 flex flex-wrap gap-2">
                                {mat.lastReceiptName && <span>ใบเสร็จ: {mat.lastReceiptName}</span>}
                                {mat.lastVendor && <span>• ร้าน: {mat.lastVendor.name}</span>}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2">
                            {mat.linkedItem ? (
                              <div
                                className={`p-2 rounded-xl border text-[10px] space-y-0.5 ${
                                  isLow
                                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                                    : 'bg-teal-50/60 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                                }`}
                              >
                                <div className="font-bold flex items-center gap-1 truncate">
                                  <Package className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{mat.linkedItem.name}</span>
                                </div>
                                <div>
                                  คงเหลือ: <strong>{mat.linkedItem.currentStock ?? 0}</strong> {mat.linkedItem.unit}
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTor(mat);
                                  setOnTorCreatedCallback(null);
                                  setTorModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-teal-600 cursor-pointer"
                              >
                                <Link2 className="w-3 h-3" />
                                <span>ผูกพัสดุในสต็อก</span>
                              </button>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                              {mat.lastUnitPrice ? `฿${formatMoney(mat.lastUnitPrice)}` : '-'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              ขอซื้อ {mat.defaultQty} {mat.defaultUnit}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTor(mat);
                                  setOnTorCreatedCallback(null);
                                  setTorModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40 cursor-pointer"
                                title="แก้ไข"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTor(mat)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                title="ลบ"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: ทะเบียนร้านค้า/ผู้ประกอบการ                              */}
          {/* ============================================================== */}
          {activeTab === 'VENDORS' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
              <form onSubmit={handleAddVendor} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ชื่อบริษัท/ผู้ประกอบการ (ใช้ในรายงานสรุปผลการซื้อ)
                  </label>
                  <input
                    type="text"
                    value={newVendorName}
                    onChange={(e) => setNewVendorName(e.target.value)}
                    placeholder="เช่น บริษัท โนเวลชายน์จำกัด สำนักงานใหญ่"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    required
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    หมายเหตุ (ถ้ามี)
                  </label>
                  <input
                    type="text"
                    value={newVendorNote}
                    onChange={(e) => setNewVendorNote(e.target.value)}
                    placeholder="เช่น จำหน่ายเวชภัณฑ์หลัก / เบอร์ติดต่อ"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingVendor}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>เพิ่มร้านค้า</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {vendors.map((v) => (
                  <div key={v.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{v.name}</div>
                      {v.note && <div className="text-xs text-slate-500">{v.note}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`ลบร้านค้า "${v.name}" ?`)) return;
                        await fetch(`/api/admin/procurement/vendors?id=${v.id}`, { method: 'DELETE' });
                        await loadAll();
                      }}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: สมุดผู้ยืมเงิน & ตั้งค่าผู้ลงนามส่วนกลาง                  */}
          {/* ============================================================== */}
          {activeTab === 'PROFILES' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <datalist id="personnel-names-datalist">
                {personnel.map((p) => (
                  <option key={p.userId} value={p.fullName}>
                    {p.department || p.role}
                  </option>
                ))}
              </datalist>

              {/* Borrower Address Book */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      สมุดรายชื่อผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน
                    </h3>
                    <p className="text-xs text-slate-500">
                      เก็บตำแหน่ง เบอร์โทร อีเมล (แบบ กง.006) และที่อยู่ (ใบสำคัญรับเงิน) เพื่อสลับเลือกได้ทันที
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingBorrower({
                        fullName: '',
                        positionInCenter: 'รองประธานคณะกรรมการบริหาร',
                        officialPosition: '',
                        affiliation: 'คณะพยาบาลศาสตร์',
                        province: 'กรุงเทพมหานคร',
                        phone: '',
                        email: '',
                        addressNo: '',
                        subdistrict: '',
                        district: '',
                        addressProvince: 'กทม',
                        isDefault: false,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มรายชื่อ</span>
                  </button>
                </div>

                {editingBorrower && (
                  <form
                    onSubmit={handleSaveBorrower}
                    className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-black text-teal-900 dark:text-teal-200">
                        {editingBorrower.id ? 'แก้ไขข้อมูลผู้ยืมเงิน' : 'เพิ่มรายชื่อผู้ยืมเงินใหม่'}
                      </div>
                      {personnel.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) => {
                            const staff = personnel.find((u) => u.userId === e.target.value);
                            if (!staff) return;
                            setEditingBorrower((prev) => ({
                              ...prev,
                              fullName: staff.fullName,
                              officialPosition: staff.department || staff.executiveRole || prev?.officialPosition || '',
                              phone: staff.phone || prev?.phone || '',
                              email: staff.email || prev?.email || '',
                            }));
                          }}
                          className="px-2.5 py-1 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 text-[11px] font-bold text-teal-800 dark:text-teal-200"
                        >
                          <option value="">-- ดึงชื่อและข้อมูลจากฐานข้อมูลบุคลากร --</option>
                          {personnel.map((p) => (
                            <option key={p.userId} value={p.userId}>
                              {p.fullName} {p.department ? `(${p.department})` : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <input
                        type="text"
                        placeholder="ชื่อ-นามสกุล (เช่น นางสาวจิฬาวัจน์ เลิกนอก) *"
                        value={editingBorrower.fullName || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, fullName: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        required
                      />
                      <input
                        type="text"
                        placeholder="ตำแหน่งในศูนย์ปฏิบัติการฯ"
                        value={editingBorrower.positionInCenter || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, positionInCenter: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="ตำแหน่งราชการ (สำหรับ กง.006)"
                        value={editingBorrower.officialPosition || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, officialPosition: e.target.value }))}
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="เบอร์โทรศัพท์"
                        value={editingBorrower.phone || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, phone: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="email"
                        placeholder="E-mail"
                        value={editingBorrower.email || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, email: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="บ้านเลขที่ (ใบสำคัญรับเงิน)"
                        value={editingBorrower.addressNo || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, addressNo: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="ตำบล/แขวง"
                        value={editingBorrower.subdistrict || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, subdistrict: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="อำเภอ/เขต"
                        value={editingBorrower.district || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, district: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="จังหวัด"
                        value={editingBorrower.addressProvince || ''}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, addressProvince: e.target.value }))}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingBorrower.isDefault)}
                        onChange={(e) => setEditingBorrower((p) => ({ ...p, isDefault: e.target.checked }))}
                        className="accent-teal-600"
                      />
                      <span>ตั้งเป็นค่าเริ่มต้นเวลาสร้างรอบจัดซื้อใหม่</span>
                    </label>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingBorrower(null)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-4 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white cursor-pointer"
                      >
                        {savingProfile ? 'กำลังบันทึก...' : 'บันทึกรายชื่อ'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {borrowers.map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-start justify-between gap-3"
                    >
                      <div className="text-xs space-y-0.5">
                        <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{b.fullName}</span>
                          {b.isDefault && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold">
                              ค่าเริ่มต้น
                            </span>
                          )}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">{b.officialPosition || b.positionInCenter}</div>
                        <div className="text-slate-500 text-[11px]">
                          โทร: {b.phone || '-'} | อีเมล: {b.email || '-'}
                        </div>
                        <div className="text-slate-400 text-[11px]">
                          ที่อยู่: {b.addressNo || '-'} {b.subdistrict || ''} {b.district || ''} {b.addressProvince || ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingBorrower(b)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-teal-50 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {borrowers.length > 1 && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`ลบรายชื่อ "${b.fullName}" ?`)) return;
                              await fetch(`/api/admin/procurement/profiles?id=${b.id}`, { method: 'DELETE' });
                              await loadAll();
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Central Signers & W804 Defaults */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    ตั้งค่าผู้ลงนาม & ข้อมูลส่วนหัวเอกสาร (5 ตำแหน่ง)
                  </h3>
                  <p className="text-xs text-slate-500">
                    ใช้เป็นค่าเริ่มต้นเวลาสร้างรอบจัดซื้อใหม่ (แก้ไขได้ทันทีหากมีการเปลี่ยนผู้บริหารหรือเลขหนังสือ ว 804)
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">บรรทัดส่วนงาน & โทรศัพท์</label>
                    <input
                      type="text"
                      value={signersConfig.departmentLine}
                      onChange={(e) => setSignersConfig((p) => ({ ...p, departmentLine: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">คำนำหน้าเลขหนังสือ</label>
                      <input
                        type="text"
                        value={signersConfig.docPrefix}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, docPrefix: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">วงเงินเริ่มต้น (บาท)</label>
                      <input
                        type="number"
                        value={signersConfig.defaultBudgetLimit}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, defaultBudgetLimit: Number(e.target.value) || 50000 }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ประธานศูนย์ปฏิบัติการฯ</label>
                      <input
                        list="personnel-names-datalist"
                        type="text"
                        value={signersConfig.chairName}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, chairName: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">นักวิชาการพัสดุ</label>
                      <input
                        list="personnel-names-datalist"
                        type="text"
                        value={signersConfig.supplyOfficerName}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, supplyOfficerName: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">หัวหน้าสำนักงานเลขานุการ</label>
                      <input
                        list="personnel-names-datalist"
                        type="text"
                        value={signersConfig.secretaryHeadName}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, secretaryHeadName: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">คณบดีคณะพยาบาลศาสตร์</label>
                      <input
                        list="personnel-names-datalist"
                        type="text"
                        value={signersConfig.deanName}
                        onChange={(e) => setSignersConfig((p) => ({ ...p, deanName: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">ข้อความอ้างอิงระเบียบ ว 804</label>
                    <textarea
                      rows={3}
                      value={signersConfig.w804RefText}
                      onChange={(e) => setSignersConfig((p) => ({ ...p, w804RefText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 leading-relaxed"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    disabled={savingSigners}
                    onClick={handleSaveSignersConfig}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm cursor-pointer"
                  >
                    {savingSigners ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>บันทึกค่าตั้งต้นผู้ลงนาม</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* TOR Add/Edit Modal */}
      <TorMaterialModal
        isOpen={torModalOpen}
        onClose={() => {
          setTorModalOpen(false);
          setEditingTor(null);
          setOnTorCreatedCallback(null);
        }}
        editingMaterial={editingTor}
        vendors={vendors}
        inventoryItems={inventoryItems}
        onSaved={async (saved) => {
          await loadAll();
          if (onTorCreatedCallback) {
            onTorCreatedCallback(saved);
          } else {
            showToast('success', `บันทึกข้อมูล TOR "${saved.name}" เรียบร้อยแล้ว`);
          }
        }}
      />
    </div>
  );
}
