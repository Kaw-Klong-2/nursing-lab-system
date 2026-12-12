'use client';

import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  Check,
  AlertTriangle,
  Plus,
  ShoppingCart,
  Package,
  Sparkles,
} from 'lucide-react';
import {
  formatMoney,
  PROCUREMENT_TOR_CATEGORIES,
  ProcurementMaterialTorDTO,
} from '@/lib/procurement-types';

interface TorPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  torMaterials: ProcurementMaterialTorDTO[];
  alreadySelectedTorIds: string[];
  onConfirmSelect: (selected: ProcurementMaterialTorDTO[]) => void;
  onRequestAddNewTor: () => void;
}

export default function TorPickerModal({
  isOpen,
  onClose,
  torMaterials,
  alreadySelectedTorIds,
  onConfirmSelect,
  onRequestAddNewTor,
}: TorPickerModalProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'LOW_STOCK' | 'FREQUENT'>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const alreadySet = useMemo(() => new Set(alreadySelectedTorIds), [alreadySelectedTorIds]);

  const lowStockList = useMemo(
    () =>
      torMaterials.filter(
        (m) =>
          m.linkedItem &&
          m.linkedItem.currentStock !== undefined &&
          m.linkedItem.minStockAlert !== undefined &&
          m.linkedItem.currentStock <= m.linkedItem.minStockAlert
      ),
    [torMaterials]
  );

  const filtered = useMemo(() => {
    let list = torMaterials;
    if (quickFilter === 'LOW_STOCK') {
      list = lowStockList;
    } else if (quickFilter === 'FREQUENT') {
      list = [...torMaterials].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
    }

    if (category !== 'ALL') {
      list = list.filter((m) => m.categoryLabel === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.code || '').toLowerCase().includes(q) ||
          m.specification.toLowerCase().includes(q) ||
          (m.lastReceiptName || '').toLowerCase().includes(q) ||
          (m.linkedItem?.name || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [torMaterials, lowStockList, quickFilter, category, search]);

  if (!isOpen) return null;

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const m of filtered) {
        if (!alreadySet.has(m.id)) next.add(m.id);
      }
      return next;
    });
  };

  const handleSelectAllLowStock = () => {
    setQuickFilter('LOW_STOCK');
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const m of lowStockList) {
        if (!alreadySet.has(m.id)) next.add(m.id);
      }
      return next;
    });
  };

  const selectedMaterials = torMaterials.filter((m) => selectedIds.has(m.id));
  const estTotal = selectedMaterials.reduce(
    (sum, m) => sum + (m.defaultQty || 1) * (m.lastUnitPrice || 0),
    0
  );

  const handleConfirm = () => {
    onConfirmSelect(selectedMaterials);
    setSelectedIds(new Set());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-50/80 via-white to-cyan-50/60 dark:from-slate-900 dark:to-teal-950/30">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>เลือกวัสดุจากฐานข้อมูล TOR</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ติ๊กเลือกหลายรายการพร้อมกันได้ทันที ระบบดึงคุณลักษณะเฉพาะ (TOR) และราคาล่าสุดให้อัตโนมัติ
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRequestAddNewTor}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white shadow-xs transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มวัสดุใหม่เข้าคลัง TOR</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Quick Filter Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/70 dark:bg-slate-900/80">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อวัสดุ, รหัส TOR, ชื่อบนใบเสร็จ, หรือชื่อในสต็อกคลัง..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 outline-none"
            >
              <option value="ALL">ทุกหมวดหมู่ ({torMaterials.length})</option>
              {PROCUREMENT_TOR_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQuickFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  quickFilter === 'ALL'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                ทั้งหมด ({torMaterials.length})
              </button>
              <button
                type="button"
                onClick={() => setQuickFilter('LOW_STOCK')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  quickFilter === 'LOW_STOCK'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>ใกล้หมดสต็อก ({lowStockList.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickFilter('FREQUENT')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  quickFilter === 'FREQUENT'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>ซื้อบ่อย</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {lowStockList.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAllLowStock}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition cursor-pointer"
                >
                  ติ๊กของใกล้หมดทั้งหมด
                </button>
              )}
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                เลือกทั้งหมดที่แสดง ({filtered.filter((m) => !alreadySet.has(m.id)).length})
              </button>
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 transition cursor-pointer"
                >
                  ล้างที่เลือก
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grid List */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.length === 0 ? (
            <div className="md:col-span-2 py-12 text-center text-slate-400 text-sm">
              ไม่พบรายการวัสดุที่ตรงกับเงื่อนไข — กดปุ่ม &ldquo;เพิ่มวัสดุใหม่เข้าคลัง TOR&rdquo; ด้านบนได้เลย
            </div>
          ) : (
            filtered.map((mat) => {
              const isAlready = alreadySet.has(mat.id);
              const isChecked = selectedIds.has(mat.id);
              const isLow =
                mat.linkedItem &&
                mat.linkedItem.currentStock !== undefined &&
                mat.linkedItem.minStockAlert !== undefined &&
                mat.linkedItem.currentStock <= mat.linkedItem.minStockAlert;

              return (
                <div
                  key={mat.id}
                  onClick={() => !isAlready && toggleId(mat.id)}
                  className={`p-3.5 rounded-2xl border transition-all flex gap-3 ${
                    isAlready
                      ? 'bg-slate-100/70 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                      : isChecked
                      ? 'bg-teal-50/80 dark:bg-teal-950/30 border-teal-500 ring-1 ring-teal-500/40 cursor-pointer'
                      : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800 hover:border-teal-400 cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-5 h-5 mt-0.5 rounded-md flex items-center justify-center shrink-0 border transition ${
                      isAlready
                        ? 'bg-slate-300 dark:bg-slate-700 border-slate-300 text-white'
                        : isChecked
                        ? 'bg-teal-600 border-teal-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                    }`}
                  >
                    {(isChecked || isAlready) && <Check className="w-3.5 h-3.5" />}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white leading-snug">
                        {mat.code && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 mr-1.5">
                            {mat.code}
                          </span>
                        )}
                        {mat.name}
                      </span>
                      {isAlready && (
                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          อยู่ในใบนี้แล้ว
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {mat.specification}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                        ขอซื้อปกติ: {mat.defaultQty} {mat.defaultUnit}
                      </span>
                      {mat.lastUnitPrice ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
                          ราคาล่าสุด ฿{formatMoney(mat.lastUnitPrice)}/{mat.lastActualUnit || mat.defaultUnit}
                        </span>
                      ) : null}
                      {Array.isArray(mat.subItems) && mat.subItems.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold">
                          มี {mat.subItems.length} ข้อย่อย
                        </span>
                      )}
                      {mat.linkedItem && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                            isLow
                              ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                              : 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300'
                          }`}
                        >
                          <Package className="w-3 h-3" />
                          <span>
                            สต็อก: {mat.linkedItem.currentStock ?? 0} {mat.linkedItem.unit}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Footer Bar */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            เลือกไว้ <span className="font-black text-teal-600 dark:text-teal-400 text-sm">{selectedIds.size}</span> รายการ
            {estTotal > 0 && (
              <span className="ml-2 text-slate-500">
                (ประมาณการจากราคาล่าสุด ~ <strong>฿{formatMoney(estTotal)}</strong>)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0}
              onClick={handleConfirm}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:opacity-40 transition cursor-pointer"
            >
              เพิ่ม {selectedIds.size} รายการลงใบขอซื้อ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
