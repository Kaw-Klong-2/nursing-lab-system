'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { THAI_MONTHS } from '@/lib/ac-memo-docx';

const THAI_SHORT_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

export interface ThaiDatePickerProps {
  value?: string | null; // YYYY-MM-DD or ISO string
  onChange: (nextIsoDate: string) => void;
  placeholder?: string;
  className?: string;
  allowClear?: boolean;
  compact?: boolean;
}

function parseIsoYmd(raw?: string | null): { y: number; m: number; d: number } | null {
  if (!raw) return null;
  const s = String(raw).trim().slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) {
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return null;
    return { y: dt.getFullYear(), m: dt.getMonth(), d: dt.getDate() };
  }
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
  return { y, m: mo, d };
}

function toYmd(y: number, m: number, d: number): string {
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

export default function ThaiDatePicker({
  value,
  onChange,
  placeholder = 'เลือกวันที่...',
  className = '',
  allowClear = true,
  compact = false,
}: ThaiDatePickerProps) {
  const parsed = useMemo(() => parseIsoYmd(value), [value]);
  const today = useMemo(() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
  }, []);

  const [open, setOpen] = useState(false);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});
  const [viewYear, setViewYear] = useState<number>(() => parsed?.y ?? today.y);
  const [viewMonth, setViewMonth] = useState<number>(() => parsed?.m ?? today.m);

  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.y);
      setViewMonth(parsed.m);
    }
  }, [parsed]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScrollOrResize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const popW = 288;
      const popH = 315;
      const openUp = window.innerHeight - rect.bottom < popH && rect.top > popH;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - popW - 8));
      const top = openUp ? Math.max(8, rect.top - popH - 6) : Math.min(window.innerHeight - popH - 8, rect.bottom + 6);
      setPopoverStyle({ position: 'fixed', top, left, width: popW, zIndex: 9999 });
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open]);

  const handleToggle = () => {
    if (!open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const popW = 288;
      const popH = 315;
      const openUp = window.innerHeight - rect.bottom < popH && rect.top > popH;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - popW - 8));
      const top = openUp ? Math.max(8, rect.top - popH - 6) : Math.min(window.innerHeight - popH - 8, rect.bottom + 6);
      setPopoverStyle({ position: 'fixed', top, left, width: popW, zIndex: 9999 });
      if (parsed) {
        setViewYear(parsed.y);
        setViewMonth(parsed.m);
      } else {
        setViewYear(today.y);
        setViewMonth(today.m);
      }
    }
    setOpen((v) => !v);
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    onChange(toYmd(viewYear, viewMonth, day));
    setOpen(false);
  };

  const handleSelectToday = () => {
    setViewYear(today.y);
    setViewMonth(today.m);
    onChange(toYmd(today.y, today.m, today.d));
    setOpen(false);
  };

  const displayLabel = parsed
    ? `${parsed.d} ${THAI_SHORT_MONTHS[parsed.m]} ${parsed.y + 543}`
    : '';

  const yearOptions = useMemo(() => {
    const base = today.y;
    const list: number[] = [];
    for (let y = base - 5; y <= base + 10; y++) list.push(y);
    if (parsed && !list.includes(parsed.y)) {
      list.push(parsed.y);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [today.y, parsed]);

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
        className={`w-full flex items-center justify-between gap-1.5 rounded-xl border bg-white dark:bg-slate-800 text-left transition cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-teal-500 ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
        } ${
          className ||
          'border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
        }`}
      >
        <span
          className={`truncate ${
            displayLabel ? 'font-bold' : 'text-slate-400 dark:text-slate-500 font-normal'
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {allowClear && displayLabel && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-0.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              title="ล้างวันที่"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <CalendarIcon className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
        </span>
      </div>

      {open && (
        <div
          ref={popoverRef}
          style={popoverStyle}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl p-3 space-y-2.5"
        >
          {/* Month / Year (พ.ศ.) Navigation */}
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              title="เดือนก่อนหน้า"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 flex-1 justify-center">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="px-1.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
              >
                {THAI_MONTHS.map((label, idx) => (
                  <option key={label} value={idx}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="px-1.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y + 543}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
              title="เดือนถัดไป"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {WEEKDAYS.map((wd, idx) => (
              <div
                key={wd}
                className={`text-[10px] font-black py-1 ${
                  idx === 0
                    ? 'text-rose-500'
                    : idx === 6
                    ? 'text-indigo-500'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) => {
              if (day === null) {
                return <div key={`empty-${i}`} className="h-8" />;
              }
              const isSelected =
                parsed !== null &&
                parsed.y === viewYear &&
                parsed.m === viewMonth &&
                parsed.d === day;
              const isToday =
                today.y === viewYear && today.m === viewMonth && today.d === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? 'bg-teal-600 text-white shadow-xs'
                      : isToday
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 ring-1 ring-teal-400'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleSelectToday}
              className="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              วันนี้ ({today.d} {THAI_SHORT_MONTHS[today.m]} {today.y + 543})
            </button>
            {allowClear && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="text-[11px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                ล้างค่า
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
