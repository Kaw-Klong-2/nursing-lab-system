'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Sparkles,
  Plus,
  Trash2,
  Link2,
  Loader2,
  Save,
  Package,
} from 'lucide-react';
import {
  PROCUREMENT_TOR_CATEGORIES,
  ProcurementMaterialTorDTO,
  ProcurementSubItem,
  ProcurementVendorDTO,
} from '@/lib/procurement-types';

export interface InventoryItemOption {
  id: string;
  code: string;
  name: string;
  unit: string;
  usageUnit?: string | null;
  conversionRatio?: number | null;
  minStockAlert: number;
  currentStock: number;
  isLowStock: boolean;
  categoryName?: string;
}

interface TorMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingMaterial?: ProcurementMaterialTorDTO | null;
  vendors: ProcurementVendorDTO[];
  inventoryItems: InventoryItemOption[];
  onSaved: (saved: ProcurementMaterialTorDTO) => void;
}

export default function TorMaterialModal({
  isOpen,
  onClose,
  editingMaterial,
  vendors,
  inventoryItems,
  onSaved,
}: TorMaterialModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [categoryLabel, setCategoryLabel] = useState<string>(PROCUREMENT_TOR_CATEGORIES[0]);
  const [specification, setSpecification] = useState('');
  const [defaultQty, setDefaultQty] = useState<number>(1);
  const [defaultUnit, setDefaultUnit] = useState('กล่อง');
  const [subItems, setSubItems] = useState<ProcurementSubItem[]>([]);
  const [linkedItemId, setLinkedItemId] = useState<string>('');
  const [itemSearch, setItemSearch] = useState('');
  const [lastReceiptName, setLastReceiptName] = useState('');
  const [lastActualUnit, setLastActualUnit] = useState('');
  const [lastUnitPrice, setLastUnitPrice] = useState('');
  const [lastVendorId, setLastVendorId] = useState('');
  const [note, setNote] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setItemSearch('');
    if (editingMaterial) {
      setName(editingMaterial.name || '');
      setCode(editingMaterial.code || '');
      setCategoryLabel(editingMaterial.categoryLabel || PROCUREMENT_TOR_CATEGORIES[0]);
      setSpecification(editingMaterial.specification || '');
      setDefaultQty(editingMaterial.defaultQty || 1);
      setDefaultUnit(editingMaterial.defaultUnit || 'ชิ้น');
      setSubItems(Array.isArray(editingMaterial.subItems) ? editingMaterial.subItems : []);
      setLinkedItemId(editingMaterial.linkedItemId || '');
      setLastReceiptName(editingMaterial.lastReceiptName || '');
      setLastActualUnit(editingMaterial.lastActualUnit || '');
      setLastUnitPrice(
        editingMaterial.lastUnitPrice !== null && editingMaterial.lastUnitPrice !== undefined
          ? String(editingMaterial.lastUnitPrice)
          : ''
      );
      setLastVendorId(editingMaterial.lastVendorId || '');
      setNote(editingMaterial.note || '');
    } else {
      setName('');
      setCode('');
      setCategoryLabel(PROCUREMENT_TOR_CATEGORIES[0]);
      setSpecification('');
      setDefaultQty(1);
      setDefaultUnit('กล่อง');
      setSubItems([]);
      setLinkedItemId('');
      setLastReceiptName('');
      setLastActualUnit('');
      setLastUnitPrice('');
      setLastVendorId('');
      setNote('');
    }
  }, [isOpen, editingMaterial]);

  if (!isOpen) return null;

  const filteredInventory = inventoryItems.filter((it) => {
    if (!itemSearch.trim()) return true;
    const q = itemSearch.toLowerCase();
    return (
      it.name.toLowerCase().includes(q) ||
      it.code.toLowerCase().includes(q) ||
      (it.categoryName || '').toLowerCase().includes(q)
    );
  });

  const selectedInv = inventoryItems.find((it) => it.id === linkedItemId);

  const handleAiDraft = async () => {
    if (!name.trim()) {
      setError('กรุณากรอกชื่อวัสดุก่อนกดให้ AI ช่วยร่าง TOR');
      return;
    }
    setAiLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/procurement/tor/ai-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          categoryLabel,
          defaultUnit,
          hints: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'ไม่สามารถร่างข้อความ TOR ได้');
      } else if (data.specification) {
        setSpecification(data.specification);
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อบริการ AI');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSubItem = () => {
    setSubItems((prev) => [
      ...prev,
      {
        subNo: `${prev.length + 1}`,
        label: '',
        specDetail: '',
        requestedQty: 1,
        requestedUnit: defaultUnit || 'ชิ้น',
        isPurchased: true,
        receiptName: '',
        actualQty: 1,
        actualUnit: defaultUnit || 'ชิ้น',
        unitPrice: 0,
        lineTotal: 0,
      },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !specification.trim()) {
      setError('กรุณาระบุชื่อรายการวัสดุและรายละเอียดคุณลักษณะเฉพาะ (TOR)');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        code: code.trim() || undefined,
        name: name.trim(),
        categoryLabel,
        specification: specification.trim(),
        defaultQty: Number(defaultQty) > 0 ? Number(defaultQty) : 1,
        defaultUnit: defaultUnit.trim() || 'ชิ้น',
        subItems: subItems.filter((s) => s.label.trim()),
        linkedItemId: linkedItemId || null,
        lastReceiptName: lastReceiptName.trim() || null,
        lastActualUnit: lastActualUnit.trim() || null,
        lastUnitPrice: lastUnitPrice !== '' ? Number(lastUnitPrice) : null,
        lastVendorId: lastVendorId || null,
        note: note.trim() || null,
      };

      const url = editingMaterial
        ? `/api/admin/procurement/tor/${editingMaterial.id}`
        : '/api/admin/procurement/tor';
      const method = editingMaterial ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'ไม่สามารถบันทึกข้อมูลได้');
        return;
      }
      onSaved(data);
      onClose();
    } catch {
      setError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {editingMaterial ? 'แก้ไขคุณลักษณะวัสดุ (TOR)' : 'เพิ่มวัสดุใหม่เข้าฐานข้อมูล TOR'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              บันทึกไว้ครั้งเดียวเพื่อเลือกซื้อซ้ำและสร้างเอกสารราชการได้ทันทีในอนาคต
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Core TOR fields */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อรายการวัสดุ (ตามเอกสาร TOR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น สารละลายเกลือโซเดียมคลอไรด์ (NSS) 0.9% ขวดใหญ่"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                รหัส TOR (อัตโนมัติได้)
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="TOR-041"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                หมวดหมู่วัสดุ
              </label>
              <select
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
              >
                {PROCUREMENT_TOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                จำนวนขอซื้อเริ่มต้น
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                value={defaultQty}
                onChange={(e) => setDefaultQty(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                หน่วยนับ (ในตาราง TOR)
              </label>
              <input
                type="text"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
                placeholder="ขวด / กล่อง / แพ๊ค / เส้น / อัน"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Specification + AI Helper */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                รายละเอียดคุณลักษณะเฉพาะของวัสดุ (TOR) <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleAiDraft}
                disabled={aiLoading || !name.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50 transition shadow-xs cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{aiLoading ? 'AI กำลังร่าง TOR...' : 'ให้ AI ช่วยร่างข้อความ TOR ภาษาราชการ'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={specification}
              onChange={(e) => setSpecification(e.target.value)}
              placeholder="ระบุคุณสมบัติทางการแพทย์ วัสดุที่ใช้ผลิต มาตรฐานความสะอาด/ปราศจากเชื้อ ขนาด และบรรจุภัณฑ์..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white leading-relaxed outline-none focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          {/* Optional Sub-items (.1 / .2) */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                  ข้อย่อยภายในลำดับเดียวกัน (ถ้ามี เช่น 4.1 เบอร์ 12 / 4.2 เบอร์ 14)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  เว้นว่างได้หากเป็นรายการเดี่ยวปกติ
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSubItem}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-600 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มข้อย่อย</span>
              </button>
            </div>

            {subItems.length > 0 && (
              <div className="space-y-2.5">
                {subItems.map((sub, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={sub.label}
                      onChange={(e) => {
                        const next = [...subItems];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setSubItems(next);
                      }}
                      placeholder={`ชื่อข้อย่อยที่ ${idx + 1} เช่น ขนาด เบอร์ 12`}
                      className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="number"
                      step="any"
                      value={sub.requestedQty}
                      onChange={(e) => {
                        const next = [...subItems];
                        next[idx] = { ...next[idx], requestedQty: Number(e.target.value) };
                        setSubItems(next);
                      }}
                      placeholder="จำนวน"
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={sub.requestedUnit}
                      onChange={(e) => {
                        const next = [...subItems];
                        next[idx] = { ...next[idx], requestedUnit: e.target.value };
                        setSubItems(next);
                      }}
                      placeholder="หน่วย"
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={sub.receiptName || ''}
                      onChange={(e) => {
                        const next = [...subItems];
                        next[idx] = { ...next[idx], receiptName: e.target.value };
                        setSubItems(next);
                      }}
                      placeholder="ชื่อบนใบเสร็จ (ถ้ามี)"
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setSubItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="sm:col-span-1 p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg justify-self-end cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Inventory Stock Mapping (handles different names cleanly!) */}
          <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/60 space-y-2.5">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h4 className="text-xs font-black text-teal-900 dark:text-teal-200">
                จับคู่กับพัสดุในสต็อกคลังแล็บ (แม้ชื่อในเอกสาร TOR กับชื่อในสต็อกจะต่างกัน)
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="พิมพ์ค้นหาชื่อ/รหัสพัสดุในสต็อก..."
                className="px-3 py-2 rounded-xl border border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none"
              />
              <select
                value={linkedItemId}
                onChange={(e) => setLinkedItemId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="">-- ยังไม่ผูกกับสต็อกคลังพัสดุ --</option>
                {filteredInventory.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    [{inv.code}] {inv.name} (คงเหลือ {inv.currentStock} {inv.unit})
                  </option>
                ))}
              </select>
            </div>
            {selectedInv && (
              <div className="flex items-center gap-2 text-[11px] font-bold text-teal-800 dark:text-teal-300 bg-white/80 dark:bg-slate-900/60 px-3 py-1.5 rounded-xl border border-teal-200/60 dark:border-teal-800">
                <Package className="w-3.5 h-3.5" />
                <span>
                  ผูกอยู่กับ: {selectedInv.name} ({selectedInv.code}) — สต็อกปัจจุบัน{' '}
                  <span className={selectedInv.isLowStock ? 'text-rose-600 dark:text-rose-400' : ''}>
                    {selectedInv.currentStock} {selectedInv.unit}
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* Repeat Purchase Memory */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ชื่อสินค้า/ยี่ห้อตามใบเสร็จล่าสุด (ใช้ในรายงานผลซื้อ)
              </label>
              <input
                type="text"
                value={lastReceiptName}
                onChange={(e) => setLastReceiptName(e.target.value)}
                placeholder="เช่น (NSS 1000ML ฉลากน้ำตาล (OTSUKA))"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ราคาล่าสุด (บาท)
              </label>
              <input
                type="number"
                step="0.01"
                value={lastUnitPrice}
                onChange={(e) => setLastUnitPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                หน่วยซื้อจริงล่าสุด
              </label>
              <input
                type="text"
                value={lastActualUnit}
                onChange={(e) => setLastActualUnit(e.target.value)}
                placeholder="เช่น โหล / แพ๊ค"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ผู้ประกอบการ/ร้านค้าประจำ
              </label>
              <select
                value={lastVendorId}
                onChange={(e) => setLastVendorId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="">-- ยังไม่ระบุร้านค้า --</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                หมายเหตุเพิ่มเติม
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="หมายเหตุภายในสำหรับแอดมิน"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:opacity-50 transition cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{editingMaterial ? 'บันทึกการแก้ไข' : 'เพิ่มเข้าฐานข้อมูล TOR'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
