'use client';

import React, { useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  Lock,
  Unlock,
  Edit,
  ExternalLink,
  Building2,
} from 'lucide-react';
import PracticeBookingForm, {
  PracticeBookingSuccessResult,
  formatThaiSlotDate,
  getSlotRemainingSeats,
} from './PracticeBookingForm';

export interface PracticeBookingDrawerProps {
  isOpen: boolean;
  slot: any | null;
  sameDaySlots?: any[];
  courses: any[];
  practiceKits: any[];
  instructors: any[];
  allStudents: any[];
  config?: any;
  existingUserBooking?: any | null;
  canManageSlots?: boolean;
  onClose: () => void;
  onSelectSlot?: (slot: any) => void;
  onEditSlot?: (slot: any) => void;
  onToggleSlotOpen?: (slot: any) => void;
  onSuccess?: (result: PracticeBookingSuccessResult) => void;
  onViewMyBookings?: () => void;
  onShowQr?: (booking: any) => void;
}

export default function PracticeBookingDrawer({
  isOpen,
  slot,
  sameDaySlots = [],
  courses,
  practiceKits,
  instructors,
  allStudents,
  config,
  existingUserBooking,
  canManageSlots = false,
  onClose,
  onSelectSlot,
  onEditSlot,
  onToggleSlotOpen,
  onSuccess,
  onViewMyBookings,
  onShowQr,
}: PracticeBookingDrawerProps) {
  // Close on Escape key & lock background scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const seatInfo = useMemo(() => (slot ? getSlotRemainingSeats(slot) : null), [slot]);

  if (!isOpen || !slot || !seatInfo) return null;

  const occupancyPercent = Math.min(
    100,
    Math.round((seatInfo.occupiedCount / Math.max(1, seatInfo.maxCapacity)) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right Slide-Over Panel (Desktop) / Bottom Sheet (Mobile) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="ฟอร์มจองรอบฝึกปฏิบัติด้วยตนเอง"
        className="relative z-10 w-full sm:max-w-xl h-[92dvh] sm:h-full rounded-t-3xl sm:rounded-none overflow-hidden bg-white dark:bg-slate-900 shadow-2xl border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-right duration-200"
      >
        {/* Mobile Bottom Sheet Handle */}
        <div className="sm:hidden shrink-0 flex justify-center pt-2.5 pb-1 bg-rose-50/90 dark:bg-slate-900">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Luminous Rose Header */}
        <div className="relative shrink-0 bg-gradient-to-br from-rose-50/90 via-white to-pink-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/40 border-b border-rose-200/80 dark:border-rose-900/60 px-4 sm:px-5 pt-2.5 sm:pt-4 pb-3.5 space-y-3">
          {/* Top Row: Room & Close */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200/90 dark:border-rose-800/80">
                  {slot.room?.code || 'LAB'}
                </span>
                {!slot.isOpen ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    <Lock className="w-2.5 h-2.5" /> ปิดรอบ
                  </span>
                ) : seatInfo.remainingSeats <= 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    <Users className="w-2.5 h-2.5" /> เต็มแล้ว
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <Unlock className="w-2.5 h-2.5" /> ว่าง {seatInfo.remainingSeats} จาก {seatInfo.maxCapacity} ที่
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                {slot.room?.name || 'ห้องปฏิบัติการพยาบาล'}
              </h2>

              {slot.room?.location && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                  <span className="truncate">{slot.room.location}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Link
                href={`/practice/book?slotId=${slot.id}`}
                title="เปิดแบบเต็มหน้าจอ"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Date, Time & Seat Capacity Bar */}
          <div className="rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-2 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <Calendar className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{formatThaiSlotDate(slot.date, false)}</span>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70 font-extrabold">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {slot.startTime} - {slot.endTime} น.
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  จองแล้ว <strong className="text-slate-800 dark:text-slate-200">{seatInfo.occupiedCount}</strong> / {seatInfo.maxCapacity} คน
                  {seatInfo.pendingCount > 0 && (
                    <span className="ml-1 text-amber-600 dark:text-amber-400">
                      (รออนุมัติ {seatInfo.pendingCount})
                    </span>
                  )}
                </span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {occupancyPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    !slot.isOpen
                      ? 'bg-rose-400'
                      : seatInfo.remainingSeats <= 0
                      ? 'bg-amber-500'
                      : occupancyPercent >= 75
                      ? 'bg-rose-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${occupancyPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Same-Day Quick Slot Switcher */}
          {sameDaySlots.length > 1 && onSelectSlot && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-rose-500" />
                <span>สลับรอบอื่นในวันเดียวกัน ({sameDaySlots.length} รอบ)</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {sameDaySlots.map((s) => {
                  const isActive = s.id === slot.id;
                  const sSeat = getSlotRemainingSeats(s);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => onSelectSlot(s)}
                      className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : !s.isOpen
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                          : sSeat.remainingSeats <= 0
                          ? 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'
                      }`}
                    >
                      <span>
                        {s.startTime}-{s.endTime}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1 rounded ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {s.room?.code || 'LAB'}
                      </span>
                      <span
                        className={`text-[10px] ${
                          isActive
                            ? 'text-rose-100'
                            : !s.isOpen
                            ? 'text-rose-500'
                            : sSeat.remainingSeats <= 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {!s.isOpen ? 'ปิด' : sSeat.remainingSeats <= 0 ? 'เต็ม' : `ว่าง ${sSeat.remainingSeats}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Staff Quick Controls */}
          {canManageSlots && (onEditSlot || onToggleSlotOpen) && (
            <div className="flex items-center gap-2 pt-0.5">
              {onEditSlot && (
                <button
                  type="button"
                  onClick={() => {
                    const target = slot;
                    onClose();
                    onEditSlot(target);
                  }}
                  className="flex-1 py-1.5 px-3 rounded-xl text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5 text-slate-500" />
                  <span>แก้ไขรอบนี้</span>
                </button>
              )}
              {onToggleSlotOpen && (
                <button
                  type="button"
                  onClick={() => {
                    const target = slot;
                    onClose();
                    onToggleSlotOpen(target);
                  }}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-[11px] font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    slot.isOpen
                      ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 border-rose-200 dark:border-rose-800'
                      : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  {slot.isOpen ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>ปิดรับจองรอบนี้</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>เปิดรับจองรอบนี้</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form Body + Sticky Footer */}
        <div className="flex-1 min-h-0 flex flex-col">
          <PracticeBookingForm
            slot={slot}
            courses={courses}
            practiceKits={practiceKits}
            instructors={instructors}
            allStudents={allStudents}
            config={config}
            existingUserBooking={existingUserBooking}
            mode="drawer"
            onCancel={onClose}
            onSuccess={onSuccess}
            onViewMyBookings={() => {
              onClose();
              onViewMyBookings?.();
            }}
            onBookAnother={onClose}
            onShowQr={(b) => {
              onClose();
              onShowQr?.(b);
            }}
          />
        </div>
      </aside>
    </div>
  );
}
