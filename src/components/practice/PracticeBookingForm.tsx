'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { formatTeacherName, formatUserName } from '@/lib/user-utils';
import StudentCourseNotice from '@/components/courses/StudentCourseNotice';
import CourseSubGroupSelector from '@/components/courses/CourseSubGroupSelector';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import {
  Calendar,
  Clock,
  Building2,
  Users,
  User,
  BookOpen,
  GraduationCap,
  Boxes,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Check,
  Edit3,
  ChevronDown,
  ChevronUp,
  Lock,
  QrCode,
  Sparkles,
  FileText,
  Package,
  MapPin,
  ArrowRight,
  CalendarPlus,
  Zap,
} from 'lucide-react';

export interface PracticeBookingSuccessResult {
  booking: any;
  groupSize: number;
  companions: any[];
  skillTopic: string;
  advisorName: string;
  courseLabel?: string;
  kitName?: string;
  additionalEquipment?: string;
  objectives?: string;
  slot: any;
}

export interface PracticeBookingFormProps {
  slot: any;
  courses: any[];
  practiceKits: any[];
  instructors: any[];
  allStudents: any[];
  config?: any;
  existingUserBooking?: any | null;
  loadingLookups?: boolean;
  mode?: 'drawer' | 'page';
  onCancel?: () => void;
  onSuccess?: (result: PracticeBookingSuccessResult) => void;
  onViewMyBookings?: () => void;
  onBookAnother?: () => void;
  onShowQr?: (booking: any) => void;
}

export function getCleanSlotDateStr(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '';
  if (typeof dateInput === 'string') return dateInput.slice(0, 10);
  const d = new Date(dateInput);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatThaiSlotDate(dateInput: string | Date | null | undefined, compact = false): string {
  const clean = getCleanSlotDateStr(dateInput);
  if (!clean) return '-';
  const [y, m, d] = clean.split('-').map(Number);
  if (isNaN(y) || isNaN(m) || isNaN(d)) return clean;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString('th-TH', {
    weekday: compact ? 'short' : 'long',
    day: 'numeric',
    month: compact ? 'short' : 'long',
    year: compact ? '2-digit' : 'numeric',
  });
}

export function getSlotRemainingSeats(slot: any): {
  maxCapacity: number;
  occupiedCount: number;
  approvedCount: number;
  pendingCount: number;
  remainingSeats: number;
} {
  const maxCapacity = Number(slot?.maxCapacity) || 6;
  if (Array.isArray(slot?.bookings)) {
    const approvedCount = slot.bookings.filter(
      (b: any) => b.status === 'APPROVED' || b.status === 'CHECKED_IN'
    ).length;
    const pendingCount = slot.bookings.filter((b: any) => b.status === 'PENDING').length;
    const occupiedCount = approvedCount + pendingCount;
    return {
      maxCapacity,
      occupiedCount,
      approvedCount,
      pendingCount,
      remainingSeats: Math.max(0, maxCapacity - occupiedCount),
    };
  }
  const approvedCount = Number(slot?.bookedCount) || 0;
  const pendingCount = Number(slot?.pendingCount) || 0;
  const occupiedCount = approvedCount + pendingCount;
  return {
    maxCapacity,
    occupiedCount,
    approvedCount,
    pendingCount,
    remainingSeats: Math.max(0, maxCapacity - occupiedCount),
  };
}

export default function PracticeBookingForm({
  slot,
  courses,
  practiceKits,
  instructors,
  allStudents,
  config,
  existingUserBooking,
  loadingLookups = false,
  mode = 'drawer',
  onCancel,
  onSuccess,
  onViewMyBookings,
  onBookAnother,
  onShowQr,
}: PracticeBookingFormProps) {
  const { currentUser, isTeacher, isViewer } = useAuth();
  const isStudent = currentUser?.role === 'USER' && !isTeacher;

  const errorBannerRef = useRef<HTMLDivElement>(null);

  // Active courses only for new bookings
  const activeCourses = useMemo(
    () => (Array.isArray(courses) ? courses.filter((c) => c.status !== 'INACTIVE') : []),
    [courses]
  );

  // Available skills on this slot
  const slotSkills = useMemo(() => {
    if (!slot?.availableSkills) return [];
    return String(slot.availableSkills)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [slot?.availableSkills]);

  // Seat capacity & booking window checks
  const seatInfo = useMemo(() => getSlotRemainingSeats(slot), [slot]);

  const detectedExistingBooking = useMemo(() => {
    if (existingUserBooking) return existingUserBooking;
    if (!currentUser?.id || !Array.isArray(slot?.bookings)) return null;
    return (
      slot.bookings.find(
        (b: any) =>
          b.userId === currentUser.id &&
          ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(b.status)
      ) || null
    );
  }, [existingUserBooking, currentUser?.id, slot?.bookings]);

  const windowStatus = useMemo(() => {
    if (!slot?.date || !slot?.startTime) return { blocked: false, reason: '' };
    const cleanDate = getCleanSlotDateStr(slot.date);
    const startDt = new Date(`${cleanDate}T${slot.startTime}:00+07:00`);
    if (isNaN(startDt.getTime())) return { blocked: false, reason: '' };

    const now = new Date();
    if (startDt < now) {
      return {
        blocked: true,
        type: 'PAST' as const,
        reason: 'รอบเวลานี้ผ่านไปแล้ว ไม่สามารถยื่นคำขอจองได้',
      };
    }

    const maxAdvanceDays = Number(config?.maxAdvanceDays) || 7;
    const maxFutureDate = new Date(now.getTime() + maxAdvanceDays * 24 * 60 * 60 * 1000);
    // End of day Bangkok (+07:00)
    const bkkMaxStr = new Date(maxFutureDate.getTime() + 7 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const maxEndOfDay = new Date(`${bkkMaxStr}T23:59:59+07:00`);
    if (startDt > maxEndOfDay) {
      return {
        blocked: true,
        type: 'ADVANCE_LIMIT' as const,
        reason: `ระบบเปิดให้จองล่วงหน้าได้ไม่เกิน ${maxAdvanceDays} วัน กรุณาเลือกรอบที่ใกล้กว่านี้`,
      };
    }

    return { blocked: false, reason: '' };
  }, [slot?.date, slot?.startTime, config?.maxAdvanceDays]);

  const isBookingBlocked =
    !slot?.isOpen ||
    seatInfo.remainingSeats <= 0 ||
    windowStatus.blocked ||
    Boolean(detectedExistingBooking);

  // Form states
  const [bookingForm, setBookingForm] = useState({
    skillTopic: '',
    isCustomSkill: false,
    customSkillText: '',
    objectives: '',
    advisorName: '',
    courseId: '',
    courseSubGroupId: '',
    sectionLabel: '',
    practiceKitId: '',
    additionalEquipment: '',
  });
  const [practiceMode, setPracticeMode] = useState<'SOLO' | 'GROUP'>('SOLO');
  const [selectedCompanions, setSelectedCompanions] = useState<any[]>([]);
  const [companionSearchQuery, setCompanionSearchQuery] = useState('');
  const [isEditingAdvisor, setIsEditingAdvisor] = useState(false);
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [showKitDetails, setShowKitDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<PracticeBookingSuccessResult | null>(null);
  const [hydratedSlotId, setHydratedSlotId] = useState<string | null>(null);
  const [lastBookingMemory, setLastBookingMemory] = useState<{
    courseId?: string;
    courseSubGroupId?: string;
    sectionLabel?: string;
    advisorName?: string;
    companionIds?: string[];
  } | null>(null);
  const [appliedLastMemoryNotice, setAppliedLastMemoryNotice] = useState<string | null>(null);

  const draftKey = `practice_booking_draft_${slot?.id || 'general'}`;
  const memoryKey = currentUser?.id ? `practice_booking_last_${currentUser.id}` : null;

  // Load last-used booking preferences from localStorage (1-Tap Rebook)
  useEffect(() => {
    if (!memoryKey || typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(memoryKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.advisorName || parsed.courseId || (Array.isArray(parsed.companionIds) && parsed.companionIds.length > 0))) {
        setLastBookingMemory(parsed);
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }, [memoryKey]);

  // Helper to match a practice kit from a skill name
  const findMatchedKit = (skill: string) => {
    if (!skill || !Array.isArray(practiceKits) || practiceKits.length === 0) return null;
    const normalized = skill.toLowerCase().trim();
    return (
      practiceKits.find((k) => {
        const kName = String(k.name || '').toLowerCase();
        return kName.includes(normalized) || (kName.length >= 5 && normalized.includes(kName.slice(0, 5)));
      }) || null
    );
  };

  // Hydrate / Reset form when slot changes
  useEffect(() => {
    if (!slot?.id) return;
    setErrorMsg(null);
    setConfirmationResult(null);
    setAppliedLastMemoryNotice(null);
    setCompanionSearchQuery('');
    setIsEditingAdvisor(false);

    const cachedDraft = typeof window !== 'undefined' ? sessionStorage.getItem(draftKey) : null;
    if (cachedDraft) {
      try {
        const parsed = JSON.parse(cachedDraft);
        const restoredForm = parsed.bookingForm || parsed;
        setBookingForm({
          skillTopic: restoredForm.skillTopic || '',
          isCustomSkill: Boolean(restoredForm.isCustomSkill),
          customSkillText: restoredForm.customSkillText || '',
          objectives: restoredForm.objectives || '',
          advisorName: restoredForm.advisorName || '',
          courseId: restoredForm.courseId || '',
          courseSubGroupId: restoredForm.courseSubGroupId || '',
          sectionLabel: restoredForm.sectionLabel || '',
          practiceKitId: restoredForm.practiceKitId || '',
          additionalEquipment: restoredForm.additionalEquipment || '',
        });
        const restoredCompanions = Array.isArray(parsed.selectedCompanions)
          ? parsed.selectedCompanions
          : [];
        setSelectedCompanions(restoredCompanions);
        setPracticeMode(restoredCompanions.length > 0 ? 'GROUP' : 'SOLO');
        setShowExtraFields(
          Boolean(restoredForm.additionalEquipment?.trim() || restoredForm.objectives?.trim())
        );
        setHydratedSlotId(slot.id);
        return;
      } catch {
        // Ignore broken draft
      }
    }

    const defaultSkill = slotSkills.length > 0 ? slotSkills[0] : '';
    const matchedKit = findMatchedKit(defaultSkill);
    setBookingForm({
      skillTopic: defaultSkill,
      isCustomSkill: slotSkills.length === 0,
      customSkillText: '',
      objectives: '',
      advisorName: '',
      courseId: '',
      courseSubGroupId: '',
      sectionLabel: '',
      practiceKitId: matchedKit ? matchedKit.id : '',
      additionalEquipment: '',
    });
    setSelectedCompanions([]);
    setPracticeMode('SOLO');
    setShowExtraFields(false);
    setHydratedSlotId(slot.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot?.id]);

  // If practiceKits arrive slightly after slot hydration and kit not chosen yet, auto-match once
  useEffect(() => {
    if (
      hydratedSlotId === slot?.id &&
      !bookingForm.practiceKitId &&
      bookingForm.skillTopic &&
      !bookingForm.isCustomSkill &&
      practiceKits.length > 0
    ) {
      const matched = findMatchedKit(bookingForm.skillTopic);
      if (matched) {
        setBookingForm((prev) => (prev.practiceKitId ? prev : { ...prev, practiceKitId: matched.id }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceKits, hydratedSlotId]);

  // Auto-save draft to sessionStorage
  useEffect(() => {
    if (!slot?.id || hydratedSlotId !== slot.id || confirmationResult) return;
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({
          bookingForm,
          selectedCompanions: practiceMode === 'GROUP' ? selectedCompanions : [],
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [bookingForm, selectedCompanions, practiceMode, slot?.id, hydratedSlotId, draftKey, confirmationResult]);

  // Capacity math
  const effectiveCompanions = practiceMode === 'GROUP' ? selectedCompanions : [];
  const totalGroupSize = 1 + effectiveCompanions.length;
  const isOverCapacity = totalGroupSize > seatInfo.remainingSeats;

  // Companion search filter
  const filteredStudents = useMemo(() => {
    const q = companionSearchQuery.trim().toLowerCase();
    if (!q) return [];
    const bookedIds = new Set(
      (slot?.bookings || [])
        .filter((b: any) => ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(b.status))
        .map((b: any) => b.userId)
    );
    return (Array.isArray(allStudents) ? allStudents : [])
      .filter((s) => s.id !== currentUser?.id)
      .filter((s) => !selectedCompanions.some((c) => c.id === s.id))
      .filter((s) => !bookedIds.has(s.id))
      .filter(
        (s) =>
          (s.name && s.name.toLowerCase().includes(q)) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.studentId && String(s.studentId).toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [allStudents, currentUser?.id, selectedCompanions, companionSearchQuery, slot?.bookings]);

  const selectedKit = useMemo(
    () => practiceKits.find((k) => k.id === bookingForm.practiceKitId) || null,
    [practiceKits, bookingForm.practiceKitId]
  );

  const selectedCourse = useMemo(
    () => activeCourses.find((c) => c.id === bookingForm.courseId) || null,
    [activeCourses, bookingForm.courseId]
  );

  // Live readiness state for Step Checkmarks & Footer Readiness Hint
  const isStep1Done = Boolean(
    bookingForm.isCustomSkill ? bookingForm.customSkillText.trim() : bookingForm.skillTopic.trim()
  );
  const isStep2Done = isStudent
    ? Boolean(bookingForm.advisorName?.trim())
    : Boolean(bookingForm.advisorName?.trim() || bookingForm.courseId);
  const isStep3Done = !isOverCapacity && (practiceMode === 'SOLO' || selectedCompanions.length > 0);

  const missingReadinessHints = useMemo(() => {
    const missing: string[] = [];
    if (!isStep1Done) missing.push('หัตถการที่จะฝึก');
    if (isStudent && !bookingForm.advisorName?.trim()) missing.push('อาจารย์ผู้รับรอง');
    if (isOverCapacity) missing.push('จำนวนสมาชิกเกินที่นั่งว่าง');
    return missing;
  }, [isStep1Done, isStudent, bookingForm.advisorName, isOverCapacity]);

  // Resolve 1-Tap "เติมค่าจากครั้งล่าสุด" summary
  const lastMemoryPreview = useMemo(() => {
    if (!lastBookingMemory) return null;
    const validCourse = lastBookingMemory.courseId
      ? activeCourses.find((c) => c.id === lastBookingMemory.courseId) || null
      : null;
    const bookedIds = new Set(
      (slot?.bookings || [])
        .filter((b: any) => ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(b.status))
        .map((b: any) => b.userId)
    );
    const maxComps = Math.max(0, seatInfo.remainingSeats - 1);
    const validCompanions = Array.isArray(lastBookingMemory.companionIds)
      ? lastBookingMemory.companionIds
          .map((id) => allStudents.find((s) => s.id === id))
          .filter((s): s is any => Boolean(s) && s.id !== currentUser?.id && !bookedIds.has(s.id))
          .slice(0, maxComps)
      : [];
    const advisor = lastBookingMemory.advisorName || validCourse?.instructorName || '';
    if (!validCourse && !advisor && validCompanions.length === 0) return null;

    // Hide banner if form already matches memory completely
    const alreadyMatches =
      (validCourse?.id || '') === bookingForm.courseId &&
      (advisor ? formatTeacherName(advisor) : '') ===
        (bookingForm.advisorName ? formatTeacherName(bookingForm.advisorName) : '') &&
      validCompanions.length === effectiveCompanions.length &&
      validCompanions.every((vc) => effectiveCompanions.some((ec) => ec.id === vc.id));

    return {
      validCourse,
      advisor: advisor ? formatTeacherName(advisor) : '',
      validCompanions,
      courseSubGroupId: validCourse ? lastBookingMemory.courseSubGroupId || '' : '',
      sectionLabel: validCourse ? lastBookingMemory.sectionLabel || '' : '',
      alreadyMatches,
    };
  }, [
    lastBookingMemory,
    activeCourses,
    slot?.bookings,
    seatInfo.remainingSeats,
    allStudents,
    currentUser?.id,
    bookingForm.courseId,
    bookingForm.advisorName,
    effectiveCompanions,
  ]);

  const handleApplyLastMemory = () => {
    if (!lastMemoryPreview) return;
    setErrorMsg(null);
    setBookingForm((prev) => ({
      ...prev,
      courseId: lastMemoryPreview.validCourse?.id || prev.courseId,
      courseSubGroupId: lastMemoryPreview.courseSubGroupId || '',
      sectionLabel: lastMemoryPreview.sectionLabel || '',
      advisorName: lastMemoryPreview.advisor || prev.advisorName,
    }));
    setIsEditingAdvisor(false);
    if (lastMemoryPreview.validCompanions.length > 0) {
      setPracticeMode('GROUP');
      setSelectedCompanions(lastMemoryPreview.validCompanions);
    }
    setAppliedLastMemoryNotice('เติมรายวิชา อาจารย์ และเพื่อนร่วมกลุ่มจากครั้งล่าสุดเรียบร้อยแล้ว');
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => {
      errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 30);
  };

  const handleAddCompanion = (student: any) => {
    if (selectedCompanions.length + 1 >= seatInfo.remainingSeats) {
      showError(
        `ไม่สามารถเพิ่มเพื่อนร่วมกลุ่มได้ เนื่องจากรอบนี้เหลือที่นั่งว่างอีกเพียง ${seatInfo.remainingSeats} ที่ (รวมตัวท่านเอง)`
      );
      return;
    }
    setErrorMsg(null);
    setSelectedCompanions((prev) => [...prev, student]);
    setCompanionSearchQuery('');
  };

  const handleRemoveCompanion = (studentId: string) => {
    setSelectedCompanions((prev) => prev.filter((c) => c.id !== studentId));
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || !currentUser || isViewer || isBookingBlocked) return;

    const finalSkill = bookingForm.isCustomSkill
      ? bookingForm.customSkillText.trim()
      : bookingForm.skillTopic.trim();

    if (!finalSkill) {
      showError('กรุณาเลือกหรือระบุหัตถการทางการพยาบาลที่ต้องการฝึกปฏิบัติ');
      return;
    }

    if (isStudent && !bookingForm.advisorName?.trim()) {
      showError('กรุณาเลือกรายวิชาหรือระบุชื่ออาจารย์ผู้รับรอง / อาจารย์ประจำวิชา');
      return;
    }

    if (isOverCapacity) {
      showError(
        `จำนวนสมาชิกในกลุ่ม (${totalGroupSize} คน) เกินที่นั่งว่างที่เปิดรับ (${seatInfo.remainingSeats} ที่นั่ง)`
      );
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const formattedAdvisor = bookingForm.advisorName
        ? formatTeacherName(bookingForm.advisorName)
        : null;

      const res = await fetch('/api/practice/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          slotId: slot.id,
          skillTopic: finalSkill,
          objectives: bookingForm.objectives?.trim() || null,
          advisorName: formattedAdvisor,
          courseId: bookingForm.courseId || null,
          courseSubGroupId: bookingForm.courseSubGroupId || null,
          sectionLabel: bookingForm.sectionLabel || null,
          practiceKitId: bookingForm.practiceKitId || null,
          additionalEquipment: bookingForm.additionalEquipment?.trim() || null,
          companionUserIds: effectiveCompanions.map((c) => c.id),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'เกิดข้อผิดพลาดในการยื่นคำขอจองรอบฝึกปฏิบัติ');
        return;
      }

      try {
        sessionStorage.removeItem(draftKey);
        if (memoryKey) {
          const memoryPayload = {
            courseId: bookingForm.courseId || '',
            courseSubGroupId: bookingForm.courseSubGroupId || '',
            sectionLabel: bookingForm.sectionLabel || '',
            advisorName: formattedAdvisor || '',
            companionIds: effectiveCompanions.map((c) => c.id),
          };
          localStorage.setItem(memoryKey, JSON.stringify(memoryPayload));
          setLastBookingMemory(memoryPayload);
        }
      } catch {
        // Ignore
      }

      const result: PracticeBookingSuccessResult = {
        booking: data,
        groupSize: totalGroupSize,
        companions: effectiveCompanions,
        skillTopic: finalSkill,
        advisorName: formattedAdvisor || '',
        courseLabel: selectedCourse ? `${selectedCourse.code} ${selectedCourse.name}` : undefined,
        kitName: selectedKit?.name,
        additionalEquipment: bookingForm.additionalEquipment?.trim() || undefined,
        objectives: bookingForm.objectives?.trim() || undefined,
        slot,
      };

      setConfirmationResult(result);
      onSuccess?.(result);
    } catch {
      showError('เกิดข้อผิดพลาดในการเชื่อมต่อเครือข่าย กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================================
  // STAGE 2: IN-PLACE CONFIRMATION SLIP
  // =========================================================================
  if (confirmationResult) {
    const bookingCode =
      confirmationResult.booking?.bookingNumber ||
      confirmationResult.booking?.bookings?.[0]?.bookingNumber ||
      null;

    return (
      <div className={`flex flex-col h-full ${mode === 'page' ? 'bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden' : ''}`}>
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Success Hero */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white dark:from-emerald-950/50 dark:via-teal-950/30 dark:to-slate-900 border border-emerald-200/80 dark:border-emerald-800/60 p-5 text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                ยื่นคำขอจองรอบฝึกปฏิบัติสำเร็จ!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {confirmationResult.groupSize > 1
                  ? `บันทึกคำขอแบบกลุ่มครบทั้ง ${confirmationResult.groupSize} คนเรียบร้อยแล้ว`
                  : 'ระบบได้รับคำขอฝึกปฏิบัติด้วยตนเองของท่านเรียบร้อยแล้ว'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 text-[11px] font-bold">
                <Clock className="w-3.5 h-3.5" /> สถานะ: รออาจารย์พิจารณาอนุมัติ
              </span>
              {bookingCode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-mono font-bold">
                  {bookingCode}
                </span>
              )}
            </div>
          </div>

          {/* Ticket Summary Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
            {/* Slot Header */}
            <div className="p-4 bg-rose-50/60 dark:bg-rose-950/30 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  {slot.room?.code || 'LAB'}
                </span>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {slot.room?.name || 'ห้องปฏิบัติการพยาบาล'}
                </div>
                {slot.room?.location && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {slot.room.location}
                  </div>
                )}
              </div>
              <div className="text-right shrink-0 space-y-1">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {formatThaiSlotDate(slot.date, true)}
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-rose-200/80 dark:border-rose-800/60">
                  <Clock className="w-3.5 h-3.5" /> {slot.startTime} - {slot.endTime} น.
                </div>
              </div>
            </div>

            {/* Booking Details */}
            <div className="p-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">หัตถการที่จะฝึก</span>
                <span className="font-bold text-slate-900 dark:text-white text-right">
                  {confirmationResult.skillTopic}
                </span>
              </div>

              {confirmationResult.courseLabel && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">รายวิชา</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">
                    {confirmationResult.courseLabel}
                  </span>
                </div>
              )}

              {confirmationResult.advisorName && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">อาจารย์ผู้รับรอง</span>
                  <span className="font-semibold text-teal-700 dark:text-teal-300 text-right">
                    {confirmationResult.advisorName}
                  </span>
                </div>
              )}

              <div className="flex justify-between gap-3 items-start">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">ผู้เข้าฝึกปฏิบัติ</span>
                <div className="text-right space-y-1">
                  <span className="font-bold text-slate-900 dark:text-white block">
                    {formatUserName(currentUser?.name)} (ผู้จองหลัก)
                  </span>
                  {confirmationResult.companions.map((comp) => (
                    <span key={comp.id} className="text-slate-600 dark:text-slate-300 block">
                      + {formatUserName(comp.name)}
                    </span>
                  ))}
                </div>
              </div>

              {confirmationResult.kitName && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">ชุดฝึกปฏิบัติ (Kit)</span>
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300 text-right">
                    {confirmationResult.kitName}
                  </span>
                </div>
              )}

              {confirmationResult.additionalEquipment && (
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">อุปกรณ์เพิ่มเติม</span>
                  <span className="text-slate-700 dark:text-slate-300 text-right">
                    {confirmationResult.additionalEquipment}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Next Steps Callout */}
          <div className="rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 p-4 flex items-start gap-3 text-xs text-sky-900 dark:text-sky-200">
            <QrCode className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">ขั้นตอนถัดไปหลังได้รับอนุมัติ</div>
              <p className="text-sky-800/90 dark:text-sky-300/90 leading-relaxed">
                เมื่ออาจารย์อนุมัติคำขอแล้ว นิสิต{confirmationResult.groupSize > 1 ? 'ทุกคนในกลุ่ม' : ''}จะได้รับ{' '}
                <strong>QR Code ประจำตัว</strong> ในแท็บ &quot;คำขอจองของฉัน&quot; สำหรับใช้สแกนเช็คอิน-เช็คเอาท์หน้าห้องปฏิบัติการเพื่อสะสมชั่วโมงฝึกจริง
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row items-center gap-2.5">
          {onBookAnother && (
            <button
              type="button"
              onClick={onBookAnother}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>จองรอบอื่นต่อ</span>
            </button>
          )}
          {onViewMyBookings && (
            <button
              type="button"
              onClick={onViewMyBookings}
              className="w-full sm:flex-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>ดูรายการจองของฉัน</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 1: COMPACT BOOKING FORM
  // =========================================================================
  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col h-full ${
        mode === 'page'
          ? 'bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden'
          : ''
      }`}
    >
      {/* Scrollable Body */}
      <div className={`flex-1 overflow-y-auto space-y-5 ${mode === 'page' ? 'p-5 sm:p-7' : 'p-4 sm:p-5'}`}>
        {/* State Guard Banners (Closed / Full / Past / Advance Limit / Already Booked) */}
        {detectedExistingBooking && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 p-4 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  ท่านได้ยื่นจองรอบเวลานี้ไว้แล้ว
                </div>
                <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90 mt-0.5">
                  หัตถการ: <strong>{detectedExistingBooking.skillTopic || '-'}</strong>{' '}
                  • สถานะ:{' '}
                  <strong>
                    {detectedExistingBooking.status === 'APPROVED'
                      ? 'อนุมัติแล้ว'
                      : detectedExistingBooking.status === 'CHECKED_IN'
                      ? 'กำลังเข้าฝึก'
                      : 'รออาจารย์อนุมัติ'}
                  </strong>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-7">
              {onShowQr &&
                ['APPROVED', 'CHECKED_IN'].includes(detectedExistingBooking.status) &&
                detectedExistingBooking.qrCodeToken && (
                  <button
                    type="button"
                    onClick={() => onShowQr(detectedExistingBooking)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" /> เปิด QR Code เข้าฝึก
                  </button>
                )}
              {onViewMyBookings && (
                <button
                  type="button"
                  onClick={onViewMyBookings}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  ไปดูในคำขอจองของฉัน →
                </button>
              )}
            </div>
          </div>
        )}

        {!detectedExistingBooking && !slot?.isOpen && (
          <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 p-4 flex items-start gap-3">
            <Lock className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="text-sm font-bold text-rose-900 dark:text-rose-200">
                รอบเวลานี้ปิดรับจองชั่วคราว
              </div>
              <p className="text-rose-700 dark:text-rose-300">
                {slot?.closeReason || 'เจ้าหน้าที่ได้ระงับการเปิดจองรอบเวลานี้ กรุณาเลือกรอบเวลาอื่น'}
              </p>
            </div>
          </div>
        )}

        {!detectedExistingBooking && slot?.isOpen && seatInfo.remainingSeats <= 0 && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-3">
            <Users className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="text-sm font-bold text-amber-900 dark:text-amber-200">
                ที่นั่งในรอบเวลานี้เต็มแล้ว ({seatInfo.occupiedCount}/{seatInfo.maxCapacity} คน)
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90">
                {seatInfo.pendingCount > 0
                  ? `รวมคำขอที่รอพิจารณาอนุมัติ ${seatInfo.pendingCount} รายการ กรุณาเลือกรอบเวลาอื่น`
                  : 'กรุณาเลือกรอบเวลาอื่นจากแถบด้านบนหรือปฏิทิน'}
              </p>
            </div>
          </div>
        )}

        {!detectedExistingBooking && slot?.isOpen && seatInfo.remainingSeats > 0 && windowStatus.blocked && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <div className="text-sm font-bold text-amber-900 dark:text-amber-200">
                ไม่สามารถจองรอบเวลานี้ได้
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90">{windowStatus.reason}</p>
            </div>
          </div>
        )}

        {/* Inline Validation / Server Error Banner */}
        {errorMsg && (
          <div
            ref={errorBannerRef}
            className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 p-3.5 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span className="font-semibold leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* 1-Tap Quick Prefill from Last Booking */}
        {!isBookingBlocked && lastMemoryPreview && !lastMemoryPreview.alreadyMatches && (
          <div className="rounded-2xl bg-gradient-to-r from-rose-50/90 via-pink-50/70 to-amber-50/60 dark:from-rose-950/40 dark:via-pink-950/30 dark:to-slate-800/70 border border-rose-200/80 dark:border-rose-800/60 px-3.5 py-2.5 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-100">
                  เติมข้อมูลจากครั้งล่าสุดได้ใน 1 คลิก
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate">
                  {[
                    lastMemoryPreview.validCourse?.code,
                    lastMemoryPreview.advisor,
                    lastMemoryPreview.validCompanions.length > 0
                      ? `กลุ่ม ${lastMemoryPreview.validCompanions.length + 1} คน`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleApplyLastMemory}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shadow-xs transition cursor-pointer"
            >
              เติมเลย
            </button>
          </div>
        )}

        {appliedLastMemoryNotice && !isBookingBlocked && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{appliedLastMemoryNotice}</span>
          </div>
        )}

        {/* Core Booking Inputs (Dimmed if slot blocked) */}
        <fieldset disabled={isBookingBlocked || submitting} className={`space-y-5 ${isBookingBlocked ? 'opacity-60 pointer-events-none select-none' : ''}`}>
          {/* 1. SKILL TOPIC */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span
                  className={`w-5 h-5 rounded-lg inline-flex items-center justify-center text-[11px] font-extrabold border transition-colors ${
                    isStep1Done
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                      : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80'
                  }`}
                >
                  {isStep1Done ? <Check className="w-3 h-3 stroke-[3]" /> : '1'}
                </span>
                <span>
                  หัตถการทางการพยาบาลที่จะฝึก <span className="text-rose-500">*</span>
                </span>
              </label>
              {slotSkills.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setBookingForm((prev) => ({
                      ...prev,
                      isCustomSkill: !prev.isCustomSkill,
                    }));
                  }}
                  className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {bookingForm.isCustomSkill ? '← เลือกจากรายการรอบนี้' : '+ ระบุหัตถการอื่น'}
                </button>
              )}
            </div>

            {slotSkills.length > 0 && !bookingForm.isCustomSkill && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {slotSkills.map((sk) => {
                  const isSelected = !bookingForm.isCustomSkill && bookingForm.skillTopic === sk;
                  return (
                    <button
                      type="button"
                      key={sk}
                      onClick={() => {
                        setErrorMsg(null);
                        const matched = findMatchedKit(sk);
                        setBookingForm((prev) => ({
                          ...prev,
                          skillTopic: sk,
                          isCustomSkill: false,
                          practiceKitId: matched ? matched.id : prev.practiceKitId,
                        }));
                      }}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all text-left cursor-pointer ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 shadow-xs ring-1 ring-rose-500/30'
                          : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/60 hover:border-rose-300 dark:hover:border-rose-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="line-clamp-2 leading-snug">{sk}</span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {(bookingForm.isCustomSkill || slotSkills.length === 0) && (
              <input
                type="text"
                required
                placeholder="เช่น การใส่สายสวนกระเพาะปัสสาวะ (Foley's Catheter), การฉีดยาเข้ากล้ามเนื้อ"
                value={bookingForm.customSkillText}
                onChange={(e) => {
                  setErrorMsg(null);
                  setBookingForm((prev) => ({
                    ...prev,
                    isCustomSkill: true,
                    customSkillText: e.target.value,
                  }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            )}
          </div>

          {/* 2. COURSE & ADVISOR */}
          <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 pt-2">
              <span
                className={`w-5 h-5 rounded-lg inline-flex items-center justify-center text-[11px] font-extrabold border transition-colors ${
                  isStep2Done
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                    : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80'
                }`}
              >
                {isStep2Done ? <Check className="w-3 h-3 stroke-[3]" /> : '2'}
              </span>
              <span>
                รายวิชาและอาจารย์ผู้รับรอง {isStudent && <span className="text-rose-500">*</span>}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {/* Course */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-rose-500" /> รายวิชาที่เกี่ยวข้อง
                </label>
                <select
                  value={bookingForm.courseId}
                  onChange={(e) => {
                    setErrorMsg(null);
                    const cId = e.target.value;
                    const selectedC = activeCourses.find((c) => c.id === cId);
                    if (selectedC?.instructorName) {
                      setBookingForm((prev) => ({
                        ...prev,
                        courseId: cId,
                        courseSubGroupId: '',
                        sectionLabel: '',
                        advisorName: formatTeacherName(selectedC.instructorName),
                      }));
                      setIsEditingAdvisor(false);
                    } else {
                      setBookingForm((prev) => ({
                        ...prev,
                        courseId: cId,
                        courseSubGroupId: '',
                        sectionLabel: '',
                        advisorName: cId ? prev.advisorName : '',
                      }));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                >
                  <option value="">-- ไม่ระบุรายวิชา (ฝึกทักษะทั่วไป) --</option>
                  {activeCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} {c.name}
                      {c.instructorName ? ` (${formatTeacherName(c.instructorName)})` : ''}
                    </option>
                  ))}
                </select>
                <StudentCourseNotice
                  isStudent={isStudent}
                  coursesCount={activeCourses.length}
                  loading={loadingLookups}
                />
              </div>

              {/* Sub-group & Section (if course has them) */}
              {selectedCourse && (
                <CourseSubGroupSelector
                  course={selectedCourse}
                  courseSubGroupId={bookingForm.courseSubGroupId}
                  sectionLabel={bookingForm.sectionLabel}
                  onSubGroupChange={(sgId, matched) => {
                    setBookingForm((prev) => ({
                      ...prev,
                      courseSubGroupId: sgId,
                      advisorName: matched?.instructorName
                        ? formatTeacherName(matched.instructorName)
                        : prev.advisorName,
                    }));
                  }}
                  onSectionChange={(sec) =>
                    setBookingForm((prev) => ({ ...prev, sectionLabel: sec }))
                  }
                />
              )}

              {/* Advisor */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-rose-500" /> อาจารย์ผู้รับทราบ / ประจำวิชา{' '}
                    {isStudent && <span className="text-rose-500">*</span>}
                  </label>
                  {bookingForm.courseId && (
                    <button
                      type="button"
                      onClick={() => setIsEditingAdvisor(!isEditingAdvisor)}
                      className="text-[11px] font-bold text-teal-600 hover:text-teal-700 dark:text-teal-400 flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{isEditingAdvisor ? 'ซ่อนตัวเลือก' : 'เปลี่ยนอาจารย์'}</span>
                    </button>
                  )}
                </div>

                {bookingForm.courseId && !isEditingAdvisor && bookingForm.advisorName ? (
                  <div className="flex items-center justify-between gap-2 bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/70 rounded-xl px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span className="font-bold text-teal-900 dark:text-teal-200 truncate">
                        {formatTeacherName(bookingForm.advisorName)}
                      </span>
                      <span className="text-[10px] bg-teal-200/70 dark:bg-teal-900/70 text-teal-800 dark:text-teal-300 px-1.5 py-0.5 rounded font-bold shrink-0">
                        อัตโนมัติ
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingAdvisor(true)}
                      className="text-[11px] font-bold text-teal-700 dark:text-teal-300 hover:underline shrink-0 cursor-pointer"
                    >
                      แก้ไข
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <select
                      required={isStudent}
                      value={bookingForm.advisorName}
                      onChange={(e) => {
                        setErrorMsg(null);
                        setBookingForm((prev) => ({ ...prev, advisorName: e.target.value }));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 ${
                        isStudent && !bookingForm.advisorName
                          ? 'border-amber-400 dark:border-amber-500/80 ring-1 ring-amber-200 dark:ring-amber-900/40'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      <option value="">-- กรุณาเลือกอาจารย์จากรายชื่อ --</option>
                      {bookingForm.advisorName &&
                        !instructors.some(
                          (ins) =>
                            formatTeacherName(ins) === bookingForm.advisorName ||
                            ins.name === bookingForm.advisorName
                        ) && (
                          <option value={bookingForm.advisorName}>
                            {formatTeacherName(bookingForm.advisorName)} (อาจารย์ประจำรายวิชา)
                          </option>
                        )}
                      {instructors.map((ins) => {
                        const formatted = formatTeacherName(ins);
                        return (
                          <option key={ins.id} value={formatted}>
                            {formatted} {ins.department ? `(${ins.department})` : ''}
                          </option>
                        );
                      })}
                    </select>
                    {bookingForm.courseId && selectedCourse?.instructorName && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setBookingForm((prev) => ({
                              ...prev,
                              advisorName: formatTeacherName(selectedCourse.instructorName),
                            }));
                            setIsEditingAdvisor(false);
                          }}
                          className="text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline cursor-pointer"
                        >
                          ↺ กลับไปใช้อาจารย์ประจำวิชา ({formatTeacherName(selectedCourse.instructorName)})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. SOLO vs GROUP TOGGLE */}
          <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span
                  className={`w-5 h-5 rounded-lg inline-flex items-center justify-center text-[11px] font-extrabold border transition-colors ${
                    isStep3Done
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                      : 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80'
                  }`}
                >
                  {isStep3Done ? <Check className="w-3 h-3 stroke-[3]" /> : '3'}
                </span>
                <span>รูปแบบการเข้าฝึก</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  isOverCapacity
                    ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {totalGroupSize} คน / ว่าง {seatInfo.remainingSeats} ที่
              </span>
            </div>

            {/* Segmented Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70">
              <button
                type="button"
                onClick={() => {
                  setPracticeMode('SOLO');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  practiceMode === 'SOLO'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-xs border border-rose-200/80 dark:border-rose-800/60'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>ฝึกคนเดียว (1 คน)</span>
              </button>

              <button
                type="button"
                disabled={seatInfo.remainingSeats < 2}
                onClick={() => {
                  setPracticeMode('GROUP');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed ${
                  practiceMode === 'GROUP'
                    ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-xs border border-rose-200/80 dark:border-rose-800/60'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>
                  ฝึกเป็นกลุ่ม
                  {selectedCompanions.length > 0 ? ` (${1 + selectedCompanions.length} คน)` : ''}
                </span>
              </button>
            </div>

            {/* Expand Group Companion Selector only in GROUP mode */}
            {practiceMode === 'GROUP' && (
              <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 p-3.5 space-y-2.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  เพิ่มนิสิตเพื่อนร่วมกลุ่มเพื่อให้ระบบออก QR Code ประจำตัวให้ทุกคนพร้อมกัน
                </p>

                {/* Member Pills */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-xl bg-rose-100/90 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800 text-[11px] font-bold">
                    <span className="w-4 h-4 rounded-full bg-rose-600 text-white inline-flex items-center justify-center text-[9px]">
                      1
                    </span>
                    {formatUserName(currentUser?.name)} (คุณ)
                  </span>

                  {selectedCompanions.map((comp, idx) => (
                    <span
                      key={comp.id}
                      className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold shadow-2xs"
                    >
                      <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center text-[9px] font-bold">
                        {idx + 2}
                      </span>
                      <span>{formatUserName(comp.name)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCompanion(comp.id)}
                        className="p-0.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                        title="นำออกจากกลุ่ม"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Search Box */}
                {totalGroupSize < seatInfo.remainingSeats ? (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="พิมพ์ชื่อ รหัสนิสิต หรืออีเมลเพื่อนร่วมกลุ่ม..."
                      value={companionSearchQuery}
                      onChange={(e) => setCompanionSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                    />

                    {filteredStudents.length > 0 && (
                      <div className="absolute z-30 left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredStudents.map((st) => (
                          <button
                            type="button"
                            key={st.id}
                            onClick={() => handleAddCompanion(st)}
                            className="w-full flex items-center justify-between px-3 py-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left transition cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                                {formatUserName(st.name)}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {st.studentId ? `${st.studentId} • ` : ''}
                                {st.email}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 shrink-0 ml-2">
                              <Plus className="w-3.5 h-3.5" /> เพิ่ม
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5 pt-0.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    เพิ่มครบตามจำนวนที่นั่งว่างสูงสุดแล้ว ({seatInfo.remainingSeats} คน)
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4. OPTIONAL ZONE: PRACTICE KIT (WITH LIVE PREVIEW) + EXTRA DETAILS */}
          <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Boxes className="w-3.5 h-3.5 text-rose-500" />
                <span>ชุดฝึกปฏิบัติและรายละเอียดเพิ่มเติม</span>
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  (ไม่บังคับ)
                </span>
              </span>
            </div>

            {/* Practice Kit Selector */}
            <div className="space-y-2">
              <select
                value={bookingForm.practiceKitId}
                onChange={(e) =>
                  setBookingForm((prev) => ({ ...prev, practiceKitId: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              >
                <option value="">-- ไม่เบิกชุดฝึก (เตรียมมาเอง / ใช้อุปกรณ์ในห้อง) --</option>
                {practiceKits.map((k) => (
                  <option key={k.id} value={k.id}>
                    📦 {k.name}
                    {typeof k.maxAvailableKits === 'number'
                      ? ` (พร้อมเบิก ${k.maxAvailableKits} ชุด)`
                      : ''}
                  </option>
                ))}
              </select>

              {/* Live Practice Kit Components Preview */}
              {selectedKit && (
                <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowKitDetails(!showKitDetails)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left cursor-pointer hover:bg-indigo-100/50 dark:hover:bg-indigo-900/30 transition"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Package className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-indigo-950 dark:text-indigo-200 truncate">
                          รายการอุปกรณ์ในชุด: {selectedKit.name}
                        </div>
                        <div className="text-[10px] text-indigo-700/80 dark:text-indigo-300/80">
                          {selectedKit.components?.length || 0} รายการ
                          {typeof selectedKit.maxAvailableKits === 'number' && (
                            <span
                              className={`ml-1.5 font-bold ${
                                selectedKit.maxAvailableKits > 0
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              • {selectedKit.maxAvailableKits > 0 ? `พร้อมเบิก ${selectedKit.maxAvailableKits} ชุด` : 'สต็อกบางรายการไม่พอ (เจ้าหน้าที่จะช่วยตรวจสอบ)'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {showKitDetails ? (
                      <ChevronUp className="w-4 h-4 text-indigo-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-indigo-500 shrink-0" />
                    )}
                  </button>

                  {showKitDetails && Array.isArray(selectedKit.components) && selectedKit.components.length > 0 && (
                    <div className="px-3.5 pb-3 pt-1 border-t border-indigo-100 dark:border-indigo-900/50 space-y-1.5 max-h-40 overflow-y-auto">
                      {selectedKit.components.map((comp: any) => (
                        <div
                          key={comp.id || comp.itemId}
                          className="flex items-center justify-between gap-2 text-[11px] bg-white/80 dark:bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/80 dark:border-indigo-900/40"
                        >
                          <span className="text-slate-700 dark:text-slate-200 truncate font-medium">
                            {comp.name}
                          </span>
                          <span className="shrink-0 font-bold text-indigo-700 dark:text-indigo-300">
                            × {comp.quantityPerKit} {comp.usageUnit || comp.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Collapsible Additional Equipment & Objectives */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowExtraFields(!showExtraFields)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>ระบุอุปกรณ์เพิ่มเติม / วัตถุประสงค์การฝึก</span>
                  {(bookingForm.additionalEquipment.trim() || bookingForm.objectives.trim()) && (
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                  )}
                </span>
                {showExtraFields ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {showExtraFields && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      อุปกรณ์เพิ่มเติมที่ต้องการให้เจ้าหน้าที่จัดเตรียม
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น เครื่องวัดความดันแบบล้อเลื่อน, หุ่นฝึกฉีดยาเข้ากล้ามเนื้อ 1 ตัว"
                      value={bookingForm.additionalEquipment}
                      onChange={(e) =>
                        setBookingForm((prev) => ({
                          ...prev,
                          additionalEquipment: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      วัตถุประสงค์ในการฝึกซ้อม
                    </label>
                    <textarea
                      rows={2}
                      placeholder="เช่น เตรียมความพร้อมก่อนสอบ OSCE, ทบทวนขั้นตอนหัตถการ"
                      value={bookingForm.objectives}
                      onChange={(e) =>
                        setBookingForm((prev) => ({ ...prev, objectives: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Rules Notice */}
          {config?.rulesNotice && (
            <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 p-3.5 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-950 dark:text-amber-100">
                <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                ข้อตกลงการเข้าใช้ห้องปฏิบัติการ
              </div>
              <p className="whitespace-pre-line leading-relaxed pl-5 text-amber-800/95 dark:text-amber-300/90">
                {config.rulesNotice}
              </p>
            </div>
          )}
        </fieldset>
      </div>

      {/* Sticky Action Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md space-y-2.5 shrink-0">
        {!isBookingBlocked && (
          <div className="flex items-center justify-between gap-2 text-[11px] px-0.5">
            {missingReadinessHints.length > 0 ? (
              <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300 truncate">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">ยังขาด: {missingReadinessHints.join(', ')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  พร้อมยืนยัน • {totalGroupSize} คน{selectedKit ? ` • ${selectedKit.name}` : ''}
                </span>
              </span>
            )}
            <span className="shrink-0 font-semibold text-slate-500 dark:text-slate-400">
              เหลือว่าง {Math.max(0, seatInfo.remainingSeats - totalGroupSize)} ที่
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {isBookingBlocked ? 'ปิดหน้าต่าง' : 'ยกเลิก'}
            </button>
          )}

          {!isBookingBlocked && (
            <button
              type="submit"
              disabled={submitting || isOverCapacity || isViewer}
              className="flex-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <LoadingSpinner /> กำลังบันทึกคำขอ...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    ยืนยันการจองรอบฝึกปฏิบัติ
                    {totalGroupSize > 1 ? ` (${totalGroupSize} คน)` : ''}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
