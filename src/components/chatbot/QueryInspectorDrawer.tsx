'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Database,
  ShieldCheck,
  AlertTriangle,
  Wrench,
} from 'lucide-react';
import { QueryTraceItem } from '@/types/chatbot';

interface QueryInspectorDrawerProps {
  traces?: QueryTraceItem[];
}

export default function QueryInspectorDrawer({ traces }: QueryInspectorDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  if (!traces || traces.length === 0) return null;

  const totalMs = traces.reduce((sum, t) => sum + (t.durationMs || 0), 0);
  const hasSql = traces.some((t) => Boolean(t.sql));
  const hasRepaired = traces.some((t) => t.status === 'repaired');

  const handleCopy = (sql: string, idx: number) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(sql).catch(() => {});
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    }
  };

  return (
    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/70">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 transition cursor-pointer py-0.5"
      >
        <span className="inline-flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>
            ตรวจสอบแหล่งข้อมูล / Query ({traces.length} รายการ • {totalMs} ms)
          </span>
          {hasSql && (
            <span className="px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/70 text-[9px] font-bold">
              SQL
            </span>
          )}
          {hasRepaired && (
            <span className="px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/70 text-[9px] font-bold">
              แก้ไขอัตโนมัติ
            </span>
          )}
        </span>
        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {isOpen && (
        <div className="mt-2 space-y-2">
          {traces.map((t, idx) => {
            const statusBadge =
              t.status === 'ok' ? (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold">
                  <ShieldCheck className="w-2.5 h-2.5" /> สำเร็จ
                </span>
              ) : t.status === 'repaired' ? (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[9px] font-bold">
                  <Wrench className="w-2.5 h-2.5" /> แก้ SQL สำเร็จ
                </span>
              ) : t.status === 'denied' ? (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[9px] font-bold">
                  <AlertTriangle className="w-2.5 h-2.5" /> ปฏิเสธสิทธิ์
                </span>
              ) : hasRepaired ? (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[9px] font-bold">
                  <Wrench className="w-2.5 h-2.5" /> รอบแรก (AI แก้ต่อแล้ว)
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[9px] font-bold">
                  <AlertTriangle className="w-2.5 h-2.5" /> ผิดพลาด
                </span>
              );

            return (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700/80 text-[11px] space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-slate-800 dark:text-slate-100">{t.label}</span>
                    {t.rbacTier && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[9px] font-mono">
                        RBAC:{t.rbacTier}
                      </span>
                    )}
                    {statusBadge}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {typeof t.rowCount === 'number' ? `${t.rowCount} แถว • ` : ''}
                    {t.durationMs ?? 0} ms
                  </span>
                </div>

                {t.intentSummary && (
                  <p className="text-[10px] text-slate-600 dark:text-slate-300">{t.intentSummary}</p>
                )}

                {t.error && (
                  <p className="text-[10px] text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-950/40 px-2 py-1 rounded-md">
                    {t.error}
                  </p>
                )}

                {t.sql && (
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => handleCopy(t.sql!, idx)}
                      title="คัดลอก SQL"
                      className="absolute top-1.5 right-1.5 p-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[9px] cursor-pointer transition"
                    >
                      {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                    <pre className="p-2.5 pr-8 rounded-lg bg-slate-900 text-emerald-300 font-mono text-[10px] overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                      {t.sql}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
