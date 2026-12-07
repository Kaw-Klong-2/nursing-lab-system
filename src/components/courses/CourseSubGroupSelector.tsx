'use client';

import React from 'react';
import { Layers, Users } from 'lucide-react';

export interface CourseSubGroupOption {
  id: string;
  name: string;
  code?: string | null;
  groupType?: string;
  instructorName?: string | null;
  isActive?: boolean;
}

export interface CourseWithSubGroups {
  id: string;
  code?: string;
  name?: string;
  sections?: string[];
  subGroups?: CourseSubGroupOption[];
}

interface CourseSubGroupSelectorProps {
  course?: CourseWithSubGroups | null;
  courseSubGroupId: string;
  sectionLabel: string;
  onSubGroupChange: (subGroupId: string, matchedSubGroup?: CourseSubGroupOption | null) => void;
  onSectionChange: (sectionLabel: string) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Shared dropdown selector for Course Sub-Group / Lab Topic & Section (Sec)
 * - Auto-hides when selected course has neither active subGroups nor sections configured
 * - Always optional: blank defaults to "ส่วนกลางรายวิชา (ไม่ระบุกลุ่มย่อย)"
 */
export default function CourseSubGroupSelector({
  course,
  courseSubGroupId,
  sectionLabel,
  onSubGroupChange,
  onSectionChange,
  compact = false,
  className = '',
}: CourseSubGroupSelectorProps) {
  if (!course) return null;

  const activeSubGroups = (course.subGroups || []).filter((sg) => sg.isActive !== false);
  const sections = (course.sections || []).filter((s) => Boolean(s && s.trim()));

  if (activeSubGroups.length === 0 && sections.length === 0) {
    return null;
  }

  return (
    <div
      className={`rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 space-y-3'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200">
          <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>ระบุหัวข้อแล็บ / กลุ่มย่อย และหมู่เรียน (ไม่บังคับ)</span>
        </div>
        <span className="text-[10px] text-indigo-600/90 dark:text-indigo-300/80">
          หากเว้นว่าง ระบบจะจัดเป็น &quot;ส่วนกลางรายวิชา&quot;
        </span>
      </div>

      <div
        className={`grid grid-cols-1 ${
          activeSubGroups.length > 0 && sections.length > 0 ? 'sm:grid-cols-2' : ''
        } gap-3`}
      >
        {activeSubGroups.length > 0 && (
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              หัวข้อแล็บ / กลุ่มย่อย
            </label>
            <select
              value={courseSubGroupId}
              onChange={(e) => {
                const val = e.target.value;
                const matched = activeSubGroups.find((sg) => sg.id === val) || null;
                onSubGroupChange(val, matched);
              }}
              className="w-full text-xs p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-700/70 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- ส่วนกลางรายวิชา (ไม่ระบุกลุ่มย่อย) --</option>
              {activeSubGroups.map((sg) => (
                <option key={sg.id} value={sg.id}>
                  {sg.code ? `[${sg.code}] ` : ''}
                  {sg.name}
                  {sg.instructorName ? ` (${sg.instructorName})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {sections.length > 0 && (
          <div>
            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <Users className="w-3 h-3 text-indigo-500" />
              <span>หมู่เรียน / Sec</span>
            </label>
            <select
              value={sectionLabel}
              onChange={(e) => onSectionChange(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-700/70 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- ทุกหมู่เรียน / ไม่ระบุ Sec --</option>
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
              {sectionLabel && !sections.includes(sectionLabel) && (
                <option value={sectionLabel}>{sectionLabel} (เดิม)</option>
              )}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
