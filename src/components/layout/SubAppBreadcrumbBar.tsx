'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  ChevronRight,
  ArrowLeft,
  ArrowLeftRight,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import {
  SUB_APPS,
  SubAppConfig,
  SubAppId,
  getSubAppsForUser,
  detectSubAppFromPathname,
} from '@/lib/sub-apps';
import AppLauncherModal from '@/components/layout/AppLauncherModal';

interface NavHistoryEntry {
  url: string;
  pathname: string;
  title: string;
}

const NAV_HISTORY_STORAGE_KEY = 'kunurse_inapp_nav_history_v1';
const MAX_NAV_HISTORY = 30;

function getFallbackParentRoute(pathname: string): { url: string; title: string } {
  if (pathname === '/borrow/request') return { url: '/borrow', title: 'ยืม-คืนครุภัณฑ์' };
  if (pathname === '/practice/book') return { url: '/practice', title: 'จองห้องฝึกปฏิบัติการ' };
  if (pathname === '/maintenance/report') return { url: '/maintenance', title: 'ซ่อมบำรุงและตรวจเช็กครุภัณฑ์' };
  if (pathname.startsWith('/admin/sandbox/')) return { url: '/admin/sandbox', title: 'ศูนย์ทดลองระบบ (Sandbox)' };
  if (pathname.startsWith('/admin/')) return { url: '/admin', title: 'ศูนย์ผู้ดูแลระบบ' };
  if (pathname.startsWith('/storage/')) return { url: '/inventory', title: 'คลังพัสดุและครุภัณฑ์' };
  return { url: '/', title: 'หน้าหลัก' };
}

function readNavHistory(): NavHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(NAV_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeNavHistory(entries: NavHistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      NAV_HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(-MAX_NAV_HISTORY))
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export default function SubAppBreadcrumbBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isTeacher, isOfficer, isAdmin, isApprover, isExecutive } = useAuth();
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [previousEntry, setPreviousEntry] = useState<NavHistoryEntry | null>(null);
  const isGoingBackRef = useRef(false);

  // If on login or public verify/asset/storage pages, don't show breadcrumb bar
  const isLoginPage = pathname === '/login';
  const isPublicPage =
    pathname?.startsWith('/asset/') ||
    pathname?.startsWith('/consumable/') ||
    pathname?.startsWith('/storage/public') ||
    pathname?.startsWith('/verify');

  // Get accessible sub-apps for current user role (safe when currentUser is null)
  const accessibleApps = currentUser
    ? getSubAppsForUser(currentUser.role, {
        isTeacher,
        isOfficer,
        isAdmin,
        isApprover,
        isExecutive,
      })
    : [];

  // Detect current sub-app
  const detectedAppId = detectSubAppFromPathname(pathname);
  const activeSubApp = detectedAppId ? accessibleApps.find((a) => a.id === detectedAppId) || SUB_APPS[detectedAppId] : null;

  // Find active item within current sub-app
  const activeItem = activeSubApp?.items.find(
    (item) => pathname === item.href || (item.href !== '/' && item.href !== '/admin' && pathname.startsWith(item.href)) || (item.href === '/admin' && pathname === '/admin')
  );

  // Dynamic route fallback labels
  const getPageTitle = () => {
    if (pathname === '/practice/book') return 'จองรอบฝึกปฏิบัติการ';
    if (pathname === '/borrow/request') return 'ยื่นคำขอยืมครุภัณฑ์ & เบิกวัสดุ';
    if (pathname === '/maintenance/report') return 'เปิดใบแจ้งซ่อมครุภัณฑ์';
    if (pathname === '/admin/procurement') return 'จัดซื้อวัสดุ & คลัง TOR';
    if (activeItem) return activeItem.label;
    if (pathname === '/') return 'หน้าหลัก';
    if (pathname.startsWith('/asset/')) return 'รายละเอียดข้อมูลครุภัณฑ์';
    if (pathname.startsWith('/consumable/')) return 'รายละเอียดเวชภัณฑ์สิ้นเปลือง';
    if (pathname.startsWith('/storage/')) return 'แผนผังสถานที่จัดเก็บ & ตู้พัสดุ';
    if (pathname.startsWith('/users/')) return 'จัดการบัญชีผู้ใช้งาน';
    if (pathname.startsWith('/settings/')) return 'ตั้งค่าระบบ';
    return 'หน้าทำงาน';
  };

  const currentPageTitle = getPageTitle();

  // Track safe deduplicated in-app navigation history (skip /login & public pages; reset on Home `/`)
  useEffect(() => {
    if (!pathname || isLoginPage || isPublicPage || !currentUser) return;

    const search = typeof window !== 'undefined' ? window.location.search || '' : '';
    const currentUrl = `${pathname}${search}`;

    // Reset history stack cleanly whenever landing on Home `/`
    if (pathname === '/') {
      isGoingBackRef.current = false;
      const homeEntry: NavHistoryEntry = { url: '/', pathname: '/', title: 'หน้าหลัก' };
      writeNavHistory([homeEntry]);
      setPreviousEntry(null);
      return;
    }

    const stack = readNavHistory().filter((e) => e.pathname !== '/login');

    if (isGoingBackRef.current) {
      isGoingBackRef.current = false;
      const top = stack[stack.length - 1];
      if (!top || top.pathname !== pathname) {
        const deduped = stack.filter((e) => e.pathname !== pathname);
        deduped.push({ url: currentUrl, pathname, title: currentPageTitle });
        const trimmed = deduped.slice(-MAX_NAV_HISTORY);
        writeNavHistory(trimmed);
        setPreviousEntry(trimmed.length >= 2 ? trimmed[trimmed.length - 2] : null);
      } else {
        setPreviousEntry(stack.length >= 2 ? stack[stack.length - 2] : null);
      }
      return;
    }

    // Deduplicated Move-to-Top: prevent A ↔ B ping-pong loops when toggling between pages
    const deduped = stack.filter((e) => e.pathname !== pathname);
    deduped.push({ url: currentUrl, pathname, title: currentPageTitle });

    const trimmed = deduped.slice(-MAX_NAV_HISTORY);
    writeNavHistory(trimmed);
    setPreviousEntry(trimmed.length >= 2 ? trimmed[trimmed.length - 2] : null);
  }, [pathname, currentPageTitle, isLoginPage, isPublicPage, currentUser]);

  if (isLoginPage || isPublicPage || !currentUser) {
    return null;
  }

  const isHome = pathname === '/';
  const fallbackParent = getFallbackParentRoute(pathname);
  const backTargetTitle = previousEntry ? previousEntry.title : fallbackParent.title;

  const handleGoBack = () => {
    const stack = readNavHistory().filter((e) => e.pathname !== '/login');
    if (stack.length >= 2) {
      stack.pop(); // Remove current page
      const target = stack[stack.length - 1];
      writeNavHistory(stack);
      setPreviousEntry(stack.length >= 2 ? stack[stack.length - 2] : null);
      isGoingBackRef.current = true;
      router.push(target.url);
      return;
    }

    // Direct entry / empty history fallback -> parent route or home
    isGoingBackRef.current = true;
    router.push(fallbackParent.url);
  };

  return (
    <>
      {/* 
        Breadcrumb Bar: 
        - Desktop/Tablet (sm:block): Full trail with back button, sub-app, page title & launcher button
        - Mobile (hidden on sm): Minimal single-line compact pill, saving vertical space
      */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Mobile View (sm:hidden): Compact Single Line */}
          <div className="flex sm:hidden items-center gap-1 min-w-0 text-xs flex-1">
            {!isHome && (
              <button
                type="button"
                onClick={handleGoBack}
                className="p-1 text-slate-600 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95 shrink-0 cursor-pointer"
                aria-label="ย้อนกลับ"
                title={`ย้อนกลับไป: ${backTargetTitle}`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}

            <Link
              href="/"
              className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
              title="หน้าหลัก"
            >
              <Home className="w-3.5 h-3.5" />
            </Link>

            {activeSubApp && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />
                <button
                  type="button"
                  onClick={() => setIsLauncherOpen(true)}
                  className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300 shrink-0 hover:text-teal-600 dark:hover:text-teal-400"
                >
                  <span className="text-xs">{activeSubApp.emoji}</span>
                  <span className="truncate max-w-[100px]">{activeSubApp.shortName}</span>
                </button>
              </>
            )}

            {!isHome && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white truncate">
                  {currentPageTitle}
                </span>
              </>
            )}
          </div>

          {/* Desktop/Tablet View (hidden on mobile, sm:flex): Full Trail */}
          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0 flex-wrap">
            {/* 0. Safe In-App Back Button (Hidden on Home) */}
            {!isHome && (
              <>
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-300 transition active:scale-95 cursor-pointer shrink-0"
                  title={`ย้อนกลับไป: ${backTargetTitle}`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>ย้อนกลับ</span>
                </button>
                <span className="h-4 w-px bg-slate-200 dark:bg-slate-700/80 shrink-0" aria-hidden="true" />
              </>
            )}

            {/* 1. Home Hub Link */}
            <Link
              href="/"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white shrink-0 ${
                isHome ? 'font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60' : ''
              }`}
              title="กลับสู่หน้าภาพรวมหลัก (Home Hub)"
            >
              <Home className="w-3.5 h-3.5" />
              <span>หน้าหลัก</span>
            </Link>

            {/* 2. Sub-App Identity (If inside a Sub-App) */}
            {activeSubApp && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                <button
                  type="button"
                  onClick={() => setIsLauncherOpen(true)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-600 dark:hover:text-teal-400 transition cursor-pointer shrink-0"
                  title="คลิกเพื่อสลับแอปพลิเคชัน"
                >
                  <span className="text-sm shrink-0">{activeSubApp.emoji}</span>
                  <span>{activeSubApp.shortName}</span>
                </button>
              </>
            )}

            {/* 3. Current Page / Action Label */}
            {!isHome && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[260px] md:max-w-none">
                  {currentPageTitle}
                </span>
              </>
            )}
          </nav>

          {/* Right Side: Quick Sub-App Switcher Pill & Sibling Tabs */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Sibling Page Pills for Current Sub-App (Horizontal Quick Nav) */}
            {activeSubApp && activeSubApp.items.length > 1 && (
              <div className="hidden lg:flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
                {activeSubApp.items.slice(0, 4).map((it) => {
                  const isCurrent = pathname === it.href;
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition ${
                        isCurrent
                          ? 'bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 font-bold border border-teal-200 dark:border-teal-800'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {it.label}
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Quick Switch Sub-App Button (Desktop only, mobile uses bottom menu) */}
            <button
              type="button"
              onClick={() => setIsLauncherOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 shadow-2xs transition active:scale-95 cursor-pointer"
              title="เปิดศูนย์รวมแอปพลิเคชันเพื่อสลับระบบงาน"
            >
              <ArrowLeftRight className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>สลับระบบ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Embedded Sub-Apps Launcher Modal */}
      <AppLauncherModal
        isOpen={isLauncherOpen}
        onClose={() => setIsLauncherOpen(false)}
        activeSubAppId={activeSubApp?.id || null}
      />
    </>
  );
}
