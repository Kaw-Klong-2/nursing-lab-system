'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { ThemeProvider } from '@/lib/theme-context';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SubAppBreadcrumbBar from './SubAppBreadcrumbBar';
import PlatformCopyrightFooter from './PlatformCopyrightFooter';
import PlatformIntegrityGuard from './PlatformIntegrityGuard';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import QrScannerModal from '@/components/qrcode/QrScannerModal';
import SessionActivityWatcher from '@/components/auth/SessionActivityWatcher';
import ViewerModeGuard from '@/components/auth/ViewerModeGuard';
import PushNotificationManager from '@/components/notifications/PushNotificationManager';
import LabCopilotWidget from '@/components/chatbot/LabCopilotWidget';
import PostActionFeedbackModal from '@/components/feedback/PostActionFeedbackModal';
import {
  LayoutDashboard,
  Boxes,
  QrCode,
  Building2,
  Menu,
} from 'lucide-react';

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isLoading, portalHandoffNotice } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const isLoginPage = pathname === '/login';
  const isHelpPage = pathname === '/help' || pathname?.startsWith('/help/');
  const isPublicAssetPage = pathname?.startsWith('/asset/');
  const isPublicConsumablePage = pathname?.startsWith('/consumable/');
  const isPublicStoragePage = pathname?.startsWith('/storage/');
  const isResetPasswordPage = pathname?.startsWith('/reset-password');
  const isPublicRoute =
    isLoginPage ||
    isPublicAssetPage ||
    isPublicConsumablePage ||
    isPublicStoragePage ||
    isResetPasswordPage ||
    isHelpPage;

  React.useEffect(() => {
    // initializeAuth() in AuthContext keeps isLoading=true while portal-handoff executes.
    // Once isLoading=false without a session, always redirect cleanly to /login instead of trapping on a spinner.
    if (!isLoading && !currentUser && !isPublicRoute) {
      const currentParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
      const loginHint = currentParams.get('login_hint') || currentParams.get('email');

      const cleanParams = new URLSearchParams(currentParams);
      cleanParams.delete('portal_token');
      cleanParams.delete('email');
      cleanParams.delete('login_hint');
      cleanParams.delete('name');
      const cleanQuery = cleanParams.toString();
      const targetPath = pathname + (cleanQuery ? `?${cleanQuery}` : '');

      const loginParams = new URLSearchParams();
      if (targetPath && targetPath !== '/') {
        loginParams.set('redirect', targetPath);
      }
      if (loginHint) {
        loginParams.set('login_hint', loginHint);
      }
      if (portalHandoffNotice) {
        loginParams.set('sso_notice', portalHandoffNotice);
      }

      const loginQuery = loginParams.toString();
      router.replace(`/login${loginQuery ? `?${loginQuery}` : ''}`);
    }
  }, [isLoading, currentUser, isPublicRoute, pathname, router, portalHandoffNotice]);

  if (isPublicRoute && !(isHelpPage && currentUser)) {
    return (
      <>
        <main className="min-h-screen">{children}</main>
        <PlatformIntegrityGuard requireDomFooter={isLoginPage} />
      </>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <LoadingSpinner
          size="lg"
          message="กำลังเชื่อมต่อระบบห้องปฏิบัติการพยาบาล..."
          submessage="กำลังตรวจสอบสิทธิ์การเข้าใช้งาน"
        />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <LoadingSpinner
          size="lg"
          message="กำลังนำทางไปยังหน้าเข้าสู่ระบบ..."
        />
      </div>
    );
  }

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans overflow-hidden transition-colors duration-200">
      <Navbar
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={isMobileMenuOpen}
      />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          mobileOpen={isMobileMenuOpen}
          onMobileClose={() => setIsMobileMenuOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <SubAppBreadcrumbBar />
          <ViewerModeGuard />
          <main className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-8 pb-24 md:pb-8">
            <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">{children}</div>
            <PlatformCopyrightFooter />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (Thumb-friendly for Smartphones & Small Tablets) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <Link
          href="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition ${
            pathname === '/' ? 'text-teal-600 dark:text-teal-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">ภาพรวม</span>
        </Link>

        <Link
          href="/borrow"
          onClick={() => setIsMobileMenuOpen(false)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition ${
            pathname?.startsWith('/borrow') ? 'text-teal-600 dark:text-teal-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Boxes className="w-5 h-5" />
          <span className="text-[10px]">ยืม-คืน</span>
        </Link>

        {/* Floating Center QR Scan Button */}
        <button
          type="button"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsScannerOpen(true);
          }}
          className="flex flex-col items-center -mt-5 bg-gradient-to-tr from-teal-600 to-indigo-600 text-white p-3 rounded-full shadow-lg shadow-teal-600/30 border-2 border-white dark:border-slate-800 transition active:scale-95 cursor-pointer"
          title="สแกน QR Code"
        >
          <QrCode className="w-5 h-5" />
        </button>

        <Link
          href="/rooms"
          onClick={() => setIsMobileMenuOpen(false)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition ${
            pathname?.startsWith('/rooms') ? 'text-teal-600 dark:text-teal-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Building2 className="w-5 h-5" />
          <span className="text-[10px]">จองห้อง</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition cursor-pointer ${
            isMobileMenuOpen ? 'text-teal-600 dark:text-teal-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px]">แอปย่อย</span>
        </button>
      </nav>

      {/* Global QR Scanner Modal */}
      {isScannerOpen && (
        <QrScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
      )}

      {/* Global Session Activity & Idle Timeout Watcher */}
      <SessionActivityWatcher />

      {/* Web Push Notification One-time Setup Banner */}
      <PushNotificationManager />

      {/* KUNurse+ Lab AI Copilot Chatbot Widget (Only accessible for Officer / Admin in internal sandbox) */}
      {(currentUser?.role === 'ADMIN' || currentUser?.role === 'OFFICER') && (
        <LabCopilotWidget />
      )}

      {/* Global Post-Action Random Star Rating Prompt */}
      <PostActionFeedbackModal />

      {/* Runtime & DOM Integrity Guard */}
      <PlatformIntegrityGuard requireDomFooter />
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </AuthProvider>
    </ThemeProvider>
  );
}
