'use client';

import React from 'react';
import { SYSTEM_INFO } from '@/lib/system-info';

export default function PlatformCopyrightFooter() {
  return (
    <footer
      data-platform-footer="1"
      className="max-w-7xl mx-auto mt-8 pt-4 pb-2 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 select-none print:hidden"
    >
      <p className="font-mono tracking-wide">
        &copy; {SYSTEM_INFO.copyrightYear}{' '}
        <span
          data-platform-owner="1"
          className="font-semibold text-slate-500 dark:text-slate-400"
        >
          {SYSTEM_INFO.copyrightOwner}
        </span>
        . All rights reserved.
      </p>
      <p className="text-[10px] tracking-wide">
        {SYSTEM_INFO.brandName} &bull; v{SYSTEM_INFO.version}
      </p>
    </footer>
  );
}
