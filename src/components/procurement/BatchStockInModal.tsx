'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  PackagePlus,
  CheckCircle2,
  Loader2,
  Wand2,
  PlusCircle,
  Link2,
} from 'lucide-react';
import {
  formatMoney,
  ProcurementRoundDTO,
  ProcurementRoundItemDTO,
} from '@/lib/procurement-types';
import { InventoryItemOption } from './TorMaterialModal';

interface CategoryOption {
  id: string;
  code?: string | null;
  name: string;
}

interface StockInRowState {
  key: string;
  roundItemId: string;
  subIndex: number | null;
  docTitle: string;
  receiptHint: string;
  alreadyStocked: boolean;
  selected: boolean;
  mode: 'MAP_EXISTING' | 'CREATE_NEW';
  targetItemId: string;
  newItemName: string;
  newCategoryId: string;
  lotNumber: string;
  brand: string;
  quantity: number;
  packageUnit: string;
  packSize: number;
  usageUnit: string;
  unitCost: number;
  expiryDate: string;
  supplier: string;
  rememberMapping: boolean;
}

interface BatchStockInModalProps {
  isOpen: boolean;
  onClose: () => void;
  round: ProcurementRoundDTO;
  inventoryItems: InventoryItemOption[];
  categories: CategoryOption[];
  onCompleted: () => void;
}

export default function BatchStockInModal({
  isOpen,
  onClose,
  round,
  inventoryItems,
  categories,
  onCompleted,
}: BatchStockInModalProps) {
  const [rows, setRows] = useState<StockInRowState[]>([]);
  const [receivedDate, setReceivedDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccessMsg('');
    const defaultDate = round.deliveryDate
      ? String(round.deliveryDate).slice(0, 10)
      : round.purchaseDate
      ? String(round.purchaseDate).slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    setReceivedDate(defaultDate);

    const cleanCode = round.roundCode.replace(/[^A-Za-z0-9]/g, '');
    const defaultCatId = categories[0]?.id || '';
    const built: StockInRowState[] = [];

    round.items.forEach((it: ProcurementRoundItemDTO) => {
      if (!it.isPurchased || !it.id) return;
      const hasSubs = Array.isArray(it.subItems) && it.subItems.length > 0;
      if (hasSubs) {
        it.subItems!.forEach((sub, sIdx) => {
          if (sub.isPurchased === false) return;
          const mappedInv = inventoryItems.find((inv) => inv.id === sub.linkedItemId);
          built.push({
            key: `${it.id}-sub-${sIdx}`,
            roundItemId: it.id!,
            subIndex: sIdx,
            docTitle: `${it.sortOrder}.${sIdx + 1} ${it.name} — ${sub.label}`,
            receiptHint: sub.receiptName || '',
            alreadyStocked: Boolean(sub.stockedIn),
            selected: !sub.stockedIn && Boolean(sub.linkedItemId),
            mode: 'MAP_EXISTING',
            targetItemId: sub.linkedItemId || '',
            newItemName: sub.receiptName || `${it.name} ${sub.label}`,
            newCategoryId: defaultCatId,
            lotNumber: `${cleanCode}-${String(it.sortOrder).padStart(2, '0')}-${sIdx + 1}`,
            brand: '',
            quantity: Number(sub.actualQty ?? sub.requestedQty) || 1,
            packageUnit: sub.actualUnit || sub.requestedUnit || it.requestedUnit,
            packSize: mappedInv?.conversionRatio ? Math.round(mappedInv.conversionRatio) : 1,
            usageUnit: mappedInv?.usageUnit || sub.requestedUnit || 'ชิ้น',
            unitCost: Number(sub.unitPrice) || 0,
            expiryDate: '',
            supplier: sub.vendorName || it.vendorName || '',
            rememberMapping: true,
          });
        });
      } else {
        const mappedInv = inventoryItems.find((inv) => inv.id === it.linkedItemId);
        built.push({
          key: it.id,
          roundItemId: it.id,
          subIndex: null,
          docTitle: `${it.sortOrder}. ${it.name}`,
          receiptHint: it.receiptName || '',
          alreadyStocked: Boolean(it.stockedIn),
          selected: !it.stockedIn && Boolean(it.linkedItemId),
          mode: 'MAP_EXISTING',
          targetItemId: it.linkedItemId || '',
          newItemName: it.name,
          newCategoryId: defaultCatId,
          lotNumber: `${cleanCode}-${String(it.sortOrder).padStart(2, '0')}`,
          brand: '',
          quantity: Number(it.actualQty ?? it.requestedQty) || 1,
          packageUnit: it.actualUnit || it.requestedUnit,
          packSize: mappedInv?.conversionRatio ? Math.round(mappedInv.conversionRatio) : 1,
          usageUnit: mappedInv?.usageUnit || it.requestedUnit || 'ชิ้น',
          unitCost: Number(it.unitPrice) || 0,
          expiryDate: '',
          supplier: it.vendorName || '',
          rememberMapping: true,
        });
      }
    });

    setRows(built);
  }, [isOpen, round, inventoryItems, categories]);

  if (!isOpen) return null;

  const updateRow = (idx: number, patch: Partial<StockInRowState>) => {
    setRows((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...patch };
      return next;
    });
  };

  const selectedReady = rows.filter(
    (r) =>
      r.selected &&
      !r.alreadyStocked &&
      ((r.mode === 'MAP_EXISTING' && r.targetItemId) ||
        (r.mode === 'CREATE_NEW' && r.newItemName.trim() && r.newCategoryId))
  );

  const handleSubmit = async () => {
    if (selectedReady.length === 0) {
      setError('กรุณาติ๊กเลือกอย่างน้อย 1 รายการ และจับคู่กับพัสดุในสต็อก (หรือเลือกสร้างใหม่) ให้เรียบร้อย');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const entries = selectedReady.map((r) => ({
        roundItemId: r.roundItemId,
        subIndex: r.subIndex,
        targetItemId: r.mode === 'MAP_EXISTING' ? r.targetItemId : null,
        createNewItem:
          r.mode === 'CREATE_NEW'
            ? {
                name: r.newItemName.trim(),
                categoryId: r.newCategoryId,
                unit: r.packageUnit,
                usageUnit: r.usageUnit,
                conversionRatio: r.packSize,
              }
            : null,
        lotNumber: r.lotNumber.trim() || `${round.roundCode}-AUTO`,
        brand: r.brand.trim() || null,
        packSize: Number(r.packSize) > 0 ? Number(r.packSize) : 1,
        packageUnit: r.packageUnit.trim() || 'หน่วย',
        usageUnit: r.usageUnit.trim() || 'ชิ้น',
        quantity: Number(r.quantity) || 1,
        unitCost: Number(r.unitCost) || 0,
        expiryDate: r.expiryDate || null,
        supplier: r.supplier.trim() || null,
        receivedDate,
        rememberMapping: r.rememberMapping,
      }));

      const res = await fetch(`/api/admin/procurement/rounds/${round.id}/stock-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'เกิดข้อผิดพลาดในการนำเข้าสต็อก');
        return;
      }

      setSuccessMsg(`นำเข้าสต็อกคลังพัสดุเรียบร้อยแล้ว ${data.importedCount} รายการ!`);
      onCompleted();
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-6xl max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/60 dark:from-slate-900 dark:to-emerald-950/30">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <PackagePlus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>นำเข้าสต็อกคลังพัสดุจากรายการที่ซื้อจริง ({round.roundCode})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              จับคู่ชื่อในเอกสารจัดซื้อเข้ากับพัสดุเดิมในสต็อกได้แม้ชื่อต่างกัน พร้อมกรอกเลข Lot, วันหมดอายุ และอัตราแปลงขนาดบรรจุก่อนรับเข้า
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Received Date & Status */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300">วันที่รับเข้าคลัง:</span>
            <input
              type="date"
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Wand2 className="w-3.5 h-3.5 text-teal-600" />
            <span>ติ๊ก &ldquo;จำคู่พัสดุ&rdquo; เพื่อให้การซื้อครั้งหน้าจับคู่ชื่อในเอกสารกับสต็อกให้อัตโนมัติทันที</span>
          </div>
        </div>

        {/* Alerts */}
        {(error || successMsg) && (
          <div className="px-6 pt-3">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        )}

        {/* Rows List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {rows.map((row, idx) => (
            <div
              key={row.key}
              className={`p-4 rounded-2xl border transition ${
                row.alreadyStocked
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/50 opacity-75'
                  : row.selected
                  ? 'bg-white dark:bg-slate-900 border-teal-400 dark:border-teal-700 shadow-xs'
                  : 'bg-slate-50/60 dark:bg-slate-850/40 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={row.alreadyStocked}
                    checked={row.selected}
                    onChange={(e) => updateRow(idx, { selected: e.target.checked })}
                    className="mt-1 w-4 h-4 rounded accent-teal-600"
                  />
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">{row.docTitle}</div>
                    {row.receiptHint && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        ใบเสร็จ: {row.receiptHint}
                      </div>
                    )}
                  </div>
                </label>

                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    ซื้อจริง {row.quantity} {row.packageUnit} × ฿{formatMoney(row.unitCost)}
                  </span>
                  {row.alreadyStocked && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      รับเข้าสต็อกแล้ว
                    </span>
                  )}
                </div>
              </div>

              {!row.alreadyStocked && (
                <div className="space-y-3 pl-6">
                  {/* Mapping Target Selector */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateRow(idx, { mode: 'MAP_EXISTING' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        row.mode === 'MAP_EXISTING'
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Link2 className="w-3 h-3" />
                      <span>จับคู่พัสดุเดิมในสต็อก</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRow(idx, { mode: 'CREATE_NEW', selected: true })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        row.mode === 'CREATE_NEW'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <PlusCircle className="w-3 h-3" />
                      <span>สร้างเป็นพัสดุใหม่ในสต็อก</span>
                    </button>
                    <label className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={row.rememberMapping}
                        onChange={(e) => updateRow(idx, { rememberMapping: e.target.checked })}
                        className="accent-teal-600"
                      />
                      <span>จำการจับคู่นี้ไว้ใช้รอบหน้า</span>
                    </label>
                  </div>

                  {row.mode === 'MAP_EXISTING' ? (
                    <select
                      value={row.targetItemId}
                      onChange={(e) => {
                        const inv = inventoryItems.find((x) => x.id === e.target.value);
                        updateRow(idx, {
                          targetItemId: e.target.value,
                          selected: Boolean(e.target.value),
                          packSize: inv?.conversionRatio ? Math.round(inv.conversionRatio) : row.packSize,
                          usageUnit: inv?.usageUnit || row.usageUnit,
                        });
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">-- เลือกพัสดุในสต็อกที่ต้องการเพิ่มยอด (เช่น ชื่อสั้นในคลังแล็บ) --</option>
                      {inventoryItems.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          [{inv.code}] {inv.name} (คงเหลือ {inv.currentStock} {inv.unit})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={row.newItemName}
                        onChange={(e) => updateRow(idx, { newItemName: e.target.value })}
                        placeholder="ชื่อพัสดุใหม่ที่จะแสดงในคลัง"
                        className="px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                      <select
                        value={row.newCategoryId}
                        onChange={(e) => updateRow(idx, { newCategoryId: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            หมวดคลัง: {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Extra Stock-In fields not in government memo */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">เลข Lot *</label>
                      <input
                        type="text"
                        value={row.lotNumber}
                        onChange={(e) => updateRow(idx, { lotNumber: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">วันหมดอายุ (ถ้ามี)</label>
                      <input
                        type="date"
                        value={row.expiryDate}
                        onChange={(e) => updateRow(idx, { expiryDate: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">ยี่ห้อ (Brand)</label>
                      <input
                        type="text"
                        value={row.brand}
                        onChange={(e) => updateRow(idx, { brand: e.target.value })}
                        placeholder="เช่น NIPRO, 3M"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">จำนวนรับ ({row.packageUnit})</label>
                      <input
                        type="number"
                        min="1"
                        value={row.quantity}
                        onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">ขนาดบรรจุ/หน่วย</label>
                      <input
                        type="number"
                        min="1"
                        value={row.packSize}
                        onChange={(e) => updateRow(idx, { packSize: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">หน่วยย่อย (รวม {row.quantity * row.packSize})</label>
                      <input
                        type="text"
                        value={row.usageUnit}
                        onChange={(e) => updateRow(idx, { usageUnit: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            พร้อมนำเข้าสต็อก <strong className="text-emerald-600 dark:text-emerald-400 text-sm">{selectedReady.length}</strong> รายการ
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>
            <button
              type="button"
              disabled={submitting || selectedReady.length === 0}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 transition cursor-pointer"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackagePlus className="w-4 h-4" />}
              <span>ยืนยันรับเข้าสต็อก ({selectedReady.length} รายการ)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
