'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  Boxes,
  RefreshCw,
  FileSpreadsheet,
  BarChart3,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  PlusCircle,
  Activity,
  CheckCircle2,
  Calendar,
  Layers,
  Coins,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  QrCode,
  Building2,
  CalendarDays,
  Package
} from 'lucide-react';

import StudentDashboard from '@/components/dashboard/StudentDashboard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import CourseBudgetDonut from '@/components/dashboard/CourseBudgetDonut';
import DashboardCharts from '@/components/dashboard/DashboardCharts';
import MasterRoomCalendar from '@/components/calendar/MasterRoomCalendar';
import CourseBreakdownModal from '@/components/courses/CourseBreakdownModal';
import { formatUserName, formatTeacherName } from '@/lib/user-utils';
import { getSubAppsForUser } from '@/lib/sub-apps';

export default function DashboardPage() {
  const { currentUser, isTeacher, isOfficer, isApprover, isAdmin, isExecutive } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'CALENDAR' | 'ANALYTICS'>('CALENDAR');
  const [currentTerm, setCurrentTerm] = useState<any>(null);
  const [drillCourseId, setDrillCourseId] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser?.role === 'USER') {
      setActiveTab('ANALYTICS');
    }
  }, [currentUser?.role]);

  const accessibleApps = getSubAppsForUser(currentUser?.role, {
    isTeacher,
    isOfficer,
    isAdmin,
    isApprover,
    isExecutive,
  });

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard?filterMode=CURRENT_TERM');
      if (res.ok) {
        const json = await res.json();
        setData(json);
        try {
          sessionStorage.setItem('cached_dashboard_stats_current_term', JSON.stringify(json));
        } catch {}
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser) return;

    fetch('/api/academic-terms?current=true')
      .then((res) => (res.ok ? res.json() : null))
      .then((term) => {
        if (term) setCurrentTerm(term);
      })
      .catch(() => {});

    if (currentUser.role !== 'USER') {
      try {
        const cached = sessionStorage.getItem('cached_dashboard_stats_current_term');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.periodInfo?.filterMode === 'CURRENT_TERM') {
            setData(parsed);
            setLoading(false);
          }
        }
      } catch {}
      fetchDashboard();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // If loading staff dashboard analytics, show spinner
  if (loading && currentUser?.role !== 'USER') {
    return (
      <LoadingSpinner
        message="กำลังโหลดข้อมูลภาพรวมห้องปฏิบัติการ..."
        submessage="กำลังซิงค์สถิติครุภัณฑ์ สต็อกยา และคำขอจาก Supabase"
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome & Quick Actions Bar - Luminous Glass Card */}
      <div className="relative bg-gradient-to-r from-teal-50/70 via-white to-emerald-50/60 dark:from-slate-900 dark:via-slate-850 dark:to-teal-950/40 rounded-3xl p-5 sm:p-7 border border-teal-200/80 dark:border-teal-900/60 shadow-lg shadow-teal-900/5 dark:shadow-black/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all">
        {/* Soft Ambient Aura Glow (Non-blocking, beautiful depth) */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-teal-400/15 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-emerald-400/15 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
        </div>

        <div className="relative z-10 min-w-0 w-full md:w-auto space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-100/80 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200/90 dark:border-teal-800/80 text-[11px] sm:text-xs font-bold uppercase tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span className="truncate">ห้องปฏิบัติการทักษะและสถานการณ์จำลองทางการพยาบาล</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug break-words">
            สวัสดี, {isTeacher ? formatTeacherName(currentUser) : (formatUserName(currentUser) || 'ผู้ใช้งาน')}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm font-medium">
            {currentUser?.department || 'คณะพยาบาลศาสตร์'} | {currentTerm?.name || 'ภาคต้น ปีการศึกษา 2569'}
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <Link
            href="/borrow"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-900/60 shadow-xs transition hover:shadow cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="truncate">ขอยืมครุภัณฑ์</span>
          </Link>
          <Link
            href="/requisitions"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition shadow-md shadow-teal-600/25 hover:shadow-lg cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">ขอเบิกวัสดุรายวิชา</span>
          </Link>
          <Link
            href="/practice"
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-md shadow-rose-600/25 hover:shadow-lg cursor-pointer ${
              isOfficer ? '' : 'col-span-2 sm:col-span-1'
            }`}
          >
            <Sparkles className="w-4 h-4 text-rose-200 shrink-0" />
            <span className="truncate">ขอเข้าฝึกปฏิบัติ (Self-Practice)</span>
          </Link>
          {isOfficer && (
            <Link
              href="/stock-in"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-md shadow-blue-600/25 hover:shadow-lg cursor-pointer"
            >
              <Boxes className="w-4 h-4 shrink-0" />
              <span className="truncate">รับเข้าสต็อก/Lot</span>
            </Link>
          )}
        </div>
      </div>

      {/* 📱 KUNurse+ Lab Apps Launchpad Hub */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-base border border-teal-500/20">
              㗊
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>ศูนย์รวมแอปพลิเคชัน (KUNurse+ Lab Apps)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300">
                  {accessibleApps.length} ระบบ
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                เลือกระบบงานที่ต้องการเพื่อเข้าถึงฟังก์ชันและเมนูเฉพาะด้าน
              </p>
            </div>
          </div>
        </div>

        {/* Sub-Apps Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accessibleApps.map((app) => {
            const isConsole = app.id === 'staff-admin-console';
            const isApprovals = app.id === 'approvals-hub';
            const pendingCount =
              (data?.pendingBorrows || 0) +
              (data?.pendingRequisitions || 0) +
              (data?.pendingPracticeCount || 0) +
              (data?.pendingRoomBookings || 0);

            return (
              <Link
                key={app.id}
                href={app.primaryHref}
                onClick={() => {
                  try {
                    sessionStorage.setItem('active_sub_app_id', app.id);
                  } catch {}
                }}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 text-left group hover:scale-[1.01] ${
                  isConsole
                    ? 'bg-gradient-to-br from-cyan-50/70 via-white to-blue-50/60 dark:from-slate-850 dark:via-slate-800 dark:to-cyan-950/40 border-cyan-300 dark:border-cyan-800 hover:border-cyan-400 shadow-sm hover:shadow-md'
                    : 'bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-700 flex items-center justify-center text-xl shadow-xs border border-slate-200/60 dark:border-slate-600/60">
                      {app.emoji}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {isConsole && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                          รวม 9 งานบันทึก
                        </span>
                      )}
                      {isApprovals && pendingCount > 0 && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                          รออนุมัติ {pendingCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-0.5">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                      {app.name}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      {app.nameEn}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 pt-1">
                      {app.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-teal-600 dark:text-teal-400">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {app.items.length} เมนูย่อย
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>เข้าสู่ระบบ</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Dashboard Navigation Tabs */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 w-full sm:w-fit text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveTab('CALENDAR')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl transition cursor-pointer ${
            activeTab === 'CALENDAR'
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30 font-black'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CalendarDays className="w-4 h-4 shrink-0" />
          <span className="sm:hidden truncate">ปฏิทินการใช้ห้อง</span>
          <span className="hidden sm:inline">📅 ปฏิทินกิจกรรม & ตารางการใช้ห้องรวม (Master Calendar)</span>
        </button>

        {currentUser?.role === 'USER' ? (
          <button
            type="button"
            onClick={() => setActiveTab('ANALYTICS')}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === 'ANALYTICS'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30 font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Package className="w-4 h-4 shrink-0" />
            <span className="sm:hidden truncate">รายการยืมของฉัน</span>
            <span className="hidden sm:inline">🎒 รายการยืมครุภัณฑ์ & สถานะของฉัน</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActiveTab('ANALYTICS')}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl transition cursor-pointer ${
              activeTab === 'ANALYTICS'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30 font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span className="sm:hidden truncate">สถิติคลัง & งบประมาณ</span>
            <span className="hidden sm:inline">📊 สถิติคลังพัสดุ & งบประมาณรายวิชา (Analytics)</span>
          </button>
        )}
      </div>

      {/* TAB 1: MASTER ROOM CALENDAR VIEW (DEFAULT) */}
      {activeTab === 'CALENDAR' && (
        <MasterRoomCalendar hideHeaderBanner={true} />
      )}

      {/* TAB 2: SECONDARY VIEW (Student Personal Dashboard vs Staff Analytics) */}
      {activeTab === 'ANALYTICS' && (
        currentUser?.role === 'USER' ? (
          <StudentDashboard embedded={true} />
        ) : (
          <div className="space-y-6">
          {/* Self-Practice Highlight Banner */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              การขอเข้าฝึกปฏิบัติการด้วยตนเองของนิสิต (Self-Practice Skill Lab)
              <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                Real-time
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              เปิดให้จองล่วงหน้า พร้อมระบบสแกน QR Code ตรวจสอบชั่วโมงการฝึกปฏิบัติจริง
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>กำลังฝึกอยู่ในแล็บ: <strong className="text-sm font-black">{data?.activePracticeCount || 0}</strong> คน</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>ชั่วโมงฝึกสะสมรวม: <strong className="text-sm font-black">{data?.totalPracticeHours || '0.0'}</strong> ชม.</span>
          </div>

          <Link
            href="/practice"
            className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 hover:underline"
          >
            ไปที่ตารางฝึกปฏิบัติ <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Equipment */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">ครุภัณฑ์ทั้งหมด</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-800 dark:text-white">{data?.totalAssets || 0} ชิ้น</div>
            <div className="flex items-center gap-2 mt-2 text-xs font-semibold">
              <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800/60">
                พร้อมใช้ {data?.availableAssets || 0}
              </span>
              <span className="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-800/60">
                ยืมอยู่ {data?.borrowedAssets || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Consumables & Low Stock */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">วัสดุสิ้นเปลือง</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-800 dark:text-white">{data?.totalConsumableItems || 0} รายการ</div>
            <div className="flex items-center gap-2 mt-2 text-xs font-semibold">
              {data?.lowStockItems?.length > 0 ? (
                <span className="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                  <AlertTriangle className="w-3 h-3" /> ใกล้หมด {data.lowStockItems.length} รายการ
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800/60">
                  ระดับสต็อกเพียงพอ
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Pending Approvals */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">คำขอรออนุมัติ</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-800 dark:text-white">
              {(data?.pendingBorrows || 0) + (data?.pendingRequisitions || 0)} รายการ
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>ยืมครุภัณฑ์: {data?.pendingBorrows || 0}</span>
              <span>•</span>
              <span>เบิกวัสดุ: {data?.pendingRequisitions || 0}</span>
            </div>
          </div>
        </div>

        {/* Card 4: Total Cost Dispensed */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">ต้นทุนวัสดุที่ใช้จริง</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
              ฿{(data?.totalSystemExpense || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 font-medium">
              {data?.periodInfo?.termName
                ? `เฉพาะ ${data.periodInfo.termName}`
                : data?.periodInfo?.filterMode === 'DATE'
                ? 'ยอดจ่ายจริงตามช่วงวันที่ที่เลือก'
                : 'รวมยอดจ่ายจริงทุกรายวิชา'}
            </p>
          </div>
        </div>
      </div>

      {/* Visual Analytics & Mini Charts Grid */}
      <DashboardCharts
        courseCosts={data?.courseCosts}
        periodInfo={data?.periodInfo}
        onSelectCourse={(cid) => setDrillCourseId(cid)}
        onCourseCostsChange={(newCourses, meta) =>
          setData((prev: any) =>
            prev
              ? {
                  ...prev,
                  courseCosts: newCourses,
                  ...(typeof meta?.totalSystemExpense === 'number'
                    ? { totalSystemExpense: meta.totalSystemExpense }
                    : {}),
                  ...(meta?.periodInfo ? { periodInfo: meta.periodInfo } : {}),
                }
              : prev
          )
        }
        monthlyTrends={data?.monthlyTrends}
        assetBreakdown={data?.assetBreakdown}
        categoryDistribution={data?.categoryDistribution}
        totalAssets={data?.totalAssets}
      />

      {/* Main Grid: Course Costs Breakdown + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Course Costs Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    ต้นทุนการใช้วัสดุแยกตามรายวิชา (Course Expense Summary)
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/70">
                    {data?.periodInfo?.termName ||
                      (data?.periodInfo?.filterMode === 'ALL' ? 'สะสมทั้งหมด' : 'ช่วงที่เลือก')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  คำนวณจากราคาต้นทุนจริงของวัสดุสิ้นเปลืองที่เบิกจ่ายในแต่ละรายวิชา
                </p>
              </div>
              <Link
                href="/courses"
                className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-1 hover:underline"
              >
                ดูรายละเอียดทุกวิชา <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4 mt-4">
              {!data?.courseCosts || data.courseCosts.length === 0 ? (
                <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/30">
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    ยังไม่มีรายวิชาที่เปิดสอนในภาคการศึกษาหรือช่วงเวลาที่เลือก
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    สามารถสลับตัวเลือกช่วงเวลาด้านบนของกราฟเพื่อดูข้อมูลภาคเรียนที่ผ่านมาได้
                  </p>
                </div>
              ) : (
                data.courseCosts.map((course: any) => {
                  const percent = Math.min(course.percentBudget, 100);
                  return (
                    <div
                      key={course.id}
                      onClick={() => setDrillCourseId(course.id)}
                      title="คลิกเพื่อเจาะลึกต้นทุนแยกกลุ่มย่อย & Sec"
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/30 dark:hover:bg-slate-800 transition group cursor-pointer"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Left: Course details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60">
                              {course.code}
                            </span>
                            <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-800 dark:group-hover:text-teal-300 transition truncate">
                              {course.name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                            <span>ผู้สอน: {course.instructorName}</span>
                            <span>•</span>
                            <span>เบิกแล้ว {course.requisitionCount} ครั้ง</span>
                            {course.studentCount > 0 && (
                              <>
                                <span>•</span>
                                <span className="text-teal-700 dark:text-teal-400 font-semibold">
                                  นิสิต {course.studentCount} คน (เฉลี่ย ฿{course.costPerStudent?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/คน)
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        {/* Right: Course Donut Chart & Financial Numbers */}
                        <div className="flex items-center gap-3 sm:gap-4 self-end sm:self-center">
                          <CourseBudgetDonut
                            allocatedBudget={course.allocatedBudget}
                            totalExpense={course.totalExpense}
                            percentBudget={course.percentBudget}
                            courseCode={course.code}
                            size={54}
                          />

                          <div className="text-right">
                            <div className="text-sm font-black text-slate-900 dark:text-white">
                              ฿{course.totalExpense.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              จากงบ ฿{course.allocatedBudget.toLocaleString('th-TH')} บาท ({course.percentBudget}%)
                            </div>
                            <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                              คงเหลือ ฿{Math.max(0, course.allocatedBudget - course.totalExpense).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mt-3 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            percent > 85 ? 'bg-rose-500' : percent > 50 ? 'bg-amber-500' : 'bg-teal-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Material Outflows */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              การเคลื่อนไหวสต็อกล่าสุด (Recent Stock Transactions)
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data?.recentTransactions?.map((tx: any) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        tx.type === 'IN'
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      {tx.type === 'IN' ? '+รับ' : '-เบิก'}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{tx.item?.name}</div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        {tx.note || tx.referenceNumber} | โดย {formatUserName(tx.createdBy)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {(() => {
                        if (tx.type !== 'IN' && tx.note) {
                          const subMatch = tx.note.match(/(?:จ่ายจากเศษแพ็คเปิด|→\s*จ่าย|ดึงจากเศษซองเปิด)\s+(\d+)\s+([^\s(|)]+)/);
                          if (subMatch) {
                            return `-${subMatch[1]} ${subMatch[2]}`;
                          }
                          const optAMatch = tx.note.match(/เบิกย่อย\s+(\d+)\s+([^\s)|]+)/);
                          if (optAMatch) {
                            return `-${optAMatch[1]} ${optAMatch[2]}`;
                          }
                        }
                        return `${tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity} ${tx.item?.unit}`;
                      })()}
                    </div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      ฿{Math.abs(tx.totalCost).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Alerts & Actions */}
        <div className="space-y-6">
          {/* Low Stock Warning Box */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                แจ้งเตือนของใกล้หมด ({data?.lowStockItems?.length || 0})
              </h4>
              <Link href="/inventory" className="text-xs text-teal-600 dark:text-teal-400 font-bold hover:underline">
                ดูทั้งหมด
              </Link>
            </div>

            {data?.lowStockItems?.length === 0 ? (
              <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1 opacity-75" />
                สต็อกวัสดุทุกรายการอยู่ในเกณฑ์ปกติ
              </div>
            ) : (
              <div className="space-y-2.5">
                {data?.lowStockItems?.slice(0, 5).map((item: any) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/60 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{item.name}</div>
                      <div className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                        รหัส: {item.code} | จุดสั่งซื้อซ้ำ: {item.minStockAlert} {item.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-1 bg-rose-500 text-white font-bold text-xs rounded-lg shadow-sm">
                        เหลือ {item.currentStock} {item.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Expiring Soon Lots Warning Box */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                เวชภัณฑ์ใกล้หมดอายุ ({data?.expiringLots?.length || 0})
              </h4>
            </div>

            {data?.expiringLots?.length === 0 ? (
              <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs">
                ไม่มีเวชภัณฑ์หมดอายุภายใน 90 วัน
              </div>
            ) : (
              <div className="space-y-2.5">
                {data?.expiringLots?.slice(0, 4).map((lot: any) => (
                  <div
                    key={lot.id}
                    className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{lot.item?.name}</div>
                      <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                        Lot: {lot.lotNumber} | หมดอายุ:{' '}
                        {new Date(lot.expiryDate).toLocaleDateString('th-TH')}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-800">
                      {lot.quantityRemaining} {lot.item?.unit}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Navigation Cards */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/60 dark:from-slate-900 dark:via-slate-850 dark:to-teal-950/40 p-5 border border-teal-200/80 dark:border-teal-900/60 shadow-lg shadow-teal-900/5 dark:shadow-black/20 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                ศูนย์งานห้องปฏิบัติการ
              </h4>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              รองรับการยืม-คืนอุปกรณ์จำลองเสมือนจริง การตัดสต็อกอัตโนมัติ และสรุปต้นทุนสำหรับทำรายงานประจำภาคการศึกษา
            </p>
            <div className="pt-2">
              <Link
                href="/approvals"
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition shadow-sm shadow-teal-600/25 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-white" />
                  <span>ตรวจสอบคำขอที่รออนุมัติ</span>
                </div>
                <ChevronRight className="w-4 h-4 text-teal-100" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
    )
  )}

  {/* Course Sub-Group / Lab Topic & Section Drill-Down Modal */}
  <CourseBreakdownModal
    isOpen={Boolean(drillCourseId)}
    courseId={drillCourseId}
    onClose={() => setDrillCourseId(null)}
    onUpdated={fetchDashboard}
  />
</div>
);
}
