'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import {
  verifyOwnerToken,
  verifyPlatformIntegrity,
} from '@/lib/platform-integrity';

interface PlatformIntegrityGuardProps {
  requireDomFooter?: boolean;
}

function isElementVisuallyIntact(el: Element): boolean {
  const style = window.getComputedStyle(el);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.visibility === 'collapse'
  ) {
    return false;
  }
  const opacity = Number.parseFloat(style.opacity || '1');
  if (!Number.isNaN(opacity) && opacity < 0.2) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) {
    return false;
  }
  return true;
}

function checkDomAttribution(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return true;
  }
  if (document.hidden) return true;
  if (typeof window.matchMedia === 'function' && window.matchMedia('print').matches) {
    return true;
  }

  const footerEl = document.querySelector('[data-platform-footer="1"]');
  if (!footerEl || !footerEl.isConnected) return false;

  const ownerEl = footerEl.querySelector('[data-platform-owner="1"]');
  if (!ownerEl || !ownerEl.isConnected) return false;

  if (!verifyOwnerToken(ownerEl.textContent)) return false;

  if (!isElementVisuallyIntact(footerEl) || !isElementVisuallyIntact(ownerEl)) {
    return false;
  }

  return true;
}

export default function PlatformIntegrityGuard({
  requireDomFooter = false,
}: PlatformIntegrityGuardProps) {
  const initialCheck = verifyPlatformIntegrity();
  const [violationCode, setViolationCode] = useState<string | null>(
    initialCheck.ok ? null : initialCheck.code
  );
  const consecutiveFailuresRef = useRef(0);

  useEffect(() => {
    const core = verifyPlatformIntegrity();
    if (!core.ok) {
      setViolationCode(core.code);
      return;
    }

    if (!requireDomFooter) {
      consecutiveFailuresRef.current = 0;
      return;
    }

    let isDisposed = false;
    let recheckTimer: ReturnType<typeof setTimeout> | null = null;

    const evaluateDom = () => {
      if (isDisposed) return;

      const latestCore = verifyPlatformIntegrity();
      if (!latestCore.ok) {
        setViolationCode(latestCore.code);
        return;
      }

      if (checkDomAttribution()) {
        consecutiveFailuresRef.current = 0;
        return;
      }

      consecutiveFailuresRef.current += 1;
      if (consecutiveFailuresRef.current >= 2) {
        setViolationCode('ERR-INT-03');
        return;
      }

      // Confirm once more after 600ms to avoid false positives during route transitions
      if (recheckTimer) clearTimeout(recheckTimer);
      recheckTimer = setTimeout(() => {
        if (isDisposed) return;
        if (!checkDomAttribution()) {
          setViolationCode('ERR-INT-03');
        } else {
          consecutiveFailuresRef.current = 0;
        }
      }, 600);
    };

    const initialTimer = setTimeout(evaluateDom, 800);
    const intervalId = setInterval(evaluateDom, 5000);

    const observer = new MutationObserver(() => {
      if (recheckTimer) clearTimeout(recheckTimer);
      recheckTimer = setTimeout(evaluateDom, 350);
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['style', 'class', 'hidden', 'data-platform-footer', 'data-platform-owner'],
      });
    }

    return () => {
      isDisposed = true;
      clearTimeout(initialTimer);
      clearInterval(intervalId);
      if (recheckTimer) clearTimeout(recheckTimer);
      observer.disconnect();
    };
  }, [requireDomFooter]);

  if (!violationCode) {
    return null;
  }

  return (
    <div
      role="alert"
      className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-6 text-slate-100"
    >
      <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-rose-500/30 shadow-2xl p-7 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold tracking-tight text-white">
            System Integrity Verification Failed
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            ไม่สามารถยืนยันความสมบูรณ์ขององค์ประกอบระบบได้ ระบบจึงระงับการแสดงผลชั่วคราวโดยไม่กระทบข้อมูลในฐานข้อมูล กรุณาติดต่อผู้ดูแลระบบ
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 font-mono text-[11px] text-rose-300">
          <span>Reference:</span>
          <span className="font-bold">{violationCode}</span>
        </div>
      </div>
    </div>
  );
}
