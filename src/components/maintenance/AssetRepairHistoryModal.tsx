'use client';

import React, { useMemo } from 'react';
import {
  Calendar,
  Cloud,
  Coins,
  Eye,
  History,
  Paperclip,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import {
  MaintenanceAttachment,
  normalizeMaintenanceAttachments,
} from '@/lib/maintenance-attachments';
import {
  MaintenanceLogRecord,
  getRepairStatusLabel,
  getServiceTypeLabel,
} from '@/lib/maintenance-records';

interface AssetRepairHistoryModalProps {
  asset: any;
  logs: MaintenanceLogRecord[];
  canManage: boolean;
  onClose: () => void;
  onSelectRecord: (record: MaintenanceLogRecord) => void;
  onCreateNewForAsset: (assetId: string) => void;
  onViewAttachments: (title: string, attachments: MaintenanceAttachment[]) => void;
}

export default function AssetRepairHistoryModal({
  asset,
  logs,
  canManage,
  onClose,
  onSelectRecord,
  onCreateNewForAsset,
  onViewAttachments,
}: AssetRepairHistoryModalProps) {
  const sortedLogs = useMemo(
    () =>
      [...logs].sort(
        (a, b) => new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime()
      ),
    [logs]
  );

  const summary = useMemo(() => {
    const totalCount = sortedLogs.length;
    const totalCost = sortedLogs.reduce((sum, l) => sum + (Number(l.repairCost) || 0), 0);
    const totalFiles = sortedLogs.reduce(
      (sum, l) => sum + normalizeMaintenanceAttachments(l.attachments).length,
      0
    );
    const latestDate = sortedLogs[0]?.sentDate
      ? new Date(sortedLogs[0].sentDate).toLocaleDateString('th-TH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : '-';
    return { totalCount, totalCost, totalFiles, latestDate };
  }, [sortedLogs]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/65 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 truncate">
                ประวัติการซ่อมบำรุงรายครุภัณฑ์
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                <span className="font-mono font-bold text-teal-700 dark:text-teal-300">
                  {asset?.assetCode}
                </span>{' '}
                — {asset?.item?.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 gap-2.5 px-6 py-3.5 bg-slate-50/70 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
              <Wrench className="w-3 h-3 text-amber-500" /> จำนวนครั้งที่ซ่อม
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-slate-100 mt-0.5">
              {summary.totalCount} ครั้ง
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
              <Coins className="w-3 h-3 text-teal-600" /> ค่าซ่อมสะสม
            </div>
            <div className="text-lg font-black font-mono text-teal-700 dark:text-teal-400 mt-0.5">
              ฿{summary.totalCost.toLocaleString('th-TH')}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-indigo-500" /> ซ่อมล่าสุด
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1.5">
              {summary.latestDate}
            </div>
          </div>
        </div>

        {/* Timeline List */}
        <div className="overflow-y-auto p-6 space-y-3 flex-1 text-xs">
          {sortedLogs.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              ยังไม่มีประวัติการซ่อมบำรุงสำหรับครุภัณฑ์ชิ้นนี้
            </div>
          ) : (
            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {sortedLogs.map((log) => {
                const isCompleted = log.status === 'COMPLETED';
                const isCannot = log.status === 'CANNOT_REPAIR';
                const files = normalizeMaintenanceAttachments(log.attachments);

                return (
                  <div
                    key={log.id}
                    className="relative p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2"
                  >
                    <span
                      className={`absolute -left-[19px] top-5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                        isCompleted
                          ? 'bg-emerald-500'
                          : isCannot
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : isCannot
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {getRepairStatusLabel(log.status)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {getServiceTypeLabel(log.serviceType)}
                        </span>
                        {log.serviceRecordNo && (
                          <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-300">
                            {log.serviceRecordNo}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(log.sentDate).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {log.issue}
                    </div>

                    {log.diagnosis && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <b>สาเหตุ:</b> {log.diagnosis}
                      </div>
                    )}

                    {log.technicianNote && (
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-[11px] text-slate-600 dark:text-slate-300">
                        <b>ผลดำเนินการ:</b> {log.technicianNote}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{log.repairShop || 'ช่างประจำคณะ'}</span>
                        <span>•</span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                          {Number(log.repairCost) > 0
                            ? `฿${Number(log.repairCost).toLocaleString('th-TH')}`
                            : '฿0'}
                        </span>
                        {files.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onViewAttachments(
                                `หลักฐานการซ่อม ${log.serviceRecordNo || asset?.assetCode || ''}`,
                                files
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-[10px] font-bold hover:bg-teal-100 cursor-pointer"
                          >
                            <Cloud className="w-3 h-3" />
                            <span>{files.length} ไฟล์</span>
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectRecord(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>ดูใบงานเต็ม</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
          {canManage && asset?.id ? (
            <button
              type="button"
              onClick={() => onCreateNewForAsset(asset.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>บันทึกงานซ่อมใหม่สำหรับเครื่องนี้</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}
