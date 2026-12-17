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
  UserCog,
  Building2,
  Copy,
} from 'lucide-react';
import { THAI_MONTHS } from '@/lib/ac-memo-docx';
import {
  computeRoundItemTotals,
  countPurchasedItems,
  DEFAULT_BORROWER_PROFILE,
  formatMoney,
  getCurrentThaiFiscalYear,
  mergeParentAndSingleSubName,
  numberToThaiBahtText,
  PROCUREMENT_MATERIAL_GROUPS,
  ProcurementBorrowerSnapshot,
  ProcurementMaterialTorDTO,
  ProcurementPersonnelOption,
  ProcurementRoundDTO,
  ProcurementRoundItemDTO,
  ProcurementSignerProfileDTO,
  ProcurementVendorDTO,
  ProcurementVendorInvoice,
} from '@/lib/procurement-types';
import { ProcurementPreviewType } from '@/lib/procurement-preview-html';
import ProcurementPreviewModal, { downloadProcurementDocx } from './ProcurementPreviewModal';
import TorPickerModal, { TorPickedResult } from './TorPickerModal';
import BatchStockInModal from './BatchStockInModal';
import { InventoryItemOption } from './TorMaterialModal';
import ThaiDatePicker from '@/components/common/ThaiDatePicker';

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
  personnel: ProcurementPersonnelOption[];
  inventoryItems: InventoryItemOption[];
  categories: CategoryOption[];
  onBack: () => void;
  onRoundUpdated: (updated: ProcurementRoundDTO) => void;
  onRefreshAll: () => Promise<void>;
  onOpenNewTorModal: (callback: (created: ProcurementMaterialTorDTO) => void) => void;
}

function parseMonthYearBE(iso?: string | null): { monthIndex: number; yearBE: number } {
  const d = iso ? new Date(iso) : new Date();
  const valid = !Number.isNaN(d.getTime()) ? d : new Date();
  return {
    monthIndex: valid.getMonth(),
    yearBE: valid.getFullYear() + 543,
  };
}

function buildIsoFromMonthYearBE(monthIndex: number, yearBE: number): string {
  const yearCE = (Number(yearBE) || new Date().getFullYear() + 543) - 543;
  const m = String(Math.min(12, Math.max(1, monthIndex + 1))).padStart(2, '0');
  return `${yearCE}-${m}-01`;
}

function MonthYearPicker({
  valueIso,
  onChangeIso,
}: {
  valueIso?: string | null;
  onChangeIso: (nextIso: string) => void;
}) {
  const { monthIndex, yearBE } = parseMonthYearBE(valueIso);
  return (
    <div className="flex gap-1.5">
      <select
        value={monthIndex}
        onChange={(e) => onChangeIso(buildIsoFromMonthYearBE(Number(e.target.value), yearBE))}
        className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
      >
        {THAI_MONTHS.map((m, idx) => (
          <option key={m} value={idx}>
            {m}
          </option>
        ))}
      </select>
      <input
        type="number"
        value={yearBE}
        onChange={(e) => onChangeIso(buildIsoFromMonthYearBE(monthIndex, Number(e.target.value)))}
        className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-center text-slate-900 dark:text-white"
        title="พ.ศ."
      />
    </div>
  );
}

export default function ProcurementRoundWorkspace({
  round: initialRound,
  torMaterials,
  vendors,
  borrowers,
  personnel,
  inventoryItems,
  categories,
  onBack,
  onRoundUpdated,
  onRefreshAll,
  onOpenNewTorModal,
}: ProcurementRoundWorkspaceProps) {
  const normalizeUrgency = (r: ProcurementRoundDTO): ProcurementRoundDTO => ({
    ...r,
    step1Urgency: r.step1Urgency === 'ด่วนที่สุด' ? '' : r.step1Urgency || '',
    step2Urgency: r.step2Urgency === 'ด่วนที่สุด' ? '' : r.step2Urgency || '',
    step3Urgency: r.step3Urgency === 'ด่วนที่สุด' ? '' : r.step3Urgency || '',
  });

  const [draft, setDraft] = useState<ProcurementRoundDTO>(() => normalizeUrgency(initialRound));
  const [activeStep, setActiveStep] = useState<number>(initialRound.currentStep || 1);
  const [saving, setSaving] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isStockInOpen, setIsStockInOpen] = useState(false);
  const [showBorrowerDetailsEditor, setShowBorrowerDetailsEditor] = useState(false);
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    docType: ProcurementPreviewType;
  }>({ open: false, docType: 'STEP1_PRINCIPLE_TOR' });

  const [expandedSpecIdx, setExpandedSpecIdx] = useState<number | null>(null);

  React.useEffect(() => {
    setDraft(normalizeUrgency(initialRound));
  }, [initialRound]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const hasSelectedBorrower = Boolean(draft.borrowerSnapshot?.fullName?.trim());
  const borrower: ProcurementBorrowerSnapshot = hasSelectedBorrower
    ? {
        fullName: draft.borrowerSnapshot?.fullName ?? '',
        positionInCenter: draft.borrowerSnapshot?.positionInCenter ?? '',
        centerName: draft.borrowerSnapshot?.centerName || DEFAULT_BORROWER_PROFILE.centerName,
        officialPosition: draft.borrowerSnapshot?.officialPosition ?? '',
        affiliation: draft.borrowerSnapshot?.affiliation || 'คณะพยาบาลศาสตร์',
        province: draft.borrowerSnapshot?.province || 'กรุงเทพมหานคร',
        phone: draft.borrowerSnapshot?.phone ?? '',
        email: draft.borrowerSnapshot?.email ?? '',
        addressNo: draft.borrowerSnapshot?.addressNo ?? '',
        subdistrict: draft.borrowerSnapshot?.subdistrict ?? '',
        district: draft.borrowerSnapshot?.district ?? '',
        addressProvince: draft.borrowerSnapshot?.addressProvince ?? '',
      }
    : {
        fullName: '',
        positionInCenter: '',
        centerName: DEFAULT_BORROWER_PROFILE.centerName,
        officialPosition: '',
        affiliation: 'คณะพยาบาลศาสตร์',
        province: 'กรุงเทพมหานคร',
        phone: '',
        email: '',
        addressNo: '',
        subdistrict: '',
        district: '',
        addressProvince: '',
      };

  const currentFiscalYear = getCurrentThaiFiscalYear();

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

  const missingQtyCount = useMemo(() => {
    return draft.items.filter((it) => {
      if (Array.isArray(it.subItems) && it.subItems.length > 0) {
        return it.subItems.some((s) => !s.requestedQty || Number(s.requestedQty) <= 0);
      }
      return !it.requestedQty || Number(it.requestedQty) <= 0;
    }).length;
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

  // Build unified selector value for borrower dropdown ("" = โปรดเลือกบุคลากร)
  const currentBorrowerSelectValue = useMemo(() => {
    if (!hasSelectedBorrower) return '';
    if (draft.borrowerProfileId && borrowers.some((b) => b.id === draft.borrowerProfileId)) {
      return `profile:${draft.borrowerProfileId}`;
    }
    const matchStaff = personnel.find(
      (p) => p.fullName === borrower.fullName || (p.email && p.email === borrower.email)
    );
    if (matchStaff) return `user:${matchStaff.userId}`;
    return 'custom';
  }, [hasSelectedBorrower, draft.borrowerProfileId, borrowers, personnel, borrower.fullName, borrower.email]);

  const handleSelectBorrowerUnified = (val: string) => {
    if (!val) {
      setDraft((prev) => ({
        ...prev,
        borrowerProfileId: null,
        borrowerSnapshot: null,
      }));
      setShowBorrowerDetailsEditor(false);
      return;
    }
    if (val.startsWith('profile:')) {
      const pid = val.slice('profile:'.length);
      const found = borrowers.find((b) => b.id === pid);
      if (!found) return;
      setDraft((prev) => ({
        ...prev,
        borrowerProfileId: found.id,
        borrowerSnapshot: {
          fullName: found.fullName,
          positionInCenter: found.positionInCenter ?? '',
          centerName: DEFAULT_BORROWER_PROFILE.centerName,
          officialPosition: found.officialPosition ?? '',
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
    } else if (val.startsWith('user:')) {
      const uid = val.slice('user:'.length);
      const staff = personnel.find((u) => u.userId === uid);
      if (!staff) return;
      // Check if we also have a saved profile with address info for this staff member
      const savedMatch = borrowers.find(
        (b) =>
          b.fullName === staff.fullName ||
          (b.email && staff.email && b.email.toLowerCase() === staff.email.toLowerCase())
      );
      setDraft((prev) => ({
        ...prev,
        borrowerProfileId: savedMatch?.id || null,
        borrowerSnapshot: {
          fullName: staff.fullName,
          positionInCenter:
            savedMatch?.positionInCenter ||
            staff.executiveRole ||
            staff.department ||
            'กรรมการบริหาร',
          centerName: DEFAULT_BORROWER_PROFILE.centerName,
          officialPosition:
            savedMatch?.officialPosition ||
            staff.department ||
            staff.executiveRole ||
            'อาจารย์สังกัดคณะพยาบาลศาสตร์',
          affiliation: savedMatch?.affiliation || 'คณะพยาบาลศาสตร์',
          province: savedMatch?.province || 'กรุงเทพมหานคร',
          phone: staff.phone || savedMatch?.phone || '',
          email: staff.email || savedMatch?.email || '',
          addressNo: savedMatch?.addressNo || '',
          subdistrict: savedMatch?.subdistrict || '',
          district: savedMatch?.district || '',
          addressProvince: savedMatch?.addressProvince || 'กทม',
        },
      }));
    }
  };

  const handleSaveCurrentBorrowerToBook = async () => {
    try {
      const existingMatch = borrowers.find((b) => b.fullName === borrower.fullName);
      const method = existingMatch ? 'PATCH' : 'POST';
      const res = await fetch('/api/admin/procurement/profiles', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(existingMatch ? { id: existingMatch.id } : {}),
          roleType: 'BORROWER',
          fullName: borrower.fullName,
          positionInCenter: borrower.positionInCenter,
          officialPosition: borrower.officialPosition,
          affiliation: borrower.affiliation,
          province: borrower.province,
          phone: borrower.phone,
          email: borrower.email,
          addressNo: borrower.addressNo,
          subdistrict: borrower.subdistrict,
          district: borrower.district,
          addressProvince: borrower.addressProvince,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setDraft((p) => ({ ...p, borrowerProfileId: saved.id || p.borrowerProfileId }));
        await onRefreshAll();
        showToast('success', `บันทึกข้อมูลของ "${borrower.fullName}" เก็บไว้ใช้รอบหน้าแล้ว`);
      }
    } catch {
      showToast('error', 'ไม่สามารถบันทึกข้อมูลผู้ยืมเงินได้');
    }
  };

  const persistRound = async (
    overridePatch?: Partial<ProcurementRoundDTO> & { syncPurchaseHistory?: boolean },
    successMessage?: string
  ): Promise<ProcurementRoundDTO | null> => {
    setSaving(true);
    try {
      const payload = {
        ...draft,
        ...overridePatch,
        step1Urgency: '',
        step2Urgency: '',
        step3Urgency: '',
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
      const clean = normalizeUrgency(data);
      setDraft(clean);
      onRoundUpdated(clean);
      if (overridePatch?.syncPurchaseHistory) {
        await onRefreshAll();
      }
      if (successMessage) showToast('success', successMessage);
      return clean;
    } catch {
      showToast('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const addPickedResultsToRound = (pickedList: TorPickedResult[]) => {
    setDraft((prev) => {
      const nextItems = [...prev.items];
      for (const picked of pickedList) {
        const idx = nextItems.length + 1;
        const estRefPrice = picked.material.lastUnitPrice || 0;
        const reqQty = picked.requestedQty || 0; // 0 = ให้กรอกจำนวนใหม่เองในตาราง

        const subItems =
          Array.isArray(picked.resolvedSubItems) && picked.resolvedSubItems.length > 1
            ? picked.resolvedSubItems.map((s, sIdx) => ({
                ...s,
                subNo: `${idx}.${sIdx + 1}`,
                isPurchased: true,
                actualQty: s.requestedQty || 0,
                actualUnit: s.requestedUnit,
                unitPrice: s.unitPrice || estRefPrice,
                lineTotal: 0,
                receiptName: undefined,
                vendorName: undefined, // ไม่ใส่ชื่อร้านเดิมมาล่วงหน้า
                stockedIn: false,
              }))
            : null;

        nextItems.push({
          torMaterialId: picked.material.id,
          linkedItemId: picked.resolvedLinkedItemId,
          sortOrder: idx,
          name: picked.resolvedName,
          specification: picked.resolvedSpecification,
          requestedQty: reqQty,
          requestedUnit: picked.resolvedUnit,
          subItems,
          isPurchased: true,
          receiptName: null, // ไม่ผูกยี่ห้อบนใบเสร็จเดิมล่วงหน้า
          actualQty: reqQty,
          actualUnit: picked.resolvedUnit,
          unitPrice: estRefPrice,
          lineTotal: 0,
          vendorName: null, // ไม่ใส่ชื่อร้านจำหน่ายล่วงหน้า เก็บเป็นข้อมูลอ้างอิงในคลัง TOR เท่านั้น
          stockedIn: false,
        });
      }
      return { ...prev, items: nextItems };
    });
  };

  const updateItem = (idx: number, patch: Partial<ProcurementRoundItemDTO>) => {
    setDraft((prev) => {
      const next = [...prev.items];
      let merged: ProcurementRoundItemDTO = { ...next[idx], ...patch };

      // หากลบข้อย่อยจนเหลือเพียง 1 ข้อย่อย ให้ยุบปรับเป็นข้อใหญ่เดี่ยวทันที
      if (Array.isArray(merged.subItems) && merged.subItems.length === 1) {
        const single = merged.subItems[0];
        merged = {
          ...merged,
          name: mergeParentAndSingleSubName(merged.name, single.label),
          specification:
            single.specDetail?.trim() && !merged.specification.includes(single.specDetail.trim())
              ? `${single.specDetail.trim()}\n${merged.specification}`.trim()
              : merged.specification,
          requestedQty: Number(single.requestedQty) || 0,
          requestedUnit: single.requestedUnit || merged.requestedUnit,
          actualQty: Number(single.actualQty ?? single.requestedQty) || 0,
          actualUnit: single.actualUnit || single.requestedUnit || merged.requestedUnit,
          linkedItemId: single.linkedItemId || merged.linkedItemId || null,
          subItems: null,
        };
      }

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
    if (!hasSelectedBorrower) {
      showToast('error', 'กรุณาเลือก "ผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน / ผู้ตรวจรับ" ก่อนดาวน์โหลดเอกสาร Word ครับ');
      return;
    }
    if (docType === 'STEP1_PRINCIPLE_TOR' && missingQtyCount > 0) {
      showToast('error', `ยังมี ${missingQtyCount} รายการที่ยังไม่ได้กรอกจำนวนที่จะซื้อ กรุณากรอกจำนวนให้ครบก่อนดาวน์โหลดครับ`);
      return;
    }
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
    if (!hasSelectedBorrower) {
      showToast('error', 'กรุณาเลือก "ผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน / ผู้ตรวจรับ" ก่อนไปขั้นที่ 2 ครับ');
      return;
    }
    if (missingQtyCount > 0) {
      showToast('error', `กรุณากรอกจำนวนวัสดุให้ครบทุกข้อก่อนไปขั้นที่ 2 (ยังขาด ${missingQtyCount} รายการ)`);
      return;
    }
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
    const fallbackDate = vendorInvoices[0]?.invoiceDate || draft.purchaseDate || '';
    const added: ProcurementVendorInvoice[] = [...vendorInvoices];
    for (const it of draft.items) {
      if (!it.isPurchased) continue;
      if (Array.isArray(it.subItems) && it.subItems.length > 0) {
        for (const sub of it.subItems) {
          if (sub.isPurchased === false) continue;
          const vn = (sub.vendorName || it.vendorName || '').trim();
          if (vn && !existingNames.has(vn)) {
            existingNames.add(vn);
            added.push({ vendorName: vn, invoiceNo: '', invoiceDate: fallbackDate || null });
          }
        }
      } else if (it.vendorName?.trim() && !existingNames.has(it.vendorName.trim())) {
        existingNames.add(it.vendorName.trim());
        added.push({ vendorName: it.vendorName.trim(), invoiceNo: '', invoiceDate: fallbackDate || null });
      }
    }
    setDraft((prev) => ({ ...prev, vendorInvoices: added }));
  };

  const updateVendorInvoice = (index: number, patch: Partial<ProcurementVendorInvoice>) => {
    const next = [...vendorInvoices];
    next[index] = { ...next[index], ...patch };
    const firstDate = next.find((v) => v.invoiceDate)?.invoiceDate || draft.purchaseDate || null;
    setDraft((p) => ({ ...p, vendorInvoices: next, purchaseDate: firstDate }));
  };

  const copyFirstInvoiceDateToAll = () => {
    const firstDate = vendorInvoices.find((v) => v.invoiceDate)?.invoiceDate;
    if (!firstDate) {
      showToast('error', 'กรุณาเลือกวันที่ใบกำกับภาษีของร้านแรกก่อนครับ');
      return;
    }
    const next = vendorInvoices.map((v) => ({ ...v, invoiceDate: firstDate }));
    setDraft((p) => ({ ...p, vendorInvoices: next, purchaseDate: firstDate }));
    showToast('success', 'คัดลอกวันที่ซื้อเดียวกันให้ทุกร้านเรียบร้อยแล้ว');
  };

  const uniqueInvoiceDateCount = useMemo(() => {
    const set = new Set(
      vendorInvoices
        .map((v) => (v.invoiceDate || draft.purchaseDate || '').slice(0, 10))
        .filter(Boolean)
    );
    return set.size;
  }, [vendorInvoices, draft.purchaseDate]);

  // Deduplicate personnel who already match a saved borrower profile name so the dropdown looks clean
  const savedNamesSet = useMemo(
    () => new Set(borrowers.map((b) => b.fullName.trim())),
    [borrowers]
  );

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
            {draft.roundCode} • ปีงบ {draft.fiscalYear}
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
                : 'เลือกวัสดุ TOR & กรอกจำนวน ➔ ออกไฟล์ 1',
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
                  : 'กรอกร้านค้า/ใบเสร็จ/ราคาจริง ➔ ออกไฟล์ 4 & สต็อก',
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
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  ขั้นที่ 1: ข้อมูลบันทึกขออนุมัติหลักการจัดซื้อ (ว 804) & รายการ TOR
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เอกสารเว้นช่องเลขวันที่ไว้ให้อัตโนมัติ (แสดงเฉพาะเดือนและ พ.ศ.) และไม่มีคำว่าด่วนที่สุด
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
                  หมวดวัสดุที่ขอซื้อ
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
                  placeholder="อว 6501.38/"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เดือน / พ.ศ. ของบันทึก (เว้นเลขวันไว้)
                </label>
                <MonthYearPicker
                  valueIso={draft.step1DocDate}
                  onChangeIso={(iso) => setDraft((p) => ({ ...p, step1DocDate: iso }))}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    ผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน / ผู้ตรวจรับ <span className="text-rose-500">*</span>
                  </label>
                  {hasSelectedBorrower && (
                    <button
                      type="button"
                      onClick={() => setShowBorrowerDetailsEditor((v) => !v)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                    >
                      <UserCog className="w-3 h-3" />
                      <span>{showBorrowerDetailsEditor ? 'ซ่อนรายละเอียด' : 'แก้ตำแหน่ง/ที่อยู่'}</span>
                    </button>
                  )}
                </div>
                <select
                  value={currentBorrowerSelectValue}
                  onChange={(e) => handleSelectBorrowerUnified(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none focus:ring-2 focus:ring-teal-500 ${
                    !hasSelectedBorrower
                      ? 'border-amber-400 bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                  }`}
                >
                  <option value="">-- โปรดเลือกบุคลากร --</option>
                  {borrowers.length > 0 && (
                    <optgroup label="รายชื่อที่บันทึกข้อมูล กง.006 ไว้แล้ว">
                      {borrowers.map((b) => (
                        <option key={`profile:${b.id}`} value={`profile:${b.id}`}>
                          {b.fullName}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label={`ฐานข้อมูลบุคลากรในระบบ (${personnel.length} ท่าน)`}>
                    {personnel
                      .filter((p) => !savedNamesSet.has(p.fullName.trim()))
                      .map((p) => (
                        <option key={`user:${p.userId}`} value={`user:${p.userId}`}>
                          {p.fullName} {p.department ? `(${p.department})` : ''}
                        </option>
                      ))}
                  </optgroup>
                  {currentBorrowerSelectValue === 'custom' && (
                    <option value="custom">{borrower.fullName}</option>
                  )}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    ปีงบประมาณ (ตัด 30 ก.ย.) / แหล่งเงิน
                  </label>
                  {draft.fiscalYear !== currentFiscalYear && (
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, fiscalYear: currentFiscalYear }))}
                      className="text-[10px] font-bold text-teal-600 hover:underline cursor-pointer"
                    >
                      ใช้ปีงบปัจจุบัน ({currentFiscalYear})
                    </button>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draft.fiscalYear}
                    onChange={(e) => setDraft((p) => ({ ...p, fiscalYear: e.target.value }))}
                    className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-center text-slate-900 dark:text-white"
                    title={`ปีงบประมาณปัจจุบัน (ตัดรอบ 30 ก.ย.): ${currentFiscalYear}`}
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

            {/* Inline Borrower Details Editor (when user selects someone from Personnel DB and wants to adjust position/address) */}
            {showBorrowerDetailsEditor && (
              <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800/70 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black text-teal-900 dark:text-teal-200">
                    รายละเอียดของ {borrower.fullName} (สำหรับบันทึกข้อความ, แบบ กง.006 และใบสำคัญรับเงิน)
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveCurrentBorrowerToBook}
                    className="px-3 py-1 rounded-lg text-[11px] font-bold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer"
                  >
                    บันทึกจำข้อมูลนี้ไว้ใช้รอบหน้า
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                  <input
                    type="text"
                    value={borrower.fullName}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, fullName: e.target.value } }))
                    }
                    placeholder="ชื่อ-นามสกุล"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={borrower.positionInCenter}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        borrowerSnapshot: { ...borrower, positionInCenter: e.target.value },
                      }))
                    }
                    placeholder="ตำแหน่งในศูนย์ฯ (เช่น รองประธานคณะกรรมการบริหาร)"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={borrower.officialPosition}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        borrowerSnapshot: { ...borrower, officialPosition: e.target.value },
                      }))
                    }
                    placeholder="ตำแหน่งราชการ (แบบ กง.006)"
                    className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={borrower.phone}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, phone: e.target.value } }))
                    }
                    placeholder="เบอร์โทรศัพท์ (กง.006)"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={borrower.email}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, email: e.target.value } }))
                    }
                    placeholder="E-mail (กง.006)"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={borrower.addressNo}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, addressNo: e.target.value } }))
                    }
                    placeholder="บ้านเลขที่ (ใบสำคัญรับเงิน)"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={borrower.subdistrict}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, subdistrict: e.target.value } }))
                      }
                      placeholder="แขวง/ตำบล"
                      className="w-1/3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      value={borrower.district}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, borrowerSnapshot: { ...borrower, district: e.target.value } }))
                      }
                      placeholder="เขต/อำเภอ"
                      className="w-1/3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      value={borrower.addressProvince}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          borrowerSnapshot: { ...borrower, addressProvince: e.target.value },
                        }))
                      }
                      placeholder="จังหวัด"
                      className="w-1/3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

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
                  ยอดประมาณการตามจำนวนที่กรอก ({draft.items.length} รายการ):{' '}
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
              {missingQtyCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  รอระบุจำนวนที่จะซื้ออีก {missingQtyCount} รายการ
                </span>
              ) : isOverBudgetEstimate ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4" />
                  ยอดประมาณการเกินวงเงินที่ตั้งไว้! กรุณาปรับจำนวนหรือวงเงิน
                </span>
              ) : null}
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
                  กรอกจำนวนที่ต้องการซื้อในรอบนี้ด้วยตนเอง (หากลบข้อย่อยจนเหลือ 1 ข้อ ระบบจะปรับเป็นข้อใหญ่เดี่ยวให้อัตโนมัติ)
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
                      addPickedResultsToRound([
                        {
                          material: created,
                          resolvedName: created.name,
                          resolvedSpecification: created.specification,
                          resolvedUnit: created.defaultUnit || 'ชิ้น',
                          resolvedLinkedItemId: created.linkedItemId || null,
                          requestedQty: 0,
                          resolvedSubItems:
                            Array.isArray(created.subItems) && created.subItems.length > 1
                              ? created.subItems
                              : null,
                        },
                      ]);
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
                      <th className="py-2.5 px-2 w-28 text-center">จำนวนที่ซื้อ *</th>
                      <th className="py-2.5 px-2 w-24 text-center">หน่วยนับ</th>
                      <th className="py-2.5 px-2 w-28 text-right">ราคาประเมิน</th>
                      <th className="py-2.5 px-2 w-24 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {draft.items.map((item, idx) => {
                      const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
                      const isExpanded = expandedSpecIdx === idx;
                      const isQtyMissing = !hasSubs && (!item.requestedQty || item.requestedQty <= 0);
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
                              <div className="space-y-1.5 pl-2 border-l-2 border-indigo-300 dark:border-indigo-700">
                                {item.subItems!.map((sub, sIdx) => {
                                  const subQtyMissing = !sub.requestedQty || sub.requestedQty <= 0;
                                  return (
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
                                        min="0"
                                        value={sub.requestedQty > 0 ? sub.requestedQty : ''}
                                        placeholder="กรอกจำนวน"
                                        onChange={(e) => {
                                          const subs = [...item.subItems!];
                                          const q = Number(e.target.value) || 0;
                                          subs[sIdx] = { ...subs[sIdx], requestedQty: q, actualQty: q };
                                          updateItem(idx, { subItems: subs });
                                        }}
                                        className={`w-24 px-2 py-0.5 rounded border text-center font-bold ${
                                          subQtyMissing
                                            ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-950/30'
                                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                                        }`}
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
                                          if (subs.length === 1) {
                                            showToast('success', 'เหลือ 1 ข้อย่อย ระบบยุบปรับเป็นข้อใหญ่เดี่ยวให้อัตโนมัติแล้ว');
                                          }
                                        }}
                                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                        title="ลบข้อย่อยนี้ (หากเหลือ 1 ข้อย่อยจะยุบเป็นข้อใหญ่ทันที)"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  );
                                })}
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

                            <div className="flex items-center gap-3 pt-0.5">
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
                                  const curr = Array.isArray(item.subItems) && item.subItems.length > 1 ? item.subItems : [];
                                  const nextSubs =
                                    curr.length === 0
                                      ? [
                                          {
                                            subNo: `${idx + 1}.1`,
                                            label: 'ข้อย่อย 1',
                                            requestedQty: item.requestedQty || 0,
                                            requestedUnit: item.requestedUnit,
                                            isPurchased: true,
                                            actualQty: item.requestedQty || 0,
                                            actualUnit: item.requestedUnit,
                                            unitPrice: item.unitPrice || 0,
                                            lineTotal: 0,
                                          },
                                          {
                                            subNo: `${idx + 1}.2`,
                                            label: 'ข้อย่อย 2',
                                            requestedQty: 0,
                                            requestedUnit: item.requestedUnit,
                                            isPurchased: true,
                                            actualQty: 0,
                                            actualUnit: item.requestedUnit,
                                            unitPrice: item.unitPrice || 0,
                                            lineTotal: 0,
                                          },
                                        ]
                                      : [
                                          ...curr,
                                          {
                                            subNo: `${idx + 1}.${curr.length + 1}`,
                                            label: `ข้อย่อย ${curr.length + 1}`,
                                            requestedQty: 0,
                                            requestedUnit: item.requestedUnit,
                                            isPurchased: true,
                                            actualQty: 0,
                                            actualUnit: item.requestedUnit,
                                            unitPrice: item.unitPrice || 0,
                                            lineTotal: 0,
                                          },
                                        ];
                                  setDraft((prev) => {
                                    const arr = [...prev.items];
                                    arr[idx] = { ...arr[idx], subItems: nextSubs };
                                    return { ...prev, items: arr };
                                  });
                                }}
                                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                              >
                                + แบ่งข้อย่อย (.1 / .2)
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
                                min="0"
                                value={item.requestedQty > 0 ? item.requestedQty : ''}
                                placeholder="กรอกจำนวน"
                                onChange={(e) => {
                                  const q = Number(e.target.value) || 0;
                                  updateItem(idx, {
                                    requestedQty: q,
                                    actualQty: q,
                                  });
                                }}
                                className={`w-24 px-2 py-1.5 rounded-lg border text-center font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500 ${
                                  isQtyMissing
                                    ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-950/30 placeholder:text-amber-600/80'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                                }`}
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
                                    actualUnit: e.target.value,
                                  })
                                }
                                className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-center text-slate-900 dark:text-white"
                              />
                            )}
                          </td>

                          <td className="py-3 px-2 text-right font-mono text-slate-600 dark:text-slate-300">
                            {item.unitPrice > 0 && item.requestedQty > 0
                              ? `฿${formatMoney(item.unitPrice * item.requestedQty)}`
                              : '-'}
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
              เมื่อเสนอคณบดีอนุมัติหลักการเรียบร้อยแล้ว ให้นำเลขที่และวันที่บันทึกอนุมัติมากรอกด้านล่าง ระบบจะดึงไปอ้างอิงในขั้นที่ 2 และขั้นที่ 3 ให้อัตโนมัติ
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
                  วันที่บันทึกที่ได้รับอนุมัติ (ลว.)
                </label>
                <ThaiDatePicker
                  value={draft.approvalDocDate}
                  onChange={(val) => setDraft((p) => ({ ...p, approvalDocDate: val }))}
                  placeholder="กดเลือกวันที่อนุมัติ..."
                  className="border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white py-2.5"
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
                  อ้างอิงบันทึกอนุมัติหลักการเลขที่ <strong className="text-teal-700 dark:text-teal-300">{draft.approvalDocNo || '-'}</strong> | ปีงบประมาณ พ.ศ. {draft.fiscalYear}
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
                  placeholder="เช่น อว 6501.38/"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เดือน / พ.ศ. ของบันทึกยืมเงิน (เว้นเลขวัน)
                </label>
                <MonthYearPicker
                  valueIso={draft.step2DocDate}
                  onChangeIso={(iso) => setDraft((p) => ({ ...p, step2DocDate: iso }))}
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
                  วันครบกำหนดสัญญา (บันทึกติดตามในระบบ)
                </label>
                <ThaiDatePicker
                  value={draft.loanDueDate}
                  onChange={(val) => setDraft((p) => ({ ...p, loanDueDate: val }))}
                  placeholder="กดเลือกวันครบกำหนด (เว้นได้)"
                />
              </div>
            </div>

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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    <span>ไฟล์ 2: บันทึกข้อความขออนุมัติยืมเงิน</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    อ้างถึงบันทึกอนุมัติหลักการ เว้นเลขวันไว้เฉพาะเดือน/พ.ศ. และจัดช่องลงนามไม่ตกบรรทัด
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
                <ThaiDatePicker
                  value={draft.loanContractDate}
                  onChange={(val) => setDraft((p) => ({ ...p, loanContractDate: val }))}
                  placeholder="กดเลือกวันที่สัญญา..."
                  className="border-indigo-300 dark:border-indigo-700 text-slate-900 dark:text-white py-2.5"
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

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                ข้อมูลเอกสารขั้นที่ 3 (แยกส่วนคณะฯ และส่วนร้านค้า)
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

            {/* ZONE 1: เอกสารของคณะพยาบาลศาสตร์ */}
            <div className="p-4 rounded-2xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/70 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-teal-900 dark:text-teal-200">
                <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>ส่วนที่ 1: ข้อมูลเอกสารของคณะพยาบาลศาสตร์ (บันทึกข้อความ / ส่งมอบ / คืนเงินคลัง)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    เลขที่บันทึกรายงานผล (คณะฯ)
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
                    เดือน / พ.ศ. รายงานผล (เว้นเลขวัน)
                  </label>
                  <MonthYearPicker
                    valueIso={draft.step3DocDate}
                    onChangeIso={(iso) => setDraft((p) => ({ ...p, step3DocDate: iso }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    วันที่ส่งมอบ/ตรวจรับพัสดุ (คณะฯ)
                  </label>
                  <ThaiDatePicker
                    value={draft.deliveryDate}
                    onChange={(val) => setDraft((p) => ({ ...p, deliveryDate: val }))}
                    placeholder="กดเลือกวันที่ส่งมอบ..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">
                    ใบเสร็จคืนเงินสดเข้าคลัง (เล่มที่ / เลขที่)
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
            </div>

            {/* ZONE 2: เอกสารของร้านค้า / ใบกำกับภาษี */}
            <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-800/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>ส่วนที่ 2: ข้อมูลร้านค้า, เลขที่ใบกำกับภาษี และวันที่ซื้อของแต่ละร้าน</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    รองรับทั้งซื้อวันเดียวกันทุกร้าน (รวบลงวันที่ครั้งเดียว) หรือซื้อคนละวัน/ซื้อร้านเดิมหลายใบ (ระบบระบุวันที่แยกต่อท้ายแต่ละใบ และยุบชื่อร้านซ้ำในข้อ 1. ให้อัตโนมัติ)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={syncVendorsFromItems}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    ดึงร้านค้าจากตารางด้านล่าง
                  </button>
                  {vendorInvoices.length >= 2 && (
                    <button
                      type="button"
                      onClick={copyFirstInvoiceDateToAll}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 cursor-pointer"
                      title="คัดลอกวันที่ซื้อของใบแรกไปใส่ให้ทุกร้าน (กรณีซื้อวันเดียวกัน)"
                    >
                      <Copy className="w-3 h-3" />
                      <span>ใช้วันที่ใบแรกกับทุกร้าน</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        vendorInvoices: [
                          ...vendorInvoices,
                          {
                            vendorName: '',
                            invoiceNo: '',
                            invoiceDate: vendorInvoices[0]?.invoiceDate || draft.purchaseDate || null,
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มใบกำกับภาษี/ร้านค้า</span>
                  </button>
                </div>
              </div>

              <datalist id="procurement-vendors-datalist">
                {vendors.map((v) => (
                  <option key={v.id} value={v.name} />
                ))}
              </datalist>

              {vendorInvoices.length === 0 ? (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-900/40 rounded-xl p-3 border border-dashed border-indigo-200 dark:border-indigo-800">
                  เมื่อเลือกร้านค้าที่ซื้อจริงในตารางด้านล่างแล้ว กด &ldquo;ดึงร้านค้าจากตารางด้านล่าง&rdquo; หรือกด &ldquo;+ เพิ่มใบกำกับภาษี/ร้านค้า&rdquo; เพื่อกรอกเลขที่และวันที่ในใบกำกับภาษีของแต่ละร้านได้เลยครับ
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <span className="sm:col-span-1">ใบที่</span>
                    <span className="sm:col-span-4">ชื่อร้านค้า / ผู้ประกอบการ</span>
                    <span className="sm:col-span-3">เลขที่ใบกำกับภาษี / ใบเสร็จ</span>
                    <span className="sm:col-span-3">วันที่ซื้อ (ในใบกำกับภาษี)</span>
                    <span className="sm:col-span-1 text-right">ลบ</span>
                  </div>
                  {vendorInvoices.map((vi, vIdx) => (
                    <div key={vIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white/80 dark:bg-slate-900/60 p-2 sm:p-1.5 rounded-xl border border-indigo-100 dark:border-slate-800">
                      <span className="sm:col-span-1 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 px-1">
                        #{vIdx + 1}
                      </span>
                      <input
                        list="procurement-vendors-datalist"
                        value={vi.vendorName}
                        onChange={(e) => updateVendorInvoice(vIdx, { vendorName: e.target.value })}
                        placeholder="ชื่อบริษัท/ผู้ประกอบการ"
                        className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={vi.invoiceNo}
                        onChange={(e) => updateVendorInvoice(vIdx, { invoiceNo: e.target.value })}
                        placeholder="เลขที่ใบกำกับภาษี เช่น 6908-V0540"
                        className="sm:col-span-3 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <div className="sm:col-span-3">
                        <ThaiDatePicker
                          value={vi.invoiceDate || draft.purchaseDate || ''}
                          onChange={(val) => updateVendorInvoice(vIdx, { invoiceDate: val || null })}
                          placeholder="เลือกวันที่ซื้อ..."
                          compact
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            vendorInvoices: vendorInvoices.filter((_, i) => i !== vIdx),
                          }))
                        }
                        className="sm:col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg justify-self-end cursor-pointer"
                        title="ลบรายการใบกำกับภาษีนี้"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {vendorInvoices.length > 0 && (
                    <div className="text-[11px] font-bold px-2 pt-1 text-indigo-700 dark:text-indigo-300">
                      {uniqueInvoiceDateCount > 1
                        ? `• ตรวจพบวันที่ซื้อต่างกัน ${uniqueInvoiceDateCount} วัน ➔ เอกสารรายงานผลจะระบุ "เลขที่ ... (บริษัท ...) ลงวันที่ ..." แยกต่อท้ายแต่ละใบให้อัตโนมัติ`
                        : '• วันที่ซื้อตรงกันทุกร้าน ➔ เอกสารรายงานผลจะรวบ "ลงวันที่ ..." ไว้ตอนท้ายครั้งเดียวตามแบบฟอร์มต้นฉบับ'}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Actual Purchased Items Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  บันทึกรายการ ราคา และร้านค้าที่ซื้อจริงในรอบนี้
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เลือกร้านค้าที่ซื้อจริงได้อิสระ เมื่อกดบันทึก ระบบจะเก็บราคาล่าสุดและร้านค้าไว้เป็นข้อมูลอ้างอิงในคลัง TOR อัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const saved = await persistRound(
                    { syncPurchaseHistory: true, status: 'STEP3_SETTLED', currentStep: 3 },
                    'บันทึกผลซื้อจริงและอัปเดตข้อมูลอ้างอิงเข้าคลัง TOR แล้ว!'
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
                    <th className="py-2.5 px-2 w-52">ร้านค้าที่ซื้อจริง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {draft.items.map((item, idx) => {
                    const hasSubs = Array.isArray(item.subItems) && item.subItems.length > 1;
                    const calc = computeRoundItemTotals(item);
                    const refTor = torMaterials.find((t) => t.id === item.torMaterialId);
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
                                  <div className="col-span-4 space-y-0.5">
                                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 truncate">
                                      {sub.label}
                                    </div>
                                    <input
                                      type="text"
                                      value={sub.receiptName || ''}
                                      onChange={(e) => {
                                        const subs = [...item.subItems!];
                                        subs[sIdx] = { ...subs[sIdx], receiptName: e.target.value };
                                        updateItem(idx, { subItems: subs });
                                      }}
                                      placeholder="ชื่อบนใบเสร็จ (ใส่วงเล็บให้อัตโนมัติ)"
                                      className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]"
                                    />
                                  </div>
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
                              placeholder={
                                refTor?.lastReceiptName
                                  ? `ชื่อบนใบเสร็จ เช่น ${refTor.lastReceiptName} (ใส่วงเล็บให้ในเอกสาร)`
                                  : 'ชื่อสินค้า/ยี่ห้อบนใบเสร็จ (เอกสารใส่วงเล็บ (...) ให้อัตโนมัติ)'
                              }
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

                        <td className="py-3 px-2 space-y-1">
                          <input
                            list="procurement-vendors-datalist"
                            disabled={!item.isPurchased}
                            value={item.vendorName || ''}
                            onChange={(e) => updateItem(idx, { vendorName: e.target.value })}
                            placeholder="เลือก/พิมพ์ร้านค้าที่ซื้อจริง"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                          />
                          {refTor?.lastVendor?.name && !item.vendorName && (
                            <button
                              type="button"
                              onClick={() => updateItem(idx, { vendorName: refTor.lastVendor!.name })}
                              className="text-[10px] text-slate-400 hover:text-teal-600 text-left block truncate max-w-[200px] cursor-pointer"
                              title={`คลิกเพื่อใช้ร้านที่เคยซื้อล่าสุด: ${refTor.lastVendor.name}`}
                            >
                              อ้างอิงเดิม: {refTor.lastVendor.name}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  persistRound(
                    { syncPurchaseHistory: true, status: 'STEP3_SETTLED', currentStep: 3 },
                    'บันทึกผลซื้อจริงและเก็บข้อมูลอ้างอิงเข้าฐานข้อมูล TOR เรียบร้อยแล้ว!'
                  )
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>บันทึกผลซื้อจริง & เก็บข้อมูลอ้างอิงเข้าคลัง TOR</span>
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
        onConfirmSelect={(pickedList) => {
          addPickedResultsToRound(pickedList);
          showToast('success', `เพิ่ม ${pickedList.length} รายการลงใบขอซื้อแล้ว`);
        }}
        onRequestAddNewTor={() => {
          setIsPickerOpen(false);
          onOpenNewTorModal((created) => {
            addPickedResultsToRound([
              {
                material: created,
                resolvedName: created.name,
                resolvedSpecification: created.specification,
                resolvedUnit: created.defaultUnit || 'ชิ้น',
                resolvedLinkedItemId: created.linkedItemId || null,
                requestedQty: 0,
                resolvedSubItems:
                  Array.isArray(created.subItems) && created.subItems.length > 1
                    ? created.subItems
                    : null,
              },
            ]);
            showToast('success', `เพิ่ม "${created.name}" เข้าฐานข้อมูล TOR และใบขอซื้อแล้ว`);
          });
        }}
      />

      <ProcurementPreviewModal
        isOpen={previewState.open}
        onClose={() => setPreviewState((p) => ({ ...p, open: false }))}
        round={draft}
        initialDocType={previewState.docType}
        canDownloadWord={hasSelectedBorrower}
        downloadBlockedMessage="กรุณาเลือกผู้รับผิดชอบจัดซื้อ / ผู้ยืมเงิน / ผู้ตรวจรับ ก่อนดาวน์โหลดเอกสาร Word ครับ"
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
            setDraft(normalizeUrgency(refreshed));
            onRoundUpdated(normalizeUrgency(refreshed));
          }
          await onRefreshAll();
        }}
      />
    </div>
  );
}
