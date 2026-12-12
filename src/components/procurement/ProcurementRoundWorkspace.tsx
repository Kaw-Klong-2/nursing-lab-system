'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Lock,
  Plus,
  Save,
  Trash2,
  AlertTriangle,
  PackagePlus,
  Loader2,
  Sparkles,
  Store,
  Check,
} from 'lucide-react';
import {
  computeRoundItemTotals,
  countPurchasedItems,
  DEFAULT_BORROWER_PROFILE,
  DEFAULT_SIGNERS_CONFIG,
  formatMoney,
  numberToThaiBahtText,
  PROCUREMENT_MATERIAL_GROUPS,
  ProcurementBorrowerSnapshot,
  ProcurementMaterialTorDTO,
  ProcurementRoundDTO,
  ProcurementRoundItemDTO,
  ProcurementSignerProfileDTO,
  ProcurementVendorDTO,
  ProcurementVendorInvoice,
} from '@/lib/procurement-types';
import { ProcurementPreviewType } from '@/lib/procurement-preview-html';
import ProcurementPreviewModal, { downloadProcurementDocx } from './ProcurementPreviewModal';
import TorPickerModal from './TorPickerModal';
import BatchStockInModal from './BatchStockInModal';
import { InventoryItemOption } from './TorMaterialModal';

interface CategoryOption {
  id: string;
  code?: string | null;
  name: string;
}

interface ProcurementRoundWorkspaceProps {
  round: ProcurementRoundDTO;
  torMaterials: ProcurementMaterialTorDTO[];
  vendors: ProcurementVendorDTO[];
  borrowers: ProcurementSignerProfileDTO[];
  inventoryItems: InventoryItemOption[];
  categories: CategoryOption[];
  onBack: () => void;
  onRoundUpdated: (updated: ProcurementRoundDTO) => void;
  onRefreshAll: () => Promise<void>;
  onOpenNewTorModal: (callback: (created: ProcurementMaterialTorDTO) => void) => void;
}

function toInputDate(iso?: string | null): string {
  if (!iso) return '';
  return String(iso).slice(0, 10);
}

export default function ProcurementRoundWorkspace({
  round: initialRound,
  torMaterials,
  vendors,
  borrowers,
  inventoryItems,
  categories,
  onBack,
  onRoundUpdated,
  onRefreshAll,
  onOpenNewTorModal,
}: ProcurementRoundWorkspaceProps) {
  const [draft, setDraft] = useState<ProcurementRoundDTO>(initialRound);
  const [activeStep, setActiveStep] = useState<number>(initialRound.currentStep || 1);
  const [saving, setSaving] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isStockInOpen, setIsStockInOpen] = useState(false);
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    docType: ProcurementPreviewType;
  }>({ open: false, docType: 'STEP1_PRINCIPLE_TOR' });

  const [expandedSpecIdx, setExpandedSpecIdx] = useState<number | null>(null);

  React.useEffect(() => {
    setDraft(initialRound);
  }, [initialRound]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const borrower: ProcurementBorrowerSnapshot = {
    ...DEFAULT_BORROWER_PROFILE,
    ...(draft.borrowerSnapshot || {}),
  };

  // Calculations
  const estimatedTotal = useMemo(() => {
    let sum = 0;
    for (const it of draft.items) {
      if (Array.isArray(it.subItems) && it.subItems.length > 0) {
        sum += it.subItems.reduce(
          (s, sub) => s + (Number(sub.requestedQty) || 0) * (Number(sub.unitPrice) || 0),
          0
        );
      } else {
        sum += (Number(it.requestedQty) || 0) * (Number(it.unitPrice) || 0);
      }
    }
    return Math.round(sum * 100) / 100;
  }, [draft.items]);

  const actualTotal = useMemo(() => {
    const total = draft.items.reduce((sum, it) => sum + computeRoundItemTotals(it).total, 0);
    return Math.round(total * 100) / 100;
  }, [draft.items]);

  const purchasedCount = useMemo(() => countPurchasedItems(draft.items), [draft.items]);
  const loanAmount = draft.loanAmount ?? draft.budgetLimit;
  const cashReturnAuto = Math.max(0, Math.round((loanAmount - actualTotal) * 100) / 100);
  const isOverBudgetEstimate = estimatedTotal > draft.budgetLimit && draft.budgetLimit > 0;
  const isOverBudgetActual = actualTotal > loanAmount && loanAmount > 0;

  const isStep2Unlocked = Boolean(draft.approvalDocNo?.trim()) || draft.currentStep >= 2;
  const isStep3Unlocked = Boolean(draft.loanContractNo?.trim()) || draft.currentStep >= 3;

  const persistRound = async (
    overridePatch?: Partial<ProcurementRoundDTO> & { syncPurchaseHistory?: boolean },
    successMessage?: string
  ): Promise<ProcurementRoundDTO | null> => {
    setSaving(true);
    try {
      const payload = {
        ...draft,
        ...overridePatch,
        items: (overridePatch?.items ?? draft.items).map((it, idx) => ({
          ...it,
          sortOrder: idx + 1,
        })),
      };

      const res = await fetch(`/api/admin/procurement/rounds/${draft.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'ไม่สามารถบันทึกข้อมูลได้');
        return null;
      }
      setDraft(data);
      onRoundUpdated(data);
      if (overridePatch?.syncPurchaseHistory) {
        await onRefreshAll();
      }
      if (successMessage) showToast('success', successMessage);
      return data;
    } catch {
      showToast('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSelectBorrower = (profileId: string) => {
    const found = borrowers.find((b) => b.id === profileId);
    if (!found) return;
    setDraft((prev) => ({
      ...prev,
      borrowerProfileId: found.id,
      borrowerSnapshot: {
        fullName: found.fullName,
        positionInCenter: found.positionInCenter || DEFAULT_BORROWER_PROFILE.positionInCenter,
        centerName: DEFAULT_BORROWER_PROFILE.centerName,
        officialPosition: found.officialPosition || DEFAULT_BORROWER_PROFILE.officialPosition,
        affiliation: found.affiliation || 'คณะพยาบาลศาสตร์',
        province: found.province || 'กรุงเทพมหานคร',
        phone: found.phone || '',
        email: found.email || '',
        addressNo: found.addressNo || '',
        subdistrict: found.subdistrict || '',
        district: found.district || '',
        addressProvince: found.addressProvince || '',
      },
    }));
  };

  const addMaterialsToRound = (materials: ProcurementMaterialTorDTO[]) => {
    setDraft((prev) => {
      const nextItems = [...prev.items];
      for (const mat of materials) {
        const idx = nextItems.length + 1;
        const unitPrice = mat.lastUnitPrice || 0;
        const qty = mat.defaultQty || 1;
        const subItems = Array.isArray(mat.subItems) && mat.subItems.length > 0
          ? mat.subItems.map((s, sIdx) => ({
              ...s,
              subNo: `${idx}.${sIdx + 1}`,
              isPurchased: true,
              actualQty: s.actualQty ?? s.requestedQty,
              actualUnit: s.actualUnit || s.requestedUnit,
              unitPrice: s.unitPrice || 0,
              lineTotal: (s.actualQty ?? s.requestedQty) * (s.unitPrice || 0),
              stockedIn: false,
            }))
          : null;

        nextItems.push({
          torMaterialId: mat.id,
          linkedItemId: mat.linkedItemId || null,
          sortOrder: idx,
          name: mat.name,
          specification: mat.specification,
          requestedQty: qty,
          requestedUnit: mat.defaultUnit || 'ชิ้น',
          subItems,
          isPurchased: true,
          receiptName: mat.lastReceiptName || null,
          actualQty: qty,
          actualUnit: mat.lastActualUnit || mat.defaultUnit || 'ชิ้น',
          unitPrice,
          lineTotal: Math.round(qty * unitPrice * 100) / 100,
          vendorName: mat.lastVendor?.name || null,
          stockedIn: false,
        });
      }
      return { ...prev, items: nextItems };
    });
  };

  const updateItem = (idx: number, patch: Partial<ProcurementRoundItemDTO>) => {
    setDraft((prev) => {
      const next = [...prev.items];
      const merged = { ...next[idx], ...patch };
      const calc = computeRoundItemTotals(merged);
      merged.lineTotal = calc.total;
      next[idx] = merged;
      return { ...prev, items: next };
    });
  };

  const moveItem = (idx: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return {
        ...prev,
        items: next.map((it, i) => ({ ...it, sortOrder: i + 1 })),
      };
    });
  };

  const handleQuickDownload = async (docType: ProcurementPreviewType) => {
    setDownloadingDoc(docType);
    try {
      const saved = await persistRound(undefined);
      await downloadProcurementDocx(saved || draft, docType);
      showToast('success', 'สร้างและดาวน์โหลดไฟล์ Word (.docx) เรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      showToast('error', 'ไม่สามารถสร้างไฟล์ Word ได้');
    } finally {
      setDownloadingDoc(null);
    }
  };

  const handleAdvanceToStep2 = async () => {
    if (!draft.approvalDocNo?.trim()) {
      showToast('error', 'กรุณากรอก "เลขที่บันทึกอนุมัติหลักการ" ที่ได้รับจากคณะก่อนไปขั้นที่ 2');
      return;
    }
    const updated = await persistRound(
      {
        status: draft.currentStep < 2 ? 'STEP1_APPROVED' : draft.status,
        currentStep: Math.max(draft.currentStep, 2),
        step2DocDate: draft.step2DocDate || draft.approvalDocDate || new Date().toISOString(),
        loanAmount: draft.loanAmount || draft.budgetLimit,
      },
      'บันทึกผลอนุมัติหลักการเรียบร้อย — ปลดล็อกขั้นที่ 2 แล้ว!'
    );
    if (updated) setActiveStep(2);
  };

  const handleAdvanceToStep3 = async () => {
    if (!draft.loanContractNo?.trim()) {
      showToast('error', 'กรุณากรอก "เลขที่สัญญายืมเงิน" จากงานคลัง (เช่น 692B97PA00064) ก่อนไปขั้นที่ 3');
      return;
    }
    const updated = await persistRound(
      {
        status: draft.currentStep < 3 ? 'STEP2_LOAN_SUBMITTED' : draft.status,
        currentStep: Math.max(draft.currentStep, 3),
        step3DocDate: draft.step3DocDate || new Date().toISOString(),
      },
      'บันทึกเลขที่สัญญายืมเงินเรียบร้อย — ปลดล็อกขั้นที่ 3 แล้ว!'
    );
    if (updated) setActiveStep(3);
  };

  const vendorInvoices: ProcurementVendorInvoice[] = Array.isArray(draft.vendorInvoices)
    ? draft.vendorInvoices
    : [];

  const syncVendorsFromItems = () => {
    const existingNames = new Set(vendorInvoices.map((v) => v.vendorName.trim()));
    const added: ProcurementVendorInvoice[] = [...vendorInvoices];
    for (const it of draft.items) {
      if (!it.isPurchased) continue;
      if (Array.isArray(it.subItems) && it.subItems.length > 0) {
        for (const sub of it.subItems) {
          const vn = (sub.vendorName || it.vendorName || '').trim();
          if (vn && !existingNames.has(vn)) {
            existingNames.add(vn);
            added.push({ vendorName: vn, invoiceNo: '' });
          }
        }
      } else if (it.vendorName?.trim() && !existingNames.has(it.vendorName.trim())) {
        existingNames.add(it.vendorName.trim());
        added.push({ vendorName: it.vendorName.trim(), invoiceNo: '' });
      }
    }
    setDraft((prev) => ({ ...prev, vendorInvoices: added }));
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้ารายการรอบจัดซื้อ</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-xs font-mono font-black text-teal-700 dark:text-teal-300">
            {draft.roundCode}
          </span>
          <button
            type="button"
            disabled={saving}
            onClick={() => persistRound(undefined, 'บันทึกข้อมูลรอบจัดซื้อเรียบร้อยแล้ว')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:opacity-50 transition cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>บันทึกข้อมูล</span>
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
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

      {/* 3-Step Sequential Pipeline Stepper */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              step: 1,
              title: 'ขั้นที่ 1: ขออนุมัติหลักการ + TOR',
              subtitle: draft.approvalDocNo
                ? `อนุมัติแล้ว: ${draft.approvalDocNo}`
                : 'เลือกวัสดุ TOR ➔ ออกไฟล์ 1 ➔ รอเลขอนุมัติ',
              unlocked: true,
              completed: Boolean(draft.approvalDocNo?.trim()),
            },
            {
              step: 2,
              title: 'ขั้นที่ 2: ขอยืมเงิน + สัญญา กง.006',
              subtitle: draft.loanContractNo
                ? `เลขสัญญา: ${draft.loanContractNo}`
                : 'ออกไฟล์ 2 & 3 ➔ รอเลขที่สัญญายืมเงิน',
              unlocked: isStep2Unlocked,
              completed: Boolean(draft.loanContractNo?.trim()),
            },
            {
              step: 3,
              title: 'ขั้นที่ 3: สรุปผลซื้อ + ส่งใช้คืน + สต็อก',
              subtitle:
                actualTotal > 0
                  ? `ซื้อจริง ${purchasedCount} รายการ (฿${formatMoney(actualTotal)})`
                  : 'กรอกใบเสร็จ/ราคาจริง ➔ ออกไฟล์ 4 & รับเข้าสต็อก',
              unlocked: isStep3Unlocked,
              completed: draft.status === 'STEP3_SETTLED' || draft.status === 'COMPLETED',
            },
          ].map((s) => {
            const isActive = activeStep === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  if (s.unlocked) setActiveStep(s.step);
                  else
                    showToast(
                      'error',
                      s.step === 2
                        ? 'กรุณากรอกเลขที่บันทึกอนุมัติหลักการในขั้นที่ 1 เพื่อปลดล็อกขั้นที่ 2 ก่อนครับ'
                        : 'กรุณากรอกเลขที่สัญญายืมเงินในขั้นที่ 2 เพื่อปลดล็อกขั้นที่ 3 ก่อนครับ'
                    );
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-teal-50 to-cyan-50/60 dark:from-teal-950/50 dark:to-cyan-950/30 border-teal-500 ring-2 ring-teal-500/20'
                    : s.unlocked
                    ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                    : 'bg-slate-100/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800 opacity-65'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black text-xs ${
                    s.completed
                      ? 'bg-emerald-600 text-white'
                      : isActive
                      ? 'bg-teal-600 text-white'
                      : s.unlocked
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {s.completed ? <Check className="w-4 h-4" /> : s.unlocked ? s.step : <Lock className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 dark:text-white truncate">{s.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{s.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* STEP 1: ขออนุมัติหลักการจัดซื้อ + ตารางคุณลักษณะเฉพาะ (TOR)        */}
      {/* ================================================================= */}
      {activeStep === 1 && (
        <div className="space-y-5">
          {/* Form Details Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  ขั้นที่ 1: ข้อมูลบันทึกขออนุมัติหลักการจัดซื้อ (ว 804) & รายการ TOR
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ปรับชื่อหมวดวัสดุ วงเงินงบประมาณ ผู้รับผิดชอบ และเลือกวัสดุจากฐานข้อมูล TOR ด้านล่าง
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.useThaiDigitsStep12}
                  onChange={(e) => setDraft((p) => ({ ...p, useThaiDigitsStep12: e.target.checked }))}
                  className="accent-teal-600"
                />
                <span>ใช้เลขไทย (๐-๙) ในเอกสารขั้นที่ 1-2</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ชื่อรอบการจัดซื้อ (สำหรับค้นหาในระบบ)
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  หมวดวัสดุที่ขอซื้อ (พิมพ์ปรับเองได้)
                </label>
                <input
                  list="material-groups-list"
                  value={draft.materialCategory}
                  onChange={(e) => setDraft((p) => ({ ...p, materialCategory: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
                <datalist id="material-groups-list">
                  {PROCUREMENT_MATERIAL_GROUPS.map((g) => (
                    <option key={g} value={g} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วงเงินงบประมาณที่ขออนุมัติ (บาท)
                </label>
                <input
                  type="number"
                  step="100"
                  value={draft.budgetLimit}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      budgetLimit: Number(e.target.value) || 0,
                      loanAmount: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black text-teal-700 dark:text-teal-300"
                />
                <div className="text-[10px] text-slate-400 mt-0.5">
                  ({numberToThaiBahtText(draft.budgetLimit)})
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เลขที่บันทึกขออนุมัติหลักการ
                </label>
                <input
                  type="text"
                  value={draft.step1DocNo || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, step1DocNo: e.target.value }))}
                  placeholder="อว 6501.38/1301"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่บันทึกขออนุมัติหลักการ
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.step1DocDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, step1DocDate: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน / ผู้ตรวจรับ
                </label>
                <select
                  value={draft.borrowerProfileId || ''}
                  onChange={(e) => handleSelectBorrower(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                >
                  {borrowers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ปีงบประมาณ (พ.ศ.) / แหล่งเงิน
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draft.fiscalYear}
                    onChange={(e) => setDraft((p) => ({ ...p, fiscalYear: e.target.value }))}
                    className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.budgetSource}
                    onChange={(e) => setDraft((p) => ({ ...p, budgetSource: e.target.value }))}
                    className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                เหตุผลความจำเป็น (ย่อหน้าแรกของบันทึกขออนุมัติหลักการ)
              </label>
              <textarea
                rows={2}
                value={draft.reasonText}
                onChange={(e) => setDraft((p) => ({ ...p, reasonText: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white leading-relaxed"
              />
            </div>

            {/* Budget Estimate Progress Bar */}
            <div
              className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                isOverBudgetEstimate
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700'
              }`}
            >
              <div className="text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  ยอดประมาณการจากราคาล่าสุด ({draft.items.length} รายการ):{' '}
                </span>
                <span
                  className={`font-black text-sm ${
                    isOverBudgetEstimate
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-teal-700 dark:text-teal-300'
                  }`}
                >
                  ฿{formatMoney(estimatedTotal)}
                </span>
                <span className="text-slate-500 ml-1.5">/ วงเงิน ฿{formatMoney(draft.budgetLimit)}</span>
              </div>
              {isOverBudgetEstimate && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4" />
                  ยอดประมาณการเกินวงเงินที่ตั้งไว้! กรุณาปรับจำนวนหรือวงเงิน
                </span>
              )}
            </div>
          </div>

          {/* Selected TOR Items Section */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  รายการวัสดุและคุณลักษณะเฉพาะ (TOR) ในรอบนี้ ({draft.items.length} รายการ)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เลือกจากฐานข้อมูล TOR ได้ง่ายๆ หรือเพิ่มของใหม่ (ระบบเก็บเข้าคลัง TOR ให้อัตโนมัติ)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>เลือกวัสดุจากฐานข้อมูล TOR</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenNewTorModal((created) => {
                      addMaterialsToRound([created]);
                      showToast('success', `เพิ่ม "${created.name}" เข้าฐานข้อมูล TOR และใบขอซื้อแล้ว`);
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-xs transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>สร้างวัสดุใหม่ (+เก็บเข้าคลัง TOR)</span>
                </button>
              </div>
            </div>

            {draft.items.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                  ยังไม่มีรายการวัสดุในรอบจัดซื้อนี้
                </p>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>เปิดคลังวัสดุ TOR (มี 40 รายการพร้อมเลือก)</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase">
                      <th className="py-2.5 px-2 w-14 text-center">ลำดับ</th>
                      <th className="py-2.5 px-3">รายการวัสดุ & คุณลักษณะเฉพาะ (TOR)</th>
                      <th className="py-2.5 px-2 w-24 text-center">จำนวน</th>
                      <th className="py-2.5 px-2 w-24 text-center">หน่วยนับ</th>
                      <th className="py-2.5 px-2 w-28 text-right">ราคาประเมิน</th>
                      <th className="py-2.5 px-2 w-28 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {draft.items.map((item, idx) => {
                      const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 0;
                      const isExpanded = expandedSpecIdx === idx;
                      return (
                        <tr key={item.id || `new-${idx}`} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          <td className="py-3 px-2 text-center">
                            <div className="font-black text-slate-700 dark:text-slate-300">{idx + 1}</div>
                            <div className="flex items-center justify-center gap-0.5 mt-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveItem(idx, -1)}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === draft.items.length - 1}
                                onClick={() => moveItem(idx, 1)}
                                className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-3 space-y-1.5">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => updateItem(idx, { name: e.target.value })}
                              className="w-full font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 focus:border-teal-500 outline-none pb-0.5"
                            />
                            {hasSubs && (
                              <div className="space-y-1 pl-2 border-l-2 border-indigo-300 dark:border-indigo-700">
                                {item.subItems!.map((sub, sIdx) => (
                                  <div key={sIdx} className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                      {idx + 1}.{sIdx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      value={sub.label}
                                      onChange={(e) => {
                                        const subs = [...item.subItems!];
                                        subs[sIdx] = { ...subs[sIdx], label: e.target.value };
                                        updateItem(idx, { subItems: subs });
                                      }}
                                      className="flex-1 min-w-[140px] px-2 py-0.5 rounded bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-slate-800 dark:text-slate-200"
                                    />
                                    <input
                                      type="number"
                                      step="any"
                                      value={sub.requestedQty}
                                      onChange={(e) => {
                                        const subs = [...item.subItems!];
                                        subs[sIdx] = { ...subs[sIdx], requestedQty: Number(e.target.value) };
                                        updateItem(idx, { subItems: subs });
                                      }}
                                      className="w-16 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center"
                                    />
                                    <input
                                      type="text"
                                      value={sub.requestedUnit}
                                      onChange={(e) => {
                                        const subs = [...item.subItems!];
                                        subs[sIdx] = { ...subs[sIdx], requestedUnit: e.target.value };
                                        updateItem(idx, { subItems: subs });
                                      }}
                                      className="w-16 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const subs = item.subItems!.filter((_, i) => i !== sIdx);
                                        updateItem(idx, { subItems: subs.length > 0 ? subs : null });
                                      }}
                                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {isExpanded ? (
                              <textarea
                                rows={4}
                                value={item.specification}
                                onChange={(e) => updateItem(idx, { specification: e.target.value })}
                                className="w-full p-2.5 rounded-xl border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed"
                              />
                            ) : (
                              <p
                                onClick={() => setExpandedSpecIdx(idx)}
                                className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 cursor-pointer hover:text-teal-700 dark:hover:text-teal-300"
                                title="คลิกเพื่อแก้ไขข้อความ TOR เฉพาะรอบนี้"
                              >
                                {item.specification}
                              </p>
                            )}

                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => setExpandedSpecIdx(isExpanded ? null : idx)}
                                className="text-[10px] font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                              >
                                {isExpanded ? 'ซ่อนกล่องแก้ไข TOR' : 'แก้ไขข้อความ TOR'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const curr = Array.isArray(item.subItems) ? item.subItems : [];
                                  updateItem(idx, {
                                    subItems: [
                                      ...curr,
                                      {
                                        subNo: `${idx + 1}.${curr.length + 1}`,
                                        label: `ข้อย่อย ${curr.length + 1}`,
                                        requestedQty: 1,
                                        requestedUnit: item.requestedUnit,
                                        isPurchased: true,
                                        actualQty: 1,
                                        actualUnit: item.requestedUnit,
                                        unitPrice: 0,
                                        lineTotal: 0,
                                      },
                                    ],
                                  });
                                }}
                                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                              >
                                + เพิ่มข้อย่อย (.{((item.subItems?.length || 0) + 1)})
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-2 text-center">
                            {hasSubs ? (
                              <span className="text-[11px] text-slate-400">ตามข้อย่อย</span>
                            ) : (
                              <input
                                type="number"
                                step="any"
                                min="0.1"
                                value={item.requestedQty}
                                onChange={(e) =>
                                  updateItem(idx, {
                                    requestedQty: Number(e.target.value),
                                    actualQty: Number(e.target.value),
                                  })
                                }
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center font-bold text-slate-900 dark:text-white"
                              />
                            )}
                          </td>

                          <td className="py-3 px-2 text-center">
                            {hasSubs ? (
                              <span className="text-[11px] text-slate-400">-</span>
                            ) : (
                              <input
                                type="text"
                                value={item.requestedUnit}
                                onChange={(e) =>
                                  updateItem(idx, {
                                    requestedUnit: e.target.value,
                                    actualUnit: item.actualUnit || e.target.value,
                                  })
                                }
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center text-slate-900 dark:text-white"
                              />
                            )}
                          </td>

                          <td className="py-3 px-2 text-right font-mono text-slate-600 dark:text-slate-300">
                            {item.unitPrice > 0 ? `฿${formatMoney(item.unitPrice * item.requestedQty)}` : '-'}
                          </td>

                          <td className="py-3 px-2 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  items: p.items
                                    .filter((_, i) => i !== idx)
                                    .map((it, i) => ({ ...it, sortOrder: i + 1 })),
                                }))
                              }
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                              title="ลบรายการนี้"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Step 1 Export Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewState({ open: true, docType: 'STEP1_PRINCIPLE_TOR' })}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>ดูตัวอย่างเอกสาร A4 (ไฟล์ 1)</span>
                </button>
                <button
                  type="button"
                  disabled={downloadingDoc === 'STEP1_PRINCIPLE_TOR' || draft.items.length === 0}
                  onClick={() => handleQuickDownload('STEP1_PRINCIPLE_TOR')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm disabled:opacity-40 transition cursor-pointer"
                >
                  {downloadingDoc === 'STEP1_PRINCIPLE_TOR' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>ดาวน์โหลด Word ไฟล์ 1 (ขออนุมัติหลักการ + TOR)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Step 1 -> Step 2 Milestone Gate */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-50/90 via-white to-teal-50/70 dark:from-amber-950/30 dark:via-slate-900 dark:to-teal-950/30 border border-amber-200 dark:border-amber-800/70 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                จังหวะรอผลอนุมัติ ➔ กรอกเลขบันทึกอนุมัติหลักการเพื่อไปขั้นที่ 2 (ขอยืมเงิน + กง.006)
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              เมื่อพิมพ์ไฟล์ 1 เสนอคณบดีอนุมัติเรียบร้อยแล้ว ให้นำเลขที่และวันที่บันทึกที่ได้รับอนุมัติมากรอกด้านล่าง ระบบจะดึงไปอ้างอิงในบันทึกขอยืมเงินและรายงานสรุปผลซื้อให้อัตโนมัติ
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เลขที่บันทึกอนุมัติหลักการ *
                </label>
                <input
                  type="text"
                  value={draft.approvalDocNo || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, approvalDocNo: e.target.value }))}
                  placeholder="เช่น อว 6501.38/1310"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่บันทึกอนุมัติหลักการ
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.approvalDocDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, approvalDocDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleAdvanceToStep2}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition cursor-pointer"
              >
                <span>บันทึกผลอนุมัติ & ไปขั้นที่ 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 2: ขออนุมัติยืมเงิน + สัญญาการยืมเงิน (แบบ กง.006)            */}
      {/* ================================================================= */}
      {activeStep === 2 && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  ขั้นที่ 2: ขออนุมัติยืมเงินทดรองจ่าย + สัญญาการยืมเงิน (แบบ กง.006)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  อ้างอิงบันทึกอนุมัติหลักการเลขที่ <strong className="text-teal-700 dark:text-teal-300">{draft.approvalDocNo || '-'}</strong> | จำนวน {draft.items.length} รายการ
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-800">
                ผู้ยืม: {borrower.fullName}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เลขที่บันทึกขออนุมัติยืมเงิน
                </label>
                <input
                  type="text"
                  value={draft.step2DocNo || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, step2DocNo: e.target.value }))}
                  placeholder="เช่น อว 6501.38/1311"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่บันทึกขอยืมเงิน
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.step2DocDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, step2DocDate: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  จำนวนเงินที่ขอยืม (บาท)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={loanAmount}
                  onChange={(e) => setDraft((p) => ({ ...p, loanAmount: Number(e.target.value) || 0 }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black text-indigo-700 dark:text-indigo-300"
                />
                <div className="text-[10px] text-slate-400 mt-0.5">({numberToThaiBahtText(loanAmount)})</div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันครบกำหนดสัญญา (เว้นว่างให้คลังกรอกได้)
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.loanDueDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, loanDueDate: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Borrower details preview for กง.006 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs space-y-1">
              <div className="font-black text-slate-800 dark:text-slate-200">
                ข้อมูลผู้ยืมเงินที่จะปรากฏในแบบ กง.006 และใบสำคัญรับเงิน:
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                {borrower.fullName} | ตำแหน่ง: {borrower.officialPosition} | สังกัด: {borrower.affiliation} | โทร: {borrower.phone || '-'} | อีเมล: {borrower.email || '-'}
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                ที่อยู่ (ใบสำคัญรับเงิน): {borrower.addressNo || '-'} แขวง/ตำบล {borrower.subdistrict || '-'} เขต/อำเภอ {borrower.district || '-'} จังหวัด {borrower.addressProvince || '-'}
              </div>
            </div>

            {/* Two Document Export Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    <span>ไฟล์ 2: บันทึกข้อความขออนุมัติยืมเงิน</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    อ้างถึงบันทึกอนุมัติหลักการ พร้อมยอดเงินยืมและช่องลงนามครบทั้ง 3 ลำดับ
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewState({ open: true, docType: 'STEP2_LOAN_MEMO' })}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>พรีวิว A4</span>
                  </button>
                  <button
                    type="button"
                    disabled={downloadingDoc === 'STEP2_LOAN_MEMO'}
                    onClick={() => handleQuickDownload('STEP2_LOAN_MEMO')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                  >
                    {downloadingDoc === 'STEP2_LOAN_MEMO' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>ดาวน์โหลด Word (.docx)</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    <span>ไฟล์ 3: สัญญาการยืมเงิน (แบบ กง.006 หน้า-หลัง)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    ครบทั้งหน้า 1 (สัญญา+ใบรับเงิน) และหน้า 2 (ตารางรายการส่งใช้เงินยืม + หมายเหตุ พิมพ์ 3 ชุด)
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewState({ open: true, docType: 'STEP2_KONG006' })}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>พรีวิว A4</span>
                  </button>
                  <button
                    type="button"
                    disabled={downloadingDoc === 'STEP2_KONG006'}
                    onClick={() => handleQuickDownload('STEP2_KONG006')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    {downloadingDoc === 'STEP2_KONG006' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>ดาวน์โหลด Word (.docx)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 -> Step 3 Milestone Gate */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-50/90 via-white to-emerald-50/70 dark:from-indigo-950/30 dark:via-slate-900 dark:to-emerald-950/30 border border-indigo-200 dark:border-indigo-800/70 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                จังหวะรอรับเลขสัญญาจากคลัง ➔ กรอกเลขที่สัญญายืมเงินเพื่อไปขั้นที่ 3 (บันทึกผลซื้อจริง)
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เลขที่สัญญายืมเงิน (กง.006) *
                </label>
                <input
                  type="text"
                  value={draft.loanContractNo || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, loanContractNo: e.target.value }))}
                  placeholder="เช่น 692B97PA00064"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่สัญญายืมเงิน
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.loanContractDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, loanContractDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleAdvanceToStep3}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition cursor-pointer"
              >
                <span>บันทึกเลขสัญญา & ไปขั้นที่ 3</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 3: บันทึกผลซื้อจริง + ส่งใช้คืนเงินยืม + ใบสำคัญรับเงิน + สต็อก */}
      {/* ================================================================= */}
      {activeStep === 3 && (
        <div className="space-y-5">
          {/* Financial KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">วงเงินยืมตามสัญญา ({draft.loanContractNo || '-'})</div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">฿{formatMoney(loanAmount)}</div>
              <div className="text-[11px] text-slate-400">({numberToThaiBahtText(loanAmount)})</div>
            </div>

            <div
              className={`p-4 rounded-2xl border shadow-xs ${
                isOverBudgetActual
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                  : 'bg-teal-50/60 dark:bg-teal-950/20 border-teal-200 dark:border-teal-800'
              }`}
            >
              <div className="text-[11px] font-bold text-teal-700 dark:text-teal-300">
                ยอดจัดซื้อจริง ({purchasedCount} จาก {draft.items.length} รายการ)
              </div>
              <div className="text-2xl font-black text-teal-700 dark:text-teal-300 mt-1">
                ฿{formatMoney(actualTotal)}
              </div>
              <div className="text-[11px] text-teal-600/80 dark:text-teal-400/80">
                ({numberToThaiBahtText(actualTotal)})
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 shadow-xs">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">เงินสดคงเหลือส่งคืนคลัง</div>
              <div className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">
                ฿{formatMoney(cashReturnAuto)}
              </div>
              <div className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
                ({numberToThaiBahtText(cashReturnAuto)})
              </div>
            </div>
          </div>

          {/* Dates, Vendor Invoices & Cash Return Receipt */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                ข้อมูลใบกำกับภาษี ร้านค้า และใบเสร็จคืนเงินสด
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.useThaiDigitsStep3}
                  onChange={(e) => setDraft((p) => ({ ...p, useThaiDigitsStep3: e.target.checked }))}
                  className="accent-teal-600"
                />
                <span>ใช้เลขไทย (๐-๙) ในเอกสารขั้นที่ 3 (ปกติไฟล์ 4 ใช้เลขอารบิก)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เลขที่บันทึกรายงานผล
                </label>
                <input
                  type="text"
                  value={draft.step3DocNo || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, step3DocNo: e.target.value }))}
                  placeholder="อว 6501.38/"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่รายงานผล & ส่งใช้คืน
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.step3DocDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, step3DocDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่ซื้อจริง (ในใบกำกับภาษี)
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.purchaseDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, purchaseDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่ส่งมอบ/ตรวจรับพัสดุ
                </label>
                <input
                  type="date"
                  value={toInputDate(draft.deliveryDate)}
                  onChange={(e) => setDraft((p) => ({ ...p, deliveryDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">
                  ใบเสร็จคืนเงินสด (เล่มที่ / เลขที่)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draft.cashReturnReceiptBook || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, cashReturnReceiptBook: e.target.value }))}
                    placeholder="เล่มที่ 5700"
                    className="w-1/2 px-2.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.cashReturnReceiptNo || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, cashReturnReceiptNo: e.target.value }))}
                    placeholder="เลขที่ 0332"
                    className="w-1/2 px-2.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Vendor Invoices List */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-teal-600" />
                  <span>รายชื่อผู้ประกอบการ & เลขที่ใบกำกับภาษี (แสดงข้อ 1.1, 1.2, 1.3 ในรายงานผล)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={syncVendorsFromItems}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 cursor-pointer"
                  >
                    ดึงร้านค้าจากตารางด้านล่างอัตโนมัติ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        vendorInvoices: [...vendorInvoices, { vendorName: '', invoiceNo: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มร้านค้า</span>
                  </button>
                </div>
              </div>

              <datalist id="procurement-vendors-datalist">
                {vendors.map((v) => (
                  <option key={v.id} value={v.name} />
                ))}
              </datalist>

              {vendorInvoices.length === 0 ? (
                <div className="text-[11px] text-slate-400">
                  กด &ldquo;ดึงร้านค้าจากตารางด้านล่างอัตโนมัติ&rdquo; หรือ &ldquo;เพิ่มร้านค้า&rdquo; เพื่อกรอกเลขที่ใบกำกับภาษีแต่ละร้าน
                </div>
              ) : (
                <div className="space-y-2">
                  {vendorInvoices.map((vi, vIdx) => (
                    <div key={vIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <span className="sm:col-span-1 text-xs font-mono font-bold text-slate-500">
                        1.{vIdx + 1}
                      </span>
                      <input
                        list="procurement-vendors-datalist"
                        value={vi.vendorName}
                        onChange={(e) => {
                          const next = [...vendorInvoices];
                          next[vIdx] = { ...next[vIdx], vendorName: e.target.value };
                          setDraft((p) => ({ ...p, vendorInvoices: next }));
                        }}
                        placeholder="ชื่อบริษัท/ผู้ประกอบการ"
                        className="sm:col-span-6 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={vi.invoiceNo}
                        onChange={(e) => {
                          const next = [...vendorInvoices];
                          next[vIdx] = { ...next[vIdx], invoiceNo: e.target.value };
                          setDraft((p) => ({ ...p, vendorInvoices: next }));
                        }}
                        placeholder="เลขที่ใบกำกับภาษี/ใบเสร็จ เช่น 6908-V0540"
                        className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            vendorInvoices: vendorInvoices.filter((_, i) => i !== vIdx),
                          }))
                        }
                        className="sm:col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg justify-self-end cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actual Purchased Items Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  บันทึกรายการและราคาที่ซื้อจริง (ติ๊กออกได้หากไม่ได้ซื้อรายการนั้น)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เมื่อกดบันทึก ระบบจะจำราคาซื้อล่าสุด ชื่อบนใบเสร็จ และร้านค้ากลับเข้าคลัง TOR อัตโนมัติเพื่อซื้อซ้ำรอบหน้า
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const saved = await persistRound(
                    { syncPurchaseHistory: true, status: 'STEP3_SETTLED', currentStep: 3 },
                    'บันทึกผลซื้อจริงและอัปเดตราคา/ร้านค้าเข้าคลัง TOR แล้ว!'
                  );
                  if (saved) setIsStockInOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>ส่งรายการที่ซื้อจริงเข้าสต็อกคลังพัสดุ</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[960px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500">
                    <th className="py-2.5 px-2 w-12 text-center">ซื้อจริง</th>
                    <th className="py-2.5 px-2 w-12 text-center">ข้อ</th>
                    <th className="py-2.5 px-2">ชื่อ TOR & ชื่อสินค้าตามใบเสร็จ</th>
                    <th className="py-2.5 px-2 w-20 text-center">จำนวน</th>
                    <th className="py-2.5 px-2 w-24 text-center">หน่วย</th>
                    <th className="py-2.5 px-2 w-28 text-right">ราคา/หน่วย</th>
                    <th className="py-2.5 px-2 w-28 text-right">รวม (บาท)</th>
                    <th className="py-2.5 px-2 w-48">ผู้ประกอบการ/ร้านค้า</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {draft.items.map((item, idx) => {
                    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 0;
                    const calc = computeRoundItemTotals(item);
                    return (
                      <tr
                        key={item.id || `s3-${idx}`}
                        className={`align-top ${!item.isPurchased ? 'opacity-45 bg-slate-50 dark:bg-slate-900/60' : ''}`}
                      >
                        <td className="py-3 px-2 text-center">
                          <input
                            type="checkbox"
                            checked={item.isPurchased}
                            onChange={(e) => updateItem(idx, { isPurchased: e.target.checked })}
                            className="w-4 h-4 accent-teal-600 mt-1"
                          />
                        </td>
                        <td className="py-3 px-2 text-center font-bold text-slate-600 dark:text-slate-400">
                          {item.sortOrder}
                          {item.stockedIn && (
                            <div className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                              เข้าคลัง✓
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-2 space-y-1.5">
                          <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                          {hasSubs ? (
                            <div className="space-y-2 pt-1">
                              {item.subItems!.map((sub, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="p-2 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-800/50 grid grid-cols-12 gap-1.5 items-center"
                                >
                                  <span className="col-span-1 font-mono font-bold text-indigo-600 text-[11px]">
                                    {item.sortOrder}.{sIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={sub.receiptName || sub.label}
                                    onChange={(e) => {
                                      const subs = [...item.subItems!];
                                      subs[sIdx] = { ...subs[sIdx], receiptName: e.target.value };
                                      updateItem(idx, { subItems: subs });
                                    }}
                                    placeholder="ชื่อสินค้าในใบเสร็จ"
                                    className="col-span-4 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]"
                                  />
                                  <input
                                    type="number"
                                    step="any"
                                    value={sub.actualQty ?? sub.requestedQty}
                                    onChange={(e) => {
                                      const subs = [...item.subItems!];
                                      const q = Number(e.target.value) || 0;
                                      const p = Number(subs[sIdx].unitPrice) || 0;
                                      subs[sIdx] = { ...subs[sIdx], actualQty: q, lineTotal: Math.round(q * p * 100) / 100 };
                                      updateItem(idx, { subItems: subs });
                                    }}
                                    className="col-span-2 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] text-center"
                                  />
                                  <input
                                    type="text"
                                    value={sub.actualUnit || sub.requestedUnit}
                                    onChange={(e) => {
                                      const subs = [...item.subItems!];
                                      subs[sIdx] = { ...subs[sIdx], actualUnit: e.target.value };
                                      updateItem(idx, { subItems: subs });
                                    }}
                                    className="col-span-2 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] text-center"
                                  />
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={sub.unitPrice || 0}
                                    onChange={(e) => {
                                      const subs = [...item.subItems!];
                                      const p = Number(e.target.value) || 0;
                                      const q = Number(subs[sIdx].actualQty ?? subs[sIdx].requestedQty) || 0;
                                      subs[sIdx] = { ...subs[sIdx], unitPrice: p, lineTotal: Math.round(q * p * 100) / 100 };
                                      updateItem(idx, { subItems: subs });
                                    }}
                                    className="col-span-3 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] text-right font-mono"
                                  />
                                </div>
                              ))}
                            </div>
                          ) : (
                            <input
                              type="text"
                              disabled={!item.isPurchased}
                              value={item.receiptName || ''}
                              onChange={(e) => updateItem(idx, { receiptName: e.target.value })}
                              placeholder="ชื่อสินค้า/ยี่ห้อบนใบเสร็จ (ถ้ามี) เช่น (NSS 1000ML OTSUKA)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-200"
                            />
                          )}
                        </td>

                        <td className="py-3 px-2 text-center">
                          {hasSubs ? (
                            <span className="text-[10px] text-slate-400">ตามข้อย่อย</span>
                          ) : (
                            <input
                              type="number"
                              step="any"
                              disabled={!item.isPurchased}
                              value={item.actualQty ?? item.requestedQty}
                              onChange={(e) => updateItem(idx, { actualQty: Number(e.target.value) || 0 })}
                              className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center font-bold"
                            />
                          )}
                        </td>

                        <td className="py-3 px-2 text-center">
                          {hasSubs ? (
                            <span className="text-[10px] text-slate-400">-</span>
                          ) : (
                            <input
                              type="text"
                              disabled={!item.isPurchased}
                              value={item.actualUnit || item.requestedUnit}
                              onChange={(e) => updateItem(idx, { actualUnit: e.target.value })}
                              className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center"
                            />
                          )}
                        </td>

                        <td className="py-3 px-2 text-right">
                          {hasSubs ? (
                            <span className="text-[10px] text-slate-400">-</span>
                          ) : (
                            <input
                              type="number"
                              step="0.01"
                              disabled={!item.isPurchased}
                              value={item.unitPrice}
                              onChange={(e) => updateItem(idx, { unitPrice: Number(e.target.value) || 0 })}
                              className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-right font-mono font-bold"
                            />
                          )}
                        </td>

                        <td className="py-3 px-2 text-right font-mono font-black text-slate-900 dark:text-white pt-4">
                          {item.isPurchased ? formatMoney(calc.total) : '-'}
                        </td>

                        <td className="py-3 px-2">
                          <input
                            list="procurement-vendors-datalist"
                            disabled={!item.isPurchased}
                            value={item.vendorName || ''}
                            onChange={(e) => updateItem(idx, { vendorName: e.target.value })}
                            placeholder="เลือก/พิมพ์ชื่อร้านค้า"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Step 3 Save + Export Action Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  persistRound(
                    { syncPurchaseHistory: true, status: 'STEP3_SETTLED', currentStep: 3 },
                    'บันทึกผลซื้อจริงและอัปเดตราคาล่าสุด/ร้านค้าเข้าฐานข้อมูล TOR เรียบร้อยแล้ว!'
                  )
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>บันทึกผลซื้อจริง & จำราคา/ร้านค้าเข้าคลัง TOR</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewState({ open: true, docType: 'STEP3_ALL' })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>พรีวิว A4 (ชุดไฟล์ 4)</span>
                </button>
                <button
                  type="button"
                  disabled={downloadingDoc === 'STEP3_ALL'}
                  onClick={() => handleQuickDownload('STEP3_ALL')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
                >
                  {downloadingDoc === 'STEP3_ALL' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>ดาวน์โหลด Word ไฟล์ 4 (รวม 3 เอกสาร)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <TorPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        torMaterials={torMaterials}
        alreadySelectedTorIds={draft.items.map((i) => i.torMaterialId).filter(Boolean) as string[]}
        onConfirmSelect={(selected) => {
          addMaterialsToRound(selected);
          showToast('success', `เพิ่ม ${selected.length} รายการลงใบขอซื้อแล้ว`);
        }}
        onRequestAddNewTor={() => {
          setIsPickerOpen(false);
          onOpenNewTorModal((created) => {
            addMaterialsToRound([created]);
            showToast('success', `เพิ่ม "${created.name}" เข้าฐานข้อมูล TOR และใบขอซื้อแล้ว`);
          });
        }}
      />

      <ProcurementPreviewModal
        isOpen={previewState.open}
        onClose={() => setPreviewState((p) => ({ ...p, open: false }))}
        round={draft}
        initialDocType={previewState.docType}
      />

      <BatchStockInModal
        isOpen={isStockInOpen}
        onClose={() => setIsStockInOpen(false)}
        round={draft}
        inventoryItems={inventoryItems}
        categories={categories}
        onCompleted={async () => {
          const res = await fetch(`/api/admin/procurement/rounds/${draft.id}`);
          if (res.ok) {
            const refreshed = await res.json();
            setDraft(refreshed);
            onRoundUpdated(refreshed);
          }
          await onRefreshAll();
        }}
      />
    </div>
  );
}
