'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Building2,
  Users,
  AlertCircle,
  Sparkles,
  MapPin,
  Lock,
  Unlock,
  BriefcaseMedical,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import PracticeBookingForm, {
  formatThaiSlotDate,
  getCleanSlotDateStr,
  getSlotRemainingSeats,
} from '@/components/practice/PracticeBookingForm';

function PracticeBookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slotId = searchParams.get('slotId');

  // Loading & Data States
  const [loadingLookups, setLoadingLookups] = useState(true);
  const [loadingSlot, setLoadingSlot] = useState(true);
  const [slot, setSlot] = useState<any>(null);
  const [sameDaySlots, setSameDaySlots] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [practiceKits, setPracticeKits] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);

  // 1. Fetch Lookup Data Once
  useEffect(() => {
    let isMounted = true;
    async function loadLookups() {
      setLoadingLookups(true);
      try {
        const [coursesRes, kitsRes, instRes, usersRes, configRes] = await Promise.all([
          fetch('/api/courses?compact=true'),
          fetch('/api/kits'),
          fetch('/api/users?role=APPROVER'),
          fetch('/api/users?role=USER'),
          fetch('/api/practice/config'),
        ]);

        const [coursesData, kitsData, instData, usersData, configData] = await Promise.all([
          coursesRes.ok ? coursesRes.json() : [],
          kitsRes.ok ? kitsRes.json() : [],
          instRes.ok ? instRes.json() : [],
          usersRes.ok ? usersRes.json() : [],
          configRes.ok ? configRes.json() : null,
        ]);

        if (!isMounted) return;
        setCourses(Array.isArray(coursesData) ? coursesData : []);
        setPracticeKits(Array.isArray(kitsData) ? kitsData : []);
        setInstructors(Array.isArray(instData) ? instData : []);
        setAllStudents(Array.isArray(usersData) ? usersData : []);
        setConfig(configData);
      } catch (err) {
        console.error('Error loading practice booking lookups:', err);
      } finally {
        if (isMounted) setLoadingLookups(false);
      }
    }

    loadLookups();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch Slot & Same-Day Slots whenever slotId changes
  useEffect(() => {
    let isMounted = true;
    async function loadSlot() {
      if (!slotId) {
        setSlot(null);
        setSameDaySlots([]);
        setLoadingSlot(false);
        return;
      }

      setLoadingSlot(true);
      try {
        const slotRes = await fetch(`/api/practice/slots?id=${encodeURIComponent(slotId)}`);
        if (!slotRes.ok) {
          if (isMounted) setSlot(null);
          return;
        }
        const data = await slotRes.json();
        const foundSlot = Array.isArray(data)
          ? data.find((s: any) => s.id === slotId) || data[0] || null
          : data || null;

        if (!isMounted) return;
        setSlot(foundSlot);

        if (foundSlot?.date) {
          const dateStr = getCleanSlotDateStr(foundSlot.date);
          const dayRes = await fetch(`/api/practice/slots?date=${encodeURIComponent(dateStr)}`);
          if (dayRes.ok && isMounted) {
            const daySlots = await dayRes.json();
            if (Array.isArray(daySlots)) {
              setSameDaySlots(daySlots.filter((s: any) => getCleanSlotDateStr(s.date) === dateStr));
            }
          }
        }
      } catch (err) {
        console.error('Error loading practice slot:', err);
      } finally {
        if (isMounted) setLoadingSlot(false);
      }
    }

    loadSlot();
    return () => {
      isMounted = false;
    };
  }, [slotId]);

  const seatInfo = useMemo(() => (slot ? getSlotRemainingSeats(slot) : null), [slot]);
  const slotSkills = useMemo(() => {
    if (!slot?.availableSkills) return [];
    return String(slot.availableSkills)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [slot?.availableSkills]);

  if (loadingSlot && !slot) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-slate-500">
        <LoadingSpinner />
        <p className="mt-4 text-sm font-medium">กำลังโหลดข้อมูลรอบฝึกปฏิบัติการ...</p>
      </div>
    );
  }

  if (!slot) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-900/60 shadow-xl text-center space-y-4">
        <AlertCircle className="w-14 h-14 text-rose-500 mx-auto" />
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            ไม่พบข้อมูลรอบฝึกปฏิบัติ
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1.5 text-sm leading-relaxed">
            รอบเวลาที่ท่านต้องการจองอาจถูกปิด ยกเลิก หรือยังไม่ได้เลือกรอบเวลา กรุณาเลือกรอบเวลาจากตารางใหม่อีกครั้ง
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white rounded-xl font-bold text-sm shadow-md shadow-rose-600/20 transition"
        >
          <ArrowLeft className="w-4 h-4" /> กลับสู่ตารางรอบเวลา
        </Link>
      </div>
    );
  }

  const occupancyPercent = seatInfo
    ? Math.min(100, Math.round((seatInfo.occupiedCount / Math.max(1, seatInfo.maxCapacity)) * 100))
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 md:py-8 pb-24">
      {/* Top Navigation Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition"
        >
          <ArrowLeft className="w-4 h-4" /> ย้อนกลับตารางรอบฝึกปฏิบัติ
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" /> ยื่นคำขอจองรอบฝึกปฏิบัติด้วยตนเอง
        </span>
      </div>

      {/* 2-Column Split Layout: Left Sticky Slot Summary + Right Compact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (lg:col-span-5): Slot Context & Same-Day Switcher */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          {/* Luminous Rose Slot Card */}
          <div className="relative bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/40 rounded-3xl p-5 sm:p-6 border border-rose-200/80 dark:border-rose-900/60 shadow-lg shadow-rose-900/5 dark:shadow-black/20 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  {slot.room?.code || 'LAB'}
                </span>
                {seatInfo &&
                  (!slot.isOpen ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                      <Lock className="w-3 h-3" /> ปิดรับจอง
                    </span>
                  ) : seatInfo.remainingSeats <= 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      <Users className="w-3 h-3" /> ที่นั่งเต็มแล้ว
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <Unlock className="w-3 h-3" /> ว่าง {seatInfo.remainingSeats} จาก {seatInfo.maxCapacity} ที่
                    </span>
                  ))}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                {slot.room?.name || 'ห้องปฏิบัติการพยาบาล'}
              </h1>

              {slot.room?.location && (
                <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>{slot.room.location}</span>
                </p>
              )}
            </div>

            {/* Date, Time & Seat Capacity Progress */}
            <div className="rounded-2xl bg-white/95 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3 shadow-2xs">
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                  <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{formatThaiSlotDate(slot.date, false)}</span>
                </div>
                <div className="flex items-center gap-2 font-extrabold text-rose-700 dark:text-rose-300">
                  <Clock className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>
                    {slot.startTime} - {slot.endTime} น.
                  </span>
                </div>
              </div>

              {seatInfo && (
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-700 space-y-1.5">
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
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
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
              )}
            </div>

            {/* Available Skills Preview */}
            {slotSkills.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <BriefcaseMedical className="w-3.5 h-3.5 text-rose-500" />
                  <span>หัตถการที่เปิดให้ฝึกในรอบนี้ ({slotSkills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {slotSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-rose-200/70 dark:border-slate-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Same-Day Slot Switcher */}
          {sameDaySlots.length > 1 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-rose-500" />
                <span>สลับรอบอื่นในวันเดียวกัน ({sameDaySlots.length} รอบ)</span>
              </div>
              <div className="space-y-1.5">
                {sameDaySlots.map((s) => {
                  const isActive = s.id === slot.id;
                  const sSeat = getSlotRemainingSeats(s);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => {
                        if (!isActive) {
                          setSlot(s);
                          router.replace(`/practice/book?slotId=${encodeURIComponent(s.id)}`);
                        }
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer text-left ${
                        isActive
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {s.startTime} - {s.endTime} น.
                          </span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600'
                            }`}
                          >
                            {s.room?.code || 'LAB'}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] font-medium truncate mt-0.5 ${
                            isActive ? 'text-rose-100' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {s.room?.name}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : !s.isOpen
                            ? 'bg-rose-100 text-rose-700'
                            : sSeat.remainingSeats <= 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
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
        </div>

        {/* RIGHT COLUMN (lg:col-span-7): Shared Compact Booking Form */}
        <div className="lg:col-span-7">
          <PracticeBookingForm
            slot={slot}
            courses={courses}
            practiceKits={practiceKits}
            instructors={instructors}
            allStudents={allStudents}
            config={config}
            loadingLookups={loadingLookups}
            mode="page"
            onCancel={() => router.push('/practice')}
            onViewMyBookings={() => router.push('/practice?tab=BOOKINGS')}
            onBookAnother={() => router.push('/practice')}
          />
        </div>
      </div>
    </div>
  );
}

export default function PracticeBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-slate-500">
          <LoadingSpinner />
          <p className="mt-4 text-sm font-medium">กำลังเตรียมฟอร์มจองรอบฝึกปฏิบัติ...</p>
        </div>
      }
    >
      <PracticeBookingContent />
    </Suspense>
  );
}
