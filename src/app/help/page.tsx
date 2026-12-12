'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import ThemeToggle from '@/components/common/ThemeToggle';
import PlatformCopyrightFooter from '@/components/layout/PlatformCopyrightFooter';
import {
  MANUAL_MISSIONS,
  MANUAL_FAQS,
  MANUAL_DOWNLOADS,
  MANUAL_VERSION,
  SUMMARY_FLOW_FIGURE,
  ManualFigure,
  ManualFaqItem,
  ManualMission,
} from '@/lib/student-manual-data';
import {
  Search,
  X,
  Download,
  FileText,
  Smartphone,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ShieldAlert,
  Lightbulb,
  Info,
  AlertTriangle,
  Sparkles,
  ZoomIn,
  ExternalLink,
  Stethoscope,
  LogIn,
  ArrowLeft,
  HelpCircle,
  CheckCircle2,
  KeyRound,
  ShoppingBag,
  ClipboardCheck,
  CalendarCheck,
  BriefcaseMedical,
  ShieldCheck,
  Map,
} from 'lucide-react';

type ActiveTabId = string | 'summary' | 'faq';
type FaqCategory = 'ทั้งหมด' | ManualFaqItem['category'];

const FAQ_CATEGORIES: FaqCategory[] = [
  'ทั้งหมด',
  'เข้าสู่ระบบ',
  'ยืม-เบิกอุปกรณ์',
  'จองห้องฝึกซ้อม',
  'มือถือ & QR Code',
];

const CORE_MISSIONS = MANUAL_MISSIONS.filter((m) => m.group === 'core');
const EXTRA_MISSION = MANUAL_MISSIONS.find((m) => m.group === 'extra')!;

function getMissionIcon(id: string) {
  switch (id) {
    case 'login':
      return KeyRound;
    case 'borrow-request':
      return ShoppingBag;
    case 'borrow-tracking':
      return ClipboardCheck;
    case 'practice':
      return CalendarCheck;
    case 'kits':
      return BriefcaseMedical;
    default:
      return ShieldCheck;
  }
}

function getAccentClasses(color: ManualMission['accentColor'], isActive: boolean) {
  const map: Record<
    ManualMission['accentColor'],
    { cardActive: string; iconBg: string; badge: string; stepBg: string }
  > = {
    teal: {
      cardActive: 'border-teal-500 bg-teal-50/90 dark:bg-teal-950/50 ring-2 ring-teal-500/20 shadow-md',
      iconBg: 'bg-teal-100 dark:bg-teal-900/70 text-teal-700 dark:text-teal-300',
      badge: 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
      stepBg: 'from-teal-600 to-cyan-600',
    },
    indigo: {
      cardActive: 'border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/50 ring-2 ring-indigo-500/20 shadow-md',
      iconBg: 'bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300',
      badge: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
      stepBg: 'from-indigo-600 to-blue-600',
    },
    sky: {
      cardActive: 'border-sky-500 bg-sky-50/90 dark:bg-sky-950/50 ring-2 ring-sky-500/20 shadow-md',
      iconBg: 'bg-sky-100 dark:bg-sky-900/70 text-sky-700 dark:text-sky-300',
      badge: 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
      stepBg: 'from-sky-600 to-cyan-600',
    },
    rose: {
      cardActive: 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/50 ring-2 ring-rose-500/20 shadow-md',
      iconBg: 'bg-rose-100 dark:bg-rose-900/70 text-rose-700 dark:text-rose-300',
      badge: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      stepBg: 'from-rose-600 to-pink-600',
    },
    violet: {
      cardActive: 'border-violet-500 bg-violet-50/90 dark:bg-violet-950/50 ring-2 ring-violet-500/20 shadow-md',
      iconBg: 'bg-violet-100 dark:bg-violet-900/70 text-violet-700 dark:text-violet-300',
      badge: 'bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300 border-violet-200 dark:border-violet-800',
      stepBg: 'from-violet-600 to-indigo-600',
    },
    amber: {
      cardActive: 'border-amber-500 bg-amber-50/90 dark:bg-amber-950/50 ring-2 ring-amber-500/20 shadow-md',
      iconBg: 'bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300',
      badge: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      stepBg: 'from-amber-600 to-orange-600',
    },
  };
  const cfg = map[color];
  return {
    ...cfg,
    cardClass: isActive
      ? cfg.cardActive
      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-300 dark:hover:border-teal-700 hover:shadow-sm',
  };
}

export default function StudentHelpCenterPage() {
  const { currentUser } = useAuth();
  const isAuthenticated = Boolean(currentUser);

  const [activeTab, setActiveTab] = useState<ActiveTabId>('borrow-request');
  const [searchQuery, setSearchQuery] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('ทั้งหมด');
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({ 'faq-1': true, 'faq-5': true });
  const [lightboxFigure, setLightboxFigure] = useState<ManualFigure | null>(null);

  useEffect(() => {
    if (!lightboxFigure) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxFigure(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxFigure]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchMissionHits = useMemo(() => {
    if (!normalizedQuery) return [];
    return MANUAL_MISSIONS.filter((m) => {
      const hay = [
        m.title,
        m.shortTitle,
        m.cardSummary,
        m.summary,
        ...m.keywords,
        ...m.steps.map((s) => `${s.title} ${s.description}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const filteredFaqs = useMemo(() => {
    return MANUAL_FAQS.filter((faq) => {
      const matchesCat = normalizedQuery ? true : faqCategory === 'ทั้งหมด' || faq.category === faqCategory;
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      return `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(normalizedQuery);
    });
  }, [faqCategory, normalizedQuery]);

  const selectedMission = useMemo(
    () => MANUAL_MISSIONS.find((m) => m.id === activeTab) || null,
    [activeTab]
  );

  const currentCoreIdx = CORE_MISSIONS.findIndex((m) => m.id === activeTab);
  const prevMission = currentCoreIdx > 0 ? CORE_MISSIONS[currentCoreIdx - 1] : null;
  const nextMission =
    currentCoreIdx >= 0 && currentCoreIdx < CORE_MISSIONS.length - 1
      ? CORE_MISSIONS[currentCoreIdx + 1]
      : null;

  const selectTabAndScroll = (tabId: ActiveTabId) => {
    setActiveTab(tabId);
    setSearchQuery('');
    if (typeof document !== 'undefined') {
      const el = document.getElementById('help-reader-panel');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getCalloutStyles = (type: 'warning' | 'tip' | 'info' | 'safety') => {
    if (type === 'safety' || type === 'warning') {
      return {
        wrap: 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/70 text-rose-950 dark:text-rose-100',
        iconWrap: 'bg-rose-100 dark:bg-rose-900/70 text-rose-700 dark:text-rose-300',
        icon: type === 'safety' ? ShieldAlert : AlertTriangle,
      };
    }
    if (type === 'tip') {
      return {
        wrap: 'bg-teal-50/90 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/70 text-teal-950 dark:text-teal-100',
        iconWrap: 'bg-teal-100 dark:bg-teal-900/70 text-teal-700 dark:text-teal-300',
        icon: Lightbulb,
      };
    }
    return {
      wrap: 'bg-sky-50/90 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900/70 text-sky-950 dark:text-sky-100',
      iconWrap: 'bg-sky-100 dark:bg-sky-900/70 text-sky-700 dark:text-sky-300',
      icon: Info,
    };
  };

  const mainContent = (
    <div className="space-y-6">
      {/* Compact, Airy Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-700 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900 text-white p-5 sm:p-7 shadow-lg border border-teal-500/30 dark:border-teal-800/60">
        <div className="absolute -right-14 -top-14 w-64 h-64 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>คู่มือการใช้งานสำหรับนิสิตพยาบาล • รุ่น v{MANUAL_VERSION}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              วันนี้คุณต้องการทำอะไรในระบบ KUNurse+Lab?
            </h1>
            <p className="text-teal-50/95 text-xs sm:text-sm leading-relaxed">
              เลือกหัวข้องานที่ใช้บ่อยด้านล่างเพื่อดูขั้นตอนสั้นๆ พร้อมภาพชี้จุดชัดเจน หรือพิมพ์ค้นหาสิ่งที่ต้องการได้ทันที
            </p>

            {/* Instant Search Bar */}
            <div className="pt-1.5 max-w-xl">
              <div className="relative">
                <Search className="w-4 h-4 text-teal-700 dark:text-teal-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="พิมพ์ค้นหา เช่น ยืมอุปกรณ์, กลุ่มย่อย, จองห้อง, QR Code, ลืมรหัสผ่าน..."
                  className="w-full rounded-2xl bg-white dark:bg-slate-900/95 text-slate-900 dark:text-white placeholder:text-slate-400 pl-10 pr-10 py-3 text-sm font-medium shadow-md border border-white/40 dark:border-teal-700/60 focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                    aria-label="ล้างคำค้นหา"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 2 Clean PDF Download Pills */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:w-72">
            <a
              href={MANUAL_DOWNLOADS.quickStartPdf.href}
              download={MANUAL_DOWNLOADS.quickStartPdf.filename}
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 hover:bg-white text-amber-950 border border-amber-200 shadow-md transition"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold truncate">ฉบับย่อพกพา 5 หน้า (PDF)</div>
                <div className="text-[11px] text-amber-800/80 truncate">อ่านไวบนมือถือ / ส่งเข้า LINE</div>
              </div>
              <Download className="w-4 h-4 text-amber-700 shrink-0 group-hover:translate-y-0.5 transition-transform" />
            </a>

            <a
              href={MANUAL_DOWNLOADS.completePdf.href}
              download={MANUAL_DOWNLOADS.completePdf.filename}
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 hover:bg-white text-slate-900 border border-white/50 shadow-md transition"
            >
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold truncate">คู่มือฉบับสมบูรณ์ (PDF)</div>
                <div className="text-[11px] text-slate-500 truncate">ฟอนต์ TH Sarabun New 16 pt</div>
              </div>
              <Download className="w-4 h-4 text-teal-600 shrink-0 group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </section>

      {/* Search Results View OR Task-First Mission Picker + Focused Reader */}
      {normalizedQuery ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              ผลการค้นหาสำหรับ &ldquo;{searchQuery}&rdquo; ({searchMissionHits.length} หัวข้อ • {filteredFaqs.length} คำถาม)
            </h2>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              กลับหน้าเลือกหัวข้อ
            </button>
          </div>

          {searchMissionHits.length === 0 && filteredFaqs.length === 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate-800 dark:text-white">
                ไม่พบหัวข้อที่ตรงกับคำค้นหา
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ลองใช้คำสั้นลง เช่น ยืม, เบิก, ตะกร้า, Sec, จองห้อง, QR Code หรือ ลืมรหัสผ่าน
              </p>
            </div>
          )}

          {searchMissionHits.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {searchMissionHits.map((m) => {
                const IconComp = getMissionIcon(m.id);
                const styles = getAccentClasses(m.accentColor, false);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => selectTabAndScroll(m.id)}
                    className="text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 shadow-xs transition flex items-start gap-3.5 cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBg}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[11px] font-bold text-teal-700 dark:text-teal-400">{m.badge}</span>
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{m.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{m.cardSummary}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          )}

          {filteredFaqs.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                คำถามที่พบบ่อยที่เกี่ยวข้อง ({filteredFaqs.length})
              </div>
              {filteredFaqs.map((faq) => (
                <div key={faq.id} className="p-5 space-y-1.5">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{faq.question}</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* 5 Core Frequent Missions Grid */}
          <section className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                5 หัวข้อหลักที่นิสิตใช้งานบ่อยที่สุด (แตะเพื่อเลือกอ่านทีละเรื่อง)
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('summary')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    activeTab === 'summary'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                  }`}
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>แผนภาพสรุป 1 หน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(EXTRA_MISSION.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    activeTab === EXTRA_MISSION.id
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>เพิ่มเติม &amp; ความปลอดภัย</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('faq')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    activeTab === 'faq'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>คำถามที่พบบ่อย ({MANUAL_FAQS.length})</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
              {CORE_MISSIONS.map((m) => {
                const isActive = activeTab === m.id;
                const IconComp = getMissionIcon(m.id);
                const styles = getAccentClasses(m.accentColor, isActive);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveTab(m.id)}
                    className={`text-left p-3 sm:p-4 rounded-2xl border transition flex flex-col justify-between gap-2 cursor-pointer min-w-0 ${styles.cardClass}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBg}`}>
                        <IconComp className="w-4 h-4" />
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border shrink-0 ${styles.badge}`}>
                        หัวข้อที่ {m.order}
                      </span>
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                        {m.shortTitle}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {m.cardSummary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Focused Single-Topic Reader Panel */}
          <section id="help-reader-panel" className="scroll-mt-20">
            {/* TAB A: 1-PAGE SUMMARY FLOWCHART */}
            {activeTab === 'summary' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="inline-block text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 mb-1">
                      ภาพรวมในหน้าเดียว
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                      แผนภาพสรุป 5 หัวข้อหลักสำหรับนิสิต
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      คลิกที่ภาพเพื่อขยายใหญ่เต็มหน้าจอ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxFigure(SUMMARY_FLOW_FIGURE)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-xs font-bold cursor-pointer self-start"
                  >
                    <ZoomIn className="w-4 h-4" />
                    <span>ขยายเต็มหน้าจอ</span>
                  </button>
                </div>
                <div className="p-4 sm:p-6 bg-slate-50/70 dark:bg-slate-950/50">
                  <button
                    type="button"
                    onClick={() => setLightboxFigure(SUMMARY_FLOW_FIGURE)}
                    className="block w-full cursor-zoom-in"
                  >
                    <img
                      src={SUMMARY_FLOW_FIGURE.src}
                      alt={SUMMARY_FLOW_FIGURE.alt}
                      className="w-full max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* TAB B: INTERACTIVE FAQ ACCORDION */}
            {activeTab === 'faq' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                      คำถามที่พบบ่อยสำหรับนิสิต (FAQ)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      รวมคำตอบสั้นกระชับสำหรับปัญหาที่นิสิตพบบ่อยที่สุด
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {FAQ_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFaqCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                          faqCategory === cat
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredFaqs.map((faq) => {
                    const isOpen = Boolean(openFaqIds[faq.id]);
                    return (
                      <div key={faq.id}>
                        <button
                          type="button"
                          onClick={() => toggleFaq(faq.id)}
                          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition cursor-pointer"
                          aria-expanded={isOpen}
                        >
                          <div className="space-y-1">
                            <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {faq.category}
                            </span>
                            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                              {faq.question}
                            </p>
                          </div>
                          <span className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center shrink-0">
                            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-5 pt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50/40 dark:bg-slate-800/20">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB C: SINGLE MISSION READER */}
            {selectedMission && (() => {
              const styles = getAccentClasses(selectedMission.accentColor, true);
              const IconComp = getMissionIcon(selectedMission.id);
              return (
                <article className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                  {/* Mission Title Bar */}
                  <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-slate-50 via-white to-teal-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/30 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${styles.iconBg}`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${styles.badge}`}>
                            {selectedMission.badge}
                          </span>
                          {selectedMission.isUpdated && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                              <Sparkles className="w-3 h-3" /> อัปเดตใหม่ v{MANUAL_VERSION}
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                          {selectedMission.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {selectedMission.subtitle}
                        </p>
                      </div>
                    </div>

                    {selectedMission.routeHref && isAuthenticated && (
                      <Link
                        href={selectedMission.routeHref}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm transition self-start sm:self-center"
                      >
                        <span>{selectedMission.routeLabel || 'เปิดเมนูนี้'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>

                  {/* Mission Body */}
                  <div className="p-5 sm:p-7 space-y-7">
                    {/* Concise Overview */}
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed max-w-4xl">
                      {selectedMission.summary}
                    </p>

                    {/* Clean Numbered Steps (Spacious 2-Column Cards) */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        ขั้นตอนการใช้งาน ({selectedMission.steps.length} ขั้นตอน)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedMission.steps.map((step) => (
                          <div
                            key={`${selectedMission.id}-${step.num}`}
                            className="rounded-2xl p-4 sm:p-5 bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 flex items-start gap-4"
                          >
                            <div
                              className={`w-9 h-9 rounded-xl bg-gradient-to-br ${styles.stepBg} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm`}
                            >
                              {step.num}
                            </div>
                            <div className="space-y-1.5 min-w-0">
                              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                                {step.title}
                              </h4>
                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {step.description}
                              </p>
                              {step.highlight && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-0.5 rounded-md border border-rose-200 dark:border-rose-800 mt-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> {step.highlight}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Callouts (Safety / Tips / Info) */}
                    {selectedMission.callouts && selectedMission.callouts.length > 0 && (
                      <div className="space-y-3">
                        {selectedMission.callouts.map((c, idx) => {
                          const st = getCalloutStyles(c.type);
                          const CIcon = st.icon;
                          return (
                            <div key={idx} className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 ${st.wrap}`}>
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${st.iconWrap}`}>
                                <CIcon className="w-4 h-4" />
                              </div>
                              <div className="space-y-1.5 text-xs sm:text-sm">
                                <h4 className="font-extrabold">{c.title}</h4>
                                <ul className="space-y-1 list-disc list-inside leading-relaxed">
                                  {c.items.map((item, i) => (
                                    <li key={i}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Large Zoom-Cropped Screenshots */}
                    {selectedMission.figures.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-black text-slate-900 dark:text-white">
                            ภาพตัวอย่างหน้าจอจริง (คลิกที่ภาพเพื่อขยายใหญ่)
                          </h3>
                        </div>
                        <div
                          className={`grid gap-5 ${
                            selectedMission.figures.length === 1
                              ? 'grid-cols-1 max-w-4xl'
                              : 'grid-cols-1 xl:grid-cols-2'
                          }`}
                        >
                          {selectedMission.figures.map((fig) => (
                            <figure
                              key={fig.src}
                              className="group rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden shadow-xs flex flex-col"
                            >
                              <button
                                type="button"
                                onClick={() => setLightboxFigure(fig)}
                                className="relative flex-1 bg-slate-100/70 dark:bg-slate-950 p-3 cursor-zoom-in flex items-center justify-center"
                              >
                                <img
                                  src={fig.src}
                                  alt={fig.alt}
                                  loading="lazy"
                                  className={`mx-auto rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-transform duration-200 group-hover:scale-[1.01] ${
                                    fig.viewType === 'mobile' ? 'max-h-[430px] w-auto' : 'w-full h-auto'
                                  }`}
                                />
                                <span className="absolute top-5 right-5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-bold opacity-90 group-hover:opacity-100 transition">
                                  <ZoomIn className="w-3.5 h-3.5" />
                                  <span>ขยายภาพ</span>
                                </span>
                              </button>
                              <figcaption className="px-4 py-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                                {fig.caption}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Prev / Next Guided Mission Footer */}
                    {selectedMission.group === 'core' && (
                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        {prevMission ? (
                          <button
                            type="button"
                            onClick={() => selectTabAndScroll(prevMission.id)}
                            className="inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold transition cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4 shrink-0" />
                            <span className="truncate">ก่อนหน้า: {prevMission.shortTitle}</span>
                          </button>
                        ) : (
                          <span className="hidden sm:inline" />
                        )}

                        {nextMission ? (
                          <button
                            type="button"
                            onClick={() => selectTabAndScroll(nextMission.id)}
                            className="inline-flex items-center justify-center sm:justify-end gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
                          >
                            <span className="truncate">ถัดไป: {nextMission.shortTitle}</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => selectTabAndScroll('faq')}
                            className="inline-flex items-center justify-center sm:justify-end gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
                          >
                            <span className="truncate">ดูคำถามที่พบบ่อย (FAQ)</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })()}
          </section>
        </>
      )}

      {/* Image Zoom Lightbox Modal */}
      {lightboxFigure && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightboxFigure(null)}
        >
          <div
            className="relative max-w-6xl w-full max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                {lightboxFigure.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxFigure(null)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-100 hover:text-rose-700 transition cursor-pointer shrink-0"
                aria-label="ปิดหน้าต่างขยายภาพ"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3 sm:p-5 bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
              <img
                src={lightboxFigure.src}
                alt={lightboxFigure.alt}
                className="max-w-full max-h-[76vh] w-auto h-auto rounded-xl shadow-lg border border-slate-200 dark:border-slate-800"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isAuthenticated) {
    return mainContent;
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 h-16 px-3 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shadow-xs">
        <Link href="/login" className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-teal-500/20">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-black tracking-tight flex items-center gap-0.5 truncate">
              <span>KUNurse</span>
              <span className="text-teal-500">+</span>
              <span>Lab</span>
              <span className="hidden sm:inline text-xs font-semibold text-slate-400 ml-1.5 pl-2 border-l border-slate-200 dark:border-slate-700">
                คู่มือการใช้งานสำหรับนิสิต
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <ThemeToggle />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm transition whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 hidden sm:inline" />
            <LogIn className="w-3.5 h-3.5 sm:hidden" />
            <span className="sm:hidden">เข้าสู่ระบบ</span>
            <span className="hidden sm:inline">กลับหน้าเข้าสู่ระบบ</span>
          </Link>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 md:px-8 py-5 sm:py-7">
        {mainContent}
      </div>

      <div className="px-4 pb-6">
        <PlatformCopyrightFooter />
      </div>
    </div>
  );
}
