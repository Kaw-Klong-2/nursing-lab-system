'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Layers,
  Sparkles,
  Coins,
  Boxes,
  RefreshCw,
  Calendar,
  CalendarDays,
} from 'lucide-react';
import { formatTermName } from '@/lib/academicTerm';
import { getBangkokParts } from '@/lib/date-time-utils';

interface DashboardChartsProps {
  courseCosts?: Array<{
    id: string;
    code: string;
    name: string;
    allocatedBudget: number;
    totalExpense: number;
    percentBudget: number;
  }>;
  periodInfo?: {
    filterMode?: string;
    termId?: string | null;
    termName?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  };
  onCourseCostsChange?: (
    courses: any[],
    meta?: { totalSystemExpense?: number; periodInfo?: any }
  ) => void;
  onSelectCourse?: (courseId: string) => void;
  monthlyTrends?: Array<{
    monthKey: string;
    month: string;
    outflowCost: number;
    inflowCost: number;
    txCount: number;
  }>;
  assetBreakdown?: Array<{
    name: string;
    value: number;
    color: string;
    status: string;
  }>;
  categoryDistribution?: Array<{
    name: string;
    itemCount: number;
    totalStock: number;
    totalValue: number;
  }>;
  totalAssets?: number;
}

function resolvePeriodFromInfo(periodInfo?: DashboardChartsProps['periodInfo']): string {
  if (periodInfo?.filterMode === 'ALL') return 'ALL_TIME';
  if (periodInfo?.filterMode === 'TERM' && periodInfo?.termId) return periodInfo.termId;
  if (periodInfo?.filterMode === 'DATE') return 'CUSTOM';
  return 'CURRENT_TERM';
}

const CATEGORY_COLORS = [
  '#0d9488', // teal-600
  '#0284c7', // sky-600
  '#6366f1', // indigo-500
  '#8b5cf6', // purple-500
  '#ec4899', // pink-500
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#64748b', // slate-500
];

export default function DashboardCharts({
  courseCosts = [],
  periodInfo,
  onCourseCostsChange,
  onSelectCourse,
  monthlyTrends = [],
  assetBreakdown = [],
  categoryDistribution = [],
  totalAssets = 0,
}: DashboardChartsProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [academicTerms, setAcademicTerms] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => resolvePeriodFromInfo(periodInfo));
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [currentCourses, setCurrentCourses] = useState<any[]>(courseCosts || []);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (Array.isArray(courseCosts)) {
      setCurrentCourses(courseCosts);
    }
  }, [courseCosts]);

  useEffect(() => {
    fetch('/api/academic-terms')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setAcademicTerms(data);
      })
      .catch((err) => console.error('Failed to load academic terms for chart filter:', err));
  }, []);

  const handlePeriodChange = async (period: string, customStart?: string, customEnd?: string) => {
    setSelectedPeriod(period);
    const reqSeq = ++requestSeqRef.current;
    setIsUpdating(true);

    try {
      let query = '';
      if (period === 'CURRENT_TERM') {
        query = '?filterMode=CURRENT_TERM';
      } else if (period === 'ALL_TIME') {
        query = '?filterMode=ALL';
      } else if (period === 'THIS_MONTH') {
        const { year, month } = getBangkokParts(new Date());
        const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        const mm = String(month + 1).padStart(2, '0');
        const start = `${year}-${mm}-01`;
        const end = `${year}-${mm}-${String(lastDay).padStart(2, '0')}`;
        query = `?filterMode=DATE&startDate=${start}&endDate=${end}`;
      } else if (period === 'CUSTOM') {
        const start = customStart !== undefined ? customStart : customStartDate;
        const end = customEnd !== undefined ? customEnd : customEndDate;
        if (!start && !end) {
          if (reqSeq === requestSeqRef.current) setIsUpdating(false);
          return;
        }
        query = `?filterMode=DATE${start ? `&startDate=${start}` : ''}${end ? `&endDate=${end}` : ''}`;
      } else {
        // Specific term ID
        query = `?termId=${period}`;
      }

      const res = await fetch(`/api/dashboard${query}`);
      if (res.ok && reqSeq === requestSeqRef.current) {
        const data = await res.json();
        if (reqSeq === requestSeqRef.current && data.courseCosts) {
          setCurrentCourses(data.courseCosts);
          onCourseCostsChange?.(data.courseCosts, {
            totalSystemExpense: data.totalSystemExpense,
            periodInfo: data.periodInfo,
          });
        }
      }
    } catch (err) {
      console.error('Failed to filter dashboard courses:', err);
    } finally {
      if (reqSeq === requestSeqRef.current) {
        setIsUpdating(false);
      }
    }
  };

  if (!isMounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5"
          />
        ))}
      </div>
    );
  }

  // Prepared Course Chart Data from currentCourses
  const courseChartData = (currentCourses || []).slice(0, 6).map((c) => ({
    id: c.id,
    name: c.code,
    fullName: c.name,
    งบจัดสรร: c.allocatedBudget,
    ใช้จริง: c.totalExpense,
    percent: c.percentBudget,
  }));

  // Prepared Category Data
  const categoryChartData = categoryDistribution.slice(0, 6).map((cat, idx) => ({
    name: cat.name,
    มูลค่า: cat.totalValue,
    ชิ้น: cat.totalStock,
    color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
  }));

  const activeTerm = academicTerms.find((t) => t.isCurrent);
  const currentTermShortLabel = activeTerm
    ? `${formatTermName(activeTerm.term)} ${activeTerm.academicYear}`
    : periodInfo?.filterMode === 'CURRENT_TERM' && periodInfo?.termName
    ? periodInfo.termName
    : '';

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              ภาพรวมการวิเคราะห์เชิงกราฟ (Visual Analytics & Mini Charts)
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              วิเคราะห์งบประมาณรายวิชา สถิติการเบิกจ่ายคลัง และความพร้อมของครุภัณฑ์แบบเรียลไทม์
            </p>
          </div>
        </div>
      </div>

      {/* 4 Compact Mini Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart 1: Course Budget vs Expense (Mini Bar Chart) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          {/* Header & Period Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                งบจัดสรร vs ใช้จริงรายวิชา
              </h4>
            </div>

            {/* Period Selector Dropdown */}
            <div className="flex items-center gap-1.5">
              <select
                value={selectedPeriod}
                onChange={(e) => handlePeriodChange(e.target.value)}
                disabled={isUpdating}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold focus:ring-1 focus:ring-teal-500 cursor-pointer max-w-[260px] truncate"
              >
                <option value="CURRENT_TERM">
                  🟢 ภาคการศึกษาปัจจุบัน{currentTermShortLabel ? ` (${currentTermShortLabel})` : ''}
                </option>
                {academicTerms.map((t) => (
                  <option key={t.id} value={t.id}>
                    🏫 {t.name}
                  </option>
                ))}
                <option value="THIS_MONTH">📅 เดือนนี้</option>
                <option value="ALL_TIME">🌐 สะสมทั้งหมด</option>
                <option value="CUSTOM">📆 กำหนดช่วงวันที่เอง...</option>
              </select>
              {isUpdating && <RefreshCw className="w-3 h-3 text-teal-600 animate-spin" />}
            </div>
          </div>

          {/* Custom Date Range Pickers if CUSTOM selected */}
          {selectedPeriod === 'CUSTOM' && (
            <div className="flex items-center gap-2 mb-2.5 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-[11px]"
              />
              <span className="text-slate-400">ถึง</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-[11px]"
              />
              <button
                type="button"
                onClick={() => handlePeriodChange('CUSTOM')}
                className="px-2 py-0.5 bg-teal-600 hover:bg-teal-700 text-white rounded font-bold text-[10px]"
              >
                ค้นหา
              </button>
            </div>
          )}

          {/* Mini Summary Stats for Courses */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
            <span>
              งบรวม:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                ฿{currentCourses.reduce((sum, c) => sum + (c.allocatedBudget || 0), 0).toLocaleString('th-TH')}
              </strong>
            </span>
            <span>
              ใช้จริง:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">
                ฿{currentCourses.reduce((sum, c) => sum + (c.totalExpense || 0), 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </span>
          </div>

          <div className="h-56 w-full">
            {courseChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                ยังไม่มีข้อมูลรายวิชาในภาคเรียนนี้
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={courseChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  barGap={4}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `฿${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        return (
                          <div className="bg-slate-900/95 text-white p-2.5 rounded-xl text-[11px] shadow-lg border border-slate-700/80 space-y-1">
                            <div className="font-bold text-teal-300">
                              [{item.name}] {item.fullName}
                            </div>
                            <div className="flex justify-between gap-4 text-slate-300">
                              <span>งบที่ได้รับ:</span>
                              <span className="font-mono font-bold text-white">
                                ฿{item.งบจัดสรร?.toLocaleString('th-TH')}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4 text-slate-300">
                              <span>ใช้จริง:</span>
                              <span className="font-mono font-bold text-emerald-400">
                                ฿{item.ใช้จริง?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 pt-0.5 border-t border-slate-800">
                              ใช้ไปแล้ว {item.percent}%
                              {onSelectCourse && (
                                <span className="block text-indigo-300 font-semibold mt-0.5">
                                  คลิกแท่งกราฟเพื่อเจาะลึกกลุ่มย่อย &amp; Sec →
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="งบจัดสรร"
                    fill="#cbd5e1"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    cursor={onSelectCourse ? 'pointer' : undefined}
                    onClick={(entry: any) => {
                      const cid = entry?.id || entry?.payload?.id;
                      if (cid) onSelectCourse?.(cid);
                    }}
                  />
                  <Bar
                    dataKey="ใช้จริง"
                    fill="#0d9488"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    cursor={onSelectCourse ? 'pointer' : undefined}
                    onClick={(entry: any) => {
                      const cid = entry?.id || entry?.payload?.id;
                      if (cid) onSelectCourse?.(cid);
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
                    iconType="circle"
                    iconSize={8}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Monthly Stock Outflow Trend (Mini Area Chart) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                แนวโน้มยอดเบิกจ่ายสต็อก 6 เดือน (Disbursement Trend)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">มูลค่าจ่าย (บาท)</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyTrends}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `฿${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900/95 text-white p-2.5 rounded-xl text-[11px] shadow-lg border border-slate-700/80 space-y-1">
                          <div className="font-bold text-cyan-300">เดือน {data.month}</div>
                          <div className="flex justify-between gap-4 text-slate-300">
                            <span>ยอดเบิกจ่าย:</span>
                            <span className="font-mono font-bold text-white">
                              ฿{data.outflowCost?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 text-slate-300">
                            <span>จำนวนรายการเบิก:</span>
                            <span className="font-mono text-cyan-400 font-bold">
                              {data.txCount} ครั้ง
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="outflowCost"
                  name="มูลค่าเบิกจ่าย"
                  stroke="#0891b2"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorOutflow)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Equipment Asset Status (Donut Chart with Center Count) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Boxes className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                สัดส่วนสถานะครุภัณฑ์ในแล็บ (Asset Readiness)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">รวม {totalAssets} ชิ้น</span>
          </div>

          <div className="h-56 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={72}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {assetBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      const percent = totalAssets > 0 ? ((item.value / totalAssets) * 100).toFixed(1) : '0';
                      return (
                        <div className="bg-slate-900/95 text-white p-2.5 rounded-xl text-[11px] shadow-lg border border-slate-700/80">
                          <div className="font-bold" style={{ color: item.color }}>
                            {item.name}
                          </div>
                          <div className="font-mono font-bold mt-0.5">
                            {item.value} ชิ้น ({percent}%)
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, paddingTop: 4 }}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Central Number inside Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
              <span className="text-lg font-black text-slate-800 dark:text-slate-100 leading-tight">
                {totalAssets}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                ชิ้นทั้งหมด
              </span>
            </div>
          </div>
        </div>

        {/* Chart 4: Top Inventory Value by Category (Horizontal Bars) */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                มูลค่าสต็อกพัสดุตามหมวดหมู่ (Top Inventory Value)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">มูลค่ารวม (บาท)</span>
          </div>

          <div className="h-56 w-full">
            {categoryChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                ไม่มีข้อมูลสต็อกวัสดุ
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: 10, bottom: 0 }}
                >
                  <XAxis
                    type="number"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `฿${(val / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={80}
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        return (
                          <div className="bg-slate-900/95 text-white p-2.5 rounded-xl text-[11px] shadow-lg border border-slate-700/80 space-y-1">
                            <div className="font-bold text-purple-300">{item.name}</div>
                            <div className="flex justify-between gap-4 text-slate-300">
                              <span>มูลค่าสต็อก:</span>
                              <span className="font-mono font-bold text-white">
                                ฿{item.มูลค่า?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                            <div className="flex justify-between gap-4 text-slate-300">
                              <span>จำนวนคงเหลือ:</span>
                              <span className="font-mono text-purple-400 font-bold">
                                {item.ชิ้น?.toLocaleString('th-TH')} ชิ้น
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="มูลค่า" radius={[0, 4, 4, 0]} maxBarSize={16}>
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cat-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
