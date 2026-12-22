'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import QRCode from 'qrcode';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  QrCode,
  User,
  GraduationCap,
  Sparkles,
  Camera,
  Layers,
  Search,
  Plus,
  Lock,
  Unlock,
  Settings,
  RefreshCw,
  Award,
  BookOpen,
  MapPin,
  Users,
  Check,
  Printer,
  ChevronRight,
  SlidersHorizontal,
  Info,
  Calendar,
  BriefcaseMedical,
  ChevronLeft,
  LayoutGrid,
  CalendarRange,
  Edit,
  Edit3,
  Trash2,
  Package,
  Building,
  DoorClosed,
  Boxes,
  Table,
  ListFilter,
  Stethoscope,
  Eye,
  Maximize2,
  Minimize2,
  Sun,
  LogIn,
  LogOut,
  UserPlus,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Zap,
  X,
  ArrowRight,
} from 'lucide-react';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import PracticeHoursSummary from '@/components/practice/PracticeHoursSummary';
import PracticeBookingDrawer from '@/components/practice/PracticeBookingDrawer';
import { getCleanSlotDateStr, getSlotRemainingSeats } from '@/components/practice/PracticeBookingForm';
import { formatUserName, formatTeacherName } from '@/lib/user-utils';
import {
  getOptimalCameraScannerConfig,
  getOptimalScanStartConfig,
  playScanSuccessBeep,
  createScanThrottle,
} from '@/lib/scanner-utils';

export default function PracticePage() {
  const { currentUser, isOfficer, isApprover, isAdmin, isTeacher } = useAuth();
  const canManageSlots = isOfficer || isAdmin || isTeacher;
  const canApprove = isOfficer || isAdmin || isTeacher || isApprover;

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'TIMETABLE' | 'BOOKINGS' | 'SCANNER' | 'HOURS_LOG' | 'SETTINGS'>('TIMETABLE');
  const [initialCourseId, setInitialCourseId] = useState<string | null>(null);

  const [initialBookSlotId, setInitialBookSlotId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const courseParam = params.get('courseId');
      const bookSlotParam = params.get('bookSlot');
      if (tabParam === 'HOURS_LOG') {
        setActiveTab('HOURS_LOG');
      } else if (tabParam === 'BOOKINGS') {
        setActiveTab('BOOKINGS');
      } else if (tabParam === 'SCANNER') {
        setActiveTab('SCANNER');
      }
      if (courseParam) {
        setInitialCourseId(courseParam);
      }
      if (bookSlotParam) {
        setInitialBookSlotId(bookSlotParam);
      }
    }
  }, []);

  // Main Data States
  const [slots, setSlots] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({ maxAdvanceDays: 7, minAdvanceHours: 12, checkInEarlyMinutes: 30, checkOutEarlyMinutes: 15, rulesNotice: '' });
  const [stats, setStats] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [practiceKits, setPracticeKits] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Filter States & Calendar Mode
  const [viewMode, setViewMode] = useState<'CALENDAR' | 'LIST' | 'TABLE'>('CALENDAR');
  const [slotSearch, setSlotSearch] = useState('');
  const [slotStatusFilter, setSlotStatusFilter] = useState<'ALL' | 'OPEN' | 'FULL' | 'CLOSED'>('ALL');
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
  });
  const [selectedRoomId, setSelectedRoomId] = useState<string>('ALL');
  const [showRoomManagement, setShowRoomManagement] = useState(false);
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('ALL');
  const [bookingViewMode, setBookingViewMode] = useState<'TABLE' | 'CARDS'>('TABLE');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<any>(null);

  // Create Slot / Event Modal State (Staff / Teacher)
  const [showCreateSlotModal, setShowCreateSlotModal] = useState(false);
  const [createSlotForm, setCreateSlotForm] = useState({
    roomId: '',
    date: new Date().toISOString().slice(0, 10),
    startTime: '13:00',
    endTime: '16:00',
    maxCapacity: 6,
    isOpen: true,
    closeReason: '',
    availableSkills: '',
  });

  // Edit Slot / Event Modal State (Staff / Teacher)
  const [slotToEdit, setSlotToEdit] = useState<any>(null);
  const [editSlotForm, setEditSlotForm] = useState({
    roomId: '',
    date: '',
    startTime: '',
    endTime: '',
    maxCapacity: 6,
    isOpen: true,
    closeReason: '',
    availableSkills: '',
  });

  // Slide-Over Booking Drawer State (Opened in 1-click from Calendar, Cards, List, or Table)
  const [activeSlotForDrawer, setActiveSlotForDrawer] = useState<any>(null);

  // Auto-open drawer if ?bookSlot=<id> was passed in URL
  useEffect(() => {
    if (!initialBookSlotId || loading) return;
    const found = slots.find((s) => s.id === initialBookSlotId);
    if (found) {
      setSelectedDate(getCleanSlotDateStr(found.date));
      setActiveSlotForDrawer(found);
      setInitialBookSlotId(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/practice/slots?id=${encodeURIComponent(initialBookSlotId)}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (cancelled) return;
        const matched = Array.isArray(data) ? data.find((s: any) => s.id === initialBookSlotId) || data[0] : data;
        if (matched) {
          setSelectedDate(getCleanSlotDateStr(matched.date));
          setActiveSlotForDrawer(matched);
        }
        setInitialBookSlotId(null);
      })
      .catch(() => {
        if (!cancelled) setInitialBookSlotId(null);
      });
    return () => {
      cancelled = true;
    };
  }, [initialBookSlotId, loading, slots]);



  // Slot Management Modal State (Close/Open Slot)
  const [slotToToggle, setSlotToToggle] = useState<any>(null);
  const [closeReasonInput, setCloseReasonInput] = useState('');

  // QR Modal State
  const [activeBookingForQr, setActiveBookingForQr] = useState<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isQrFullscreen, setIsQrFullscreen] = useState(false);

  // Scanner Station State
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [processingManualCode, setProcessingManualCode] = useState(false);
  const [stationStudentSearch, setStationStudentSearch] = useState('');
  const [scannerStatus, setScannerStatus] = useState<{
    type: 'SUCCESS' | 'ERROR' | 'INFO' | null;
    title: string;
    message: string;
    booking?: any;
  }>({ type: null, title: '', message: '' });
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const html5ScannerRef = useRef<any>(null);
  const practiceScanThrottleRef = useRef(createScanThrottle(2000));

  // Admin Manual Time Entry State (ADMIN Only)
  const [bookingForManualTime, setBookingForManualTime] = useState<any>(null);
  const [manualTimeForm, setManualTimeForm] = useState({
    checkInDate: new Date().toISOString().slice(0, 10),
    checkInTime: '09:00',
    checkOutTime: '12:00',
    isCompleted: true,
    notes: '',
  });
  const [savingManualTime, setSavingManualTime] = useState(false);

  // Walk-in Modal State (Staff / Teacher / Admin)
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [walkInStudentSearch, setWalkInStudentSearch] = useState('');
  const [walkInForm, setWalkInForm] = useState({
    slotId: '',
    studentUserId: '',
    skillTopic: '',
    courseId: '',
    advisorName: '',
    notes: '',
  });
  const [savingWalkIn, setSavingWalkIn] = useState(false);

  // Room Modal & Management States
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [roomToEdit, setRoomToEdit] = useState<any>(null);
  const [roomForm, setRoomForm] = useState({
    code: '',
    name: '',
    location: '',
    capacity: 10,
    description: '',
  });
  const [savingRoom, setSavingRoom] = useState(false);

  // Settings State
  const [settingsForm, setSettingsForm] = useState({
    maxAdvanceDays: 7,
    minAdvanceHours: 12,
    checkInEarlyMinutes: 30,
    checkOutEarlyMinutes: 15,
    rulesNotice: '',
  });

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleTodayMonth = () => {
    const bkkToday = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
    const [y, m] = bkkToday.split('-').map(Number);
    setCurrentMonth(new Date(y, m - 1, 1));
    setSelectedDate(bkkToday);
  };

  // 1. Fetch All Initial Data
  const fetchData = async (manual = false) => {
    if (manual) setIsRefreshing(true);
    try {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth() + 1;

      const [slotsRes, roomsRes, bookingsRes, configRes, statsRes, coursesRes, kitsRes, usersRes] = await Promise.all([
        fetch(`/api/practice/slots?year=${year}&month=${month}`),
        fetch('/api/practice/rooms?includeInactive=true'),
        fetch(`/api/practice/bookings${currentUser?.role === 'USER' && !isTeacher ? `?userId=${currentUser.id}` : ''}`),
        fetch('/api/practice/config'),
        fetch(`/api/practice/stats${currentUser?.id ? `?userId=${currentUser.id}` : ''}`),
        fetch('/api/courses?compact=true&status=all'),
        fetch('/api/kits'),
        fetch('/api/users'),
      ]);

      if (slotsRes.ok) setSlots(await slotsRes.json());
      if (roomsRes.ok) {
        const rList = await roomsRes.json();
        setRooms(rList);
        if (rList.length > 0 && !createSlotForm.roomId) {
          setCreateSlotForm((prev) => ({ ...prev, roomId: rList[0].id }));
        }
      }
      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (configRes.ok) {
        const c = await configRes.json();
        setConfig(c);
        setSettingsForm({
          maxAdvanceDays: c.maxAdvanceDays || 7,
          minAdvanceHours: c.minAdvanceHours || 12,
          checkInEarlyMinutes: c.checkInEarlyMinutes !== undefined ? c.checkInEarlyMinutes : 30,
          checkOutEarlyMinutes: c.checkOutEarlyMinutes !== undefined ? c.checkOutEarlyMinutes : 15,
          rulesNotice: c.rulesNotice || '',
        });
      }
      if (statsRes.ok) setStats(await statsRes.json());
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (kitsRes.ok) setPracticeKits(await kitsRes.json());
      if (usersRes.ok) {
        const uList = await usersRes.json();
        // Filter approvers/teachers
        const tList = Array.isArray(uList)
          ? uList.filter(
              (u: any) =>
                u.role === 'APPROVER' ||
                u.email?.includes('teacher') ||
                u.name?.startsWith('อ.') ||
                u.name?.startsWith('ผศ.') ||
                u.name?.startsWith('รศ.') ||
                u.name?.startsWith('ดร.')
            )
          : [];
        setTeachers(tList);

        // Filter students (นิสิต) for Walk-in quick check-in
        const sList = Array.isArray(uList)
          ? uList.filter(
              (u: any) => u.role === 'USER' && !u.email?.includes('teacher')
            )
          : [];
        setStudents(sList);
      }
      setLastUpdated(new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.error('Error fetching practice data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentMonth, currentUser]);

  // Generate QR Code when QR modal opens (Level H + OLED Pure Black #000000 เพื่อความทนทานต่อแสงสะท้อนเพดานสูงสุด 30%)
  useEffect(() => {
    if (!activeBookingForQr) return;
    async function makeQr() {
      try {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        // สถาปัตยกรรมสร้าง QR Code สำหรับสแกนข้ามหน้าจอ (Screen-to-Camera):
        // 1. Error Correction Level 'H' ทนทานแสงสะท้อนและดวงไฟเพดานได้ถึง 30%
        // 2. Pure Pitch Black #000000 ปิดพิกเซล OLED เพื่อให้อัตราความเปรียบต่างสูงสุด
        // 3. Quiet Zone margin: 4 ป้องกันแสงล้นขอบ (Optical Blooming)
        const url = await QRCode.toDataURL(activeBookingForQr.qrCodeToken, {
          width: 480,
          margin: 4,
          errorCorrectionLevel: 'H',
          color: { dark: '#000000', light: '#ffffff' },
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error('QR generation error:', err);
      }
    }
    makeQr();
  }, [activeBookingForQr]);

  // Handle Camera Scanner for Station
  useEffect(() => {
    if (activeTab !== 'SCANNER' || !isCameraActive) {
      stopCameraScanner();
      return;
    }

    let isMounted = true;
    async function startCamera() {
      setCameraError(null);
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
        if (!isMounted) return;

        const container = document.getElementById('practice-qr-reader');
        if (!container) return;

        // สถาปัตยกรรม High-Performance Scanner: Native GPU BarcodeDetector + QR Code
        const scannerConfig = getOptimalCameraScannerConfig([
          Html5QrcodeSupportedFormats.QR_CODE,
        ]);

        const scanner = new Html5Qrcode('practice-qr-reader', scannerConfig);
        html5ScannerRef.current = scanner;

        const startConfig = getOptimalScanStartConfig({
          fps: 24,
          isWideScan: true,
        });

        await scanner.start(
          { facingMode: 'environment' },
          startConfig,
          (decodedText) => {
            practiceScanThrottleRef.current(decodedText, () => {
              playScanSuccessBeep();
              handleProcessScannedCode(decodedText);
            });
          },
          () => {}
        );
      } catch (err: any) {
        if (isMounted) {
          setCameraError(err?.message || 'ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตการใช้กล้อง');
        }
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      stopCameraScanner();
    };
  }, [activeTab, isCameraActive]);

  const stopCameraScanner = async () => {
    if (html5ScannerRef.current) {
      try {
        await html5ScannerRef.current.stop();
        html5ScannerRef.current.clear();
      } catch (e) {}
      html5ScannerRef.current = null;
    }
  };

  // 1.5 Actions: Create Open Session (Staff / Teacher)
  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createSlotForm.roomId || !createSlotForm.date || !createSlotForm.startTime || !createSlotForm.endTime) {
      alert('กรุณากรอกข้อมูลห้อง, วันที่ และช่วงเวลาให้ครบถ้วน');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/practice/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: createSlotForm.roomId,
          date: createSlotForm.date,
          startTime: createSlotForm.startTime,
          endTime: createSlotForm.endTime,
          maxCapacity: Number(createSlotForm.maxCapacity) || 6,
          isOpen: createSlotForm.isOpen,
          closeReason: createSlotForm.closeReason || null,
          availableSkills: createSlotForm.availableSkills || null,
        }),
      });

      if (res.ok) {
        alert('สร้างรอบเปิดห้องแล็บสำเร็จ!');
        setShowCreateSlotModal(false);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'ไม่สามารถสร้างรอบเวลาได้');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSubmitting(false);
    }
  };

  // 1.6 Actions: Open Edit Slot Modal
  const handleOpenEditSlotModal = (slot: any) => {
    setSlotToEdit(slot);
    setEditSlotForm({
      roomId: slot.roomId,
      date: new Date(slot.date).toISOString().slice(0, 10),
      startTime: slot.startTime,
      endTime: slot.endTime,
      maxCapacity: slot.maxCapacity,
      isOpen: slot.isOpen,
      closeReason: slot.closeReason || '',
      availableSkills: slot.availableSkills || '',
    });
  };

  // 1.7 Actions: Update Slot
  const handleUpdateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotToEdit) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/slots/${slotToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: editSlotForm.roomId,
          date: editSlotForm.date,
          startTime: editSlotForm.startTime,
          endTime: editSlotForm.endTime,
          maxCapacity: Number(editSlotForm.maxCapacity) || 6,
          isOpen: editSlotForm.isOpen,
          closeReason: editSlotForm.isOpen ? null : (editSlotForm.closeReason?.trim() || null),
          availableSkills: editSlotForm.availableSkills || null,
        }),
      });

      if (res.ok) {
        alert('แก้ไขข้อมูลรอบเวลาสำเร็จ!');
        setSlotToEdit(null);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาดในการแก้ไขรอบเวลา');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSubmitting(false);
    }
  };

  // 1.8 Actions: Delete Slot
  const handleDeleteSlot = async (slotId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรอบเวลานี้ออกจากระบบ? หากมีนิสิตจองแล้วจะไม่สามารถลบได้')) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/slots/${slotId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        alert('ลบรอบเวลาเรียบร้อยแล้ว');
        setSlotToEdit(null);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'ไม่สามารถลบรอบเวลานี้ได้');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSubmitting(false);
    }
  };



  // 3. Actions: Toggle Slot Open/Closed
  const handleToggleSlot = async () => {
    if (!slotToToggle) return;
    setSubmitting(true);
    try {
      const newIsOpen = !slotToToggle.isOpen;
      const res = await fetch(`/api/practice/slots/${slotToToggle.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isOpen: newIsOpen,
          closeReason: newIsOpen ? null : (closeReasonInput?.trim() || null),
        }),
      });

      if (res.ok) {
        setSlotToToggle(null);
        setCloseReasonInput('');
        fetchData();
      } else {
        alert('เกิดข้อผิดพลาดในการปรับสถานะรอบเวลา');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Actions: Approve / Reject Booking
  const handleApproveBooking = async (bookingId: string) => {
    if (!confirm('ยืนยันอนุมัติให้นิสิตเข้าฝึกปฏิบัติการในรอบเวลานี้?')) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'APPROVE',
          userId: currentUser?.id,
        }),
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('เกิดข้อผิดพลาดในการอนุมัติ');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    const reason = prompt('กรุณาระบุเหตุผลที่ไม่อนุมัติคำขอ:');
    if (reason === null) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/bookings/${bookingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'REJECT',
          userId: currentUser?.id,
          reason,
        }),
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('เกิดข้อผิดพลาด');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  // 5. Actions: QR Check-in / Check-out Processor
  const handleProcessScannedCode = async (rawCode: string) => {
    if (!rawCode) return;
    const cleanToken = rawCode.trim();
    setProcessingManualCode(true);

    try {
      // First fetch booking details
      const getRes = await fetch(`/api/practice/bookings/${encodeURIComponent(cleanToken)}`);
      if (!getRes.ok) {
        setScannerStatus({
          type: 'ERROR',
          title: 'ไม่พบข้อมูลคำขอในระบบ',
          message: `ไม่พบรหัส Token: ${cleanToken} ในฐานข้อมูล`,
        });
        return;
      }

      const booking = await getRes.json();

      // Determine action: If not checked in, check in; if checked in, check out
      const action = booking.status === 'CHECKED_IN' ? 'CHECK_OUT' : 'CHECK_IN';

      const updateRes = await fetch(`/api/practice/bookings/${booking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId: currentUser?.id }),
      });

      const result = await updateRes.json();

      if (updateRes.ok) {
        if (action === 'CHECK_IN') {
          setScannerStatus({
            type: 'SUCCESS',
            title: 'เช็คอินเข้าห้องแล็บสำเร็จ!',
            message: `นิสิต: ${formatUserName(booking.user)} (${booking.user?.studentId || '-'}) เช็คอินเข้า ${booking.slot?.room?.name} เวลา ${new Date().toLocaleTimeString('th-TH')}`,
            booking: result.booking,
          });
        } else {
          setScannerStatus({
            type: 'SUCCESS',
            title: 'เช็คเอาท์เสร็จสิ้น!',
            message: `นิสิต: ${formatUserName(booking.user)} เสร็จสิ้นการฝึกหัตถการ "${booking.skillTopic}" รวมเวลาฝึกจริง: ${result.booking?.actualMinutes || 0} นาที`,
            booking: result.booking,
          });
        }
        fetchData();
        setManualCodeInput('');
      } else {
        setScannerStatus({
          type: 'ERROR',
          title: 'ไม่สามารถทำรายการได้',
          message: result.error || 'เกิดข้อผิดพลาดในการบันทึกเวลา',
          booking,
        });
      }
    } catch (err: any) {
      setScannerStatus({
        type: 'ERROR',
        title: 'Network Error',
        message: err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ',
      });
    } finally {
      setProcessingManualCode(false);
    }
  };

  // 5.1 Actions: 1-Click Direct Check-in / Check-out (No QR required)
  const handleDirectCheckInOut = async (booking: any) => {
    if (!booking?.id) return;
    const action = booking.status === 'CHECKED_IN' ? 'CHECK_OUT' : 'CHECK_IN';
    const actionLabel = action === 'CHECK_IN' ? 'เช็คอินเข้าห้องแล็บ' : 'เช็คเอาท์จบการฝึก';
    const studentName = formatUserName(booking.user) || booking.user?.name || 'นิสิต';

    if (!confirm(`ยืนยันการ${actionLabel} ของ ${studentName} (${booking.bookingNumber})?`)) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/bookings/${booking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId: currentUser?.id }),
      });
      const result = await res.json();

      if (res.ok) {
        if (action === 'CHECK_IN') {
          setScannerStatus({
            type: 'SUCCESS',
            title: 'เช็คอินเข้าห้องแล็บสำเร็จ!',
            message: `นิสิต: ${studentName} (${booking.user?.studentId || '-'}) เช็คอินเข้า ${booking.slot?.room?.name || 'ห้องปฏิบัติการ'} เวลา ${new Date().toLocaleTimeString('th-TH')}`,
            booking: result.booking,
          });
        } else {
          setScannerStatus({
            type: 'SUCCESS',
            title: 'เช็คเอาท์เสร็จสิ้น!',
            message: `นิสิต: ${studentName} เสร็จสิ้นการฝึกหัตถการ "${booking.skillTopic}" รวมเวลาฝึกจริง: ${result.booking?.actualMinutes || 0} นาที`,
            booking: result.booking,
          });
        }
        fetchData();
      } else {
        const errMsg = result.error || 'เกิดข้อผิดพลาดในการบันทึกเวลา';
        setScannerStatus({
          type: 'ERROR',
          title: 'ไม่สามารถบันทึกเวลาได้',
          message: errMsg,
          booking,
        });
        alert(errMsg);
      }
    } catch (err: any) {
      alert(err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSubmitting(false);
    }
  };

  // 5.2 Actions: Open & Save Admin Manual / Retroactive Time Modal (ADMIN Only)
  const handleOpenManualTimeModal = (booking: any) => {
    if (!isAdmin || !booking) return;

    const refDateObj = booking.checkInTime
      ? new Date(booking.checkInTime)
      : booking.slot?.date
      ? new Date(booking.slot.date)
      : new Date();

    const dateStr = refDateObj.toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
    const inTimeStr = booking.checkInTime
      ? new Date(booking.checkInTime).toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Bangkok',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      : booking.slot?.startTime || '09:00';

    const outTimeStr = booking.checkOutTime
      ? new Date(booking.checkOutTime).toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Bangkok',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      : booking.slot?.endTime || '12:00';

    setManualTimeForm({
      checkInDate: dateStr,
      checkInTime: inTimeStr,
      checkOutTime: outTimeStr,
      isCompleted: booking.status === 'COMPLETED' || Boolean(booking.checkOutTime) || true,
      notes: '',
    });
    setBookingForManualTime(booking);
  };

  const handleSaveManualTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !bookingForManualTime || !currentUser?.id) return;

    if (!manualTimeForm.checkInDate || !manualTimeForm.checkInTime) {
      alert('กรุณาระบุวันที่และเวลาเช็คอิน');
      return;
    }

    const customCheckInTime = `${manualTimeForm.checkInDate}T${manualTimeForm.checkInTime}:00+07:00`;
    let customCheckOutTime: string | null = null;

    if (manualTimeForm.isCompleted) {
      if (!manualTimeForm.checkOutTime) {
        alert('กรุณาระบุเวลาเช็คเอาท์');
        return;
      }
      customCheckOutTime = `${manualTimeForm.checkInDate}T${manualTimeForm.checkOutTime}:00+07:00`;
      if (new Date(customCheckOutTime) <= new Date(customCheckInTime)) {
        alert('เวลาเช็คเอาท์ต้องมากกว่าเวลาเช็คอิน');
        return;
      }
    }

    setSavingManualTime(true);
    try {
      const res = await fetch(`/api/practice/bookings/${bookingForManualTime.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'MANUAL_TIME_LOG',
          userId: currentUser.id,
          customCheckInTime,
          customCheckOutTime,
          notes: manualTimeForm.notes.trim(),
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setScannerStatus({
          type: 'SUCCESS',
          title: 'บันทึกเวลาโดยผู้ดูแลระบบสำเร็จ!',
          message: `อัปเดตเวลาเข้าฝึกของ ${formatUserName(bookingForManualTime.user)} (${bookingForManualTime.bookingNumber})${result.booking?.actualMinutes ? ` รวม ${result.booking.actualMinutes} นาที` : ' เรียบร้อย'}`,
          booking: result.booking,
        });
        setBookingForManualTime(null);
        fetchData();
      } else {
        alert(result.error || 'เกิดข้อผิดพลาดในการบันทึกเวลา');
      }
    } catch (err: any) {
      alert(err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSavingManualTime(false);
    }
  };

  // 5.3 Actions: Walk-in Modal & Submission (Staff / Teacher / Admin)
  const handleOpenWalkInModal = () => {
    const todayBkk = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
    const openSlots = slots.filter((s) => s.isOpen);
    const preferredSlot =
      openSlots.find(
        (s) => new Date(s.date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' }) === todayBkk
      ) || openSlots[0];

    setWalkInStudentSearch('');
    setWalkInForm({
      slotId: preferredSlot?.id || '',
      studentUserId: '',
      skillTopic: '',
      courseId: '',
      advisorName: '',
      notes: '',
    });
    setShowWalkInModal(true);
  };

  const handleSaveWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id) return;
    if (!walkInForm.slotId || !walkInForm.studentUserId || !walkInForm.skillTopic.trim()) {
      alert('กรุณาเลือกรอบเวลา เลือกนิสิต และระบุหัวข้อหัตถการ');
      return;
    }

    setSavingWalkIn(true);
    try {
      const res = await fetch('/api/practice/bookings/walk-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorUserId: currentUser.id,
          slotId: walkInForm.slotId,
          studentUserId: walkInForm.studentUserId,
          skillTopic: walkInForm.skillTopic.trim(),
          courseId: walkInForm.courseId || null,
          advisorName: walkInForm.advisorName || null,
          notes: walkInForm.notes.trim(),
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setScannerStatus({
          type: 'SUCCESS',
          title: 'บันทึก Walk-in และเช็คอินเข้าห้องแล็บสำเร็จ!',
          message: `นิสิต: ${formatUserName(result.booking?.user)} เช็คอินเข้า ${result.booking?.slot?.room?.name || 'ห้องปฏิบัติการ'} (${result.booking?.bookingNumber})`,
          booking: result.booking,
        });
        setShowWalkInModal(false);
        fetchData();
      } else {
        alert(result.error || 'เกิดข้อผิดพลาดในการบันทึก Walk-in');
      }
    } catch (err: any) {
      alert(err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSavingWalkIn(false);
    }
  };

  // 5.5 Actions: Add/Edit Room
    // Toggle Room Active/Inactive (Open/Closed for booking)
  const handleToggleRoomStatus = async (room: any) => {
    const newStatus = !room.isActive;
    const actionText = newStatus ? 'เปิดให้จองห้อง' : 'ปิดงดรับจองห้องชั่วคราว';
    if (!confirm(`คุณต้องการ ${actionText} "${room.name}" ใช่หรือไม่?`)) return;

    try {
      const res = await fetch(`/api/practice/rooms/${room.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: newStatus }),
      });

      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะห้อง');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    }
  };

  // Auto generate standard slots for weekdays of current month
  const handleAutoGenerateStandardSlots = async () => {
    const activeRooms = rooms.filter((r) => r.isActive !== false);
    if (activeRooms.length === 0) {
      alert('ไม่มีห้องปฏิบัติการที่เปิดใช้งานอยู่ กรุณาเปิดใช้งานห้องปฏิบัติการก่อน');
      return;
    }

    const thaiMonth = currentMonth.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
    const confirmMsg = `ระบบจะสร้างรอบเวลามาตรฐาน (09:00 - 12:00 น. และ 13:00 - 16:00 น.) ให้กับ ${activeRooms.length} ห้องที่เปิดใช้งาน สำหรับวันจันทร์ - ศุกร์ ในเดือน ${thaiMonth}\n\nต้องการดำเนินการต่อหรือไม่?`;
    if (!confirm(confirmMsg)) return;

    setSubmitting(true);
    try {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const slotsToCreate: any[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(year, month, day);
        const dayOfWeek = d.getDay();
        // Only Monday - Friday (1 - 5)
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

          for (const room of activeRooms) {
            const morningExists = slots.some(
              (s) =>
                s.roomId === room.id &&
                new Date(s.date).toISOString().slice(0, 10) === dateStr &&
                s.startTime === '09:00'
            );
            if (!morningExists) {
              slotsToCreate.push({
                roomId: room.id,
                date: dateStr,
                startTime: '09:00',
                endTime: '12:00',
                maxCapacity: room.capacity || 6,
                isOpen: true,
                closeReason: '',
                availableSkills: 'ฝึกทักษะการพยาบาลพื้นฐาน, ให้ยา, ทำแผล',
              });
            }

            const afternoonExists = slots.some(
              (s) =>
                s.roomId === room.id &&
                new Date(s.date).toISOString().slice(0, 10) === dateStr &&
                s.startTime === '13:00'
            );
            if (!afternoonExists) {
              slotsToCreate.push({
                roomId: room.id,
                date: dateStr,
                startTime: '13:00',
                endTime: '16:00',
                maxCapacity: room.capacity || 6,
                isOpen: true,
                closeReason: '',
                availableSkills: 'ฝึกทักษะหัตถการทางการพยาบาล, CPR, ใส่สายยาง',
              });
            }
          }
        }
      }

      if (slotsToCreate.length === 0) {
        alert('มีรอบเวลามาตรฐานในเดือนนี้ครบถ้วนแล้ว');
        return;
      }

      const res = await fetch('/api/practice/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slots: slotsToCreate }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`สร้างรอบเวลามาตรฐานสำเร็จเรียบร้อยแล้ว จำนวน ${data.count || slotsToCreate.length} รอบ!`);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาดในการสร้างรอบเวลา');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenAddRoomModal = () => {
    setRoomToEdit(null);
    setRoomForm({
      code: `LAB-SIM-0${rooms.length + 1}`,
      name: '',
      location: '',
      capacity: 10,
      description: '',
    });
    setShowAddRoomModal(true);
  };

  const handleOpenEditRoomModal = (room: any) => {
    setRoomToEdit(room);
    setRoomForm({
      code: room.code,
      name: room.name,
      location: room.location || '',
      capacity: room.capacity || 10,
      description: room.description || '',
    });
    setShowAddRoomModal(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.code || !roomForm.name) {
      alert('กรุณากรอกรหัสและชื่อห้องปฏิบัติการ');
      return;
    }
    setSavingRoom(true);
    try {
      const url = roomToEdit ? `/api/practice/rooms/${roomToEdit.id}` : '/api/practice/rooms';
      const method = roomToEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomForm),
      });

      if (res.ok) {
        const saved = await res.json();
        alert(roomToEdit ? 'แก้ไขข้อมูลห้องสำเร็จ!' : 'เพิ่มห้องปฏิบัติการใหม่สำเร็จ!');
        setShowAddRoomModal(false);
        // If creating from slot modal, auto-select this new room
        if (!roomToEdit) {
          setCreateSlotForm((prev) => ({ ...prev, roomId: saved.id }));
        }
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาดในการบันทึกห้อง');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = async (roomId: string, roomName: string) => {
    if (!confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบหรือปิดการใช้งาน "${roomName}"?`)) return;
    try {
      const res = await fetch(`/api/practice/rooms/${roomId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      alert(data.message || 'ดำเนินการเรียบร้อย');
      fetchData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการลบห้อง');
    }
  };

  // 6. Actions: Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/practice/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });

      if (res.ok) {
        alert('บันทึกการตั้งค่านโยบายการจองห้องแล็บเรียบร้อยแล้ว');
        fetchData();
      } else {
        alert('เกิดข้อผิดพลาดในการบันทึก');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper: Render Skill Tags
  const renderSkillTags = (availableSkills?: string | null, maxTags = 3) => {
    if (!availableSkills || !availableSkills.trim()) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>ฝึกทักษะทั่วไป / อิสระ</span>
        </span>
      );
    }
    const skills = availableSkills.split(',').map((s) => s.trim()).filter(Boolean);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {skills.slice(0, maxTags).map((skill, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/70 px-2 py-0.5 rounded-lg border border-teal-200/80 dark:border-teal-800/80 shadow-2xs"
          >
            <Stethoscope className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            <span>{skill}</span>
          </span>
        ))}
        {skills.length > maxTags && (
          <span
            className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded cursor-help"
            title={skills.join(', ')}
          >
            +{skills.length - maxTags} หัตถการ
          </span>
        )}
      </div>
    );
  };

  // Helper: Filter slots by room + unified skill/room search
  const filteredSlots = slots.filter((s) => {
    if (selectedRoomId !== 'ALL' && s.roomId !== selectedRoomId) return false;
    if (slotSearch.trim()) {
      const q = slotSearch.toLowerCase().trim();
      const matchRoom = s.room?.name?.toLowerCase().includes(q) || s.room?.code?.toLowerCase().includes(q);
      const matchSkills = s.availableSkills?.toLowerCase().includes(q);
      const matchDate = getCleanSlotDateStr(s.date).toLowerCase().includes(q);
      return Boolean(matchRoom || matchSkills || matchDate);
    }
    return true;
  });

  // Helper: Map of current user's active bookings by slotId (for "จองแล้ว ✓" cues)
  const userBookedSlotMap = new Map<string, any>();
  if (currentUser?.id) {
    bookings.forEach((b) => {
      if (
        b.userId === currentUser.id &&
        ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(b.status) &&
        b.slotId &&
        !userBookedSlotMap.has(b.slotId)
      ) {
        userBookedSlotMap.set(b.slotId, b);
      }
    });
  }

  // Helper: Evaluate booking window state for any slot (PAST / OUT_OF_WINDOW / BOOKABLE)
  const getSlotWindowState = (slot: any): 'PAST' | 'OUT_OF_WINDOW' | 'BOOKABLE' => {
    const cleanDate = getCleanSlotDateStr(slot?.date);
    if (!cleanDate || !slot?.startTime) return 'BOOKABLE';
    const startDt = new Date(`${cleanDate}T${slot.startTime}:00+07:00`);
    if (isNaN(startDt.getTime())) return 'BOOKABLE';
    const now = new Date();
    if (startDt < now) return 'PAST';
    const maxAdvanceDays = Number(config?.maxAdvanceDays) || 7;
    const maxFutureDate = new Date(now.getTime() + maxAdvanceDays * 24 * 60 * 60 * 1000);
    const bkkMaxStr = new Date(maxFutureDate.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const maxEndOfDay = new Date(`${bkkMaxStr}T23:59:59+07:00`);
    if (startDt > maxEndOfDay) return 'OUT_OF_WINDOW';
    return 'BOOKABLE';
  };

  // Filtered slots for Compact Table & List Search
  const tableFilteredSlots = filteredSlots.filter((slot) => {
    const seat = getSlotRemainingSeats(slot);
    const isEffectivelyFull = seat.remainingSeats <= 0;
    if (slotStatusFilter === 'OPEN' && (!slot.isOpen || isEffectivelyFull)) return false;
    if (slotStatusFilter === 'FULL' && (!slot.isOpen || !isEffectivelyFull)) return false;
    if (slotStatusFilter === 'CLOSED' && slot.isOpen) return false;
    return true;
  });

  // Helper: Filter bookings
  const filteredBookings = bookings.filter((b) => {
    if (bookingStatusFilter !== 'ALL' && b.status !== bookingStatusFilter) return false;
    if (bookingSearch.trim()) {
      const q = bookingSearch.toLowerCase().trim();
      const matchNum = b.bookingNumber?.toLowerCase().includes(q);
      const matchName = formatUserName(b.user)?.toLowerCase().includes(q) || b.user?.name?.toLowerCase().includes(q);
      const matchStudentId = b.user?.studentId?.toLowerCase().includes(q);
      const matchSkill = b.skillTopic?.toLowerCase().includes(q);
      const matchRoom = b.slot?.room?.name?.toLowerCase().includes(q) || b.slot?.room?.code?.toLowerCase().includes(q);
      const matchAdvisor = b.advisorName?.toLowerCase().includes(q);
      const matchKit = b.practiceKit?.name?.toLowerCase().includes(q);
      return matchNum || matchName || matchStudentId || matchSkill || matchRoom || matchAdvisor || matchKit;
    }
    return true;
  });

  // Helper: Bookings ready for Quick Search at Time-Recording Station
  const todayBkkStr = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' });
  const stationMatchedBookings = bookings
    .filter((b) => {
      const q = stationStudentSearch.toLowerCase().trim();
      const isActiveStatus = b.status === 'APPROVED' || b.status === 'CHECKED_IN';
      if (!q) {
        if (!isActiveStatus) return false;
        const slotDateBkk = b.slot?.date
          ? new Date(b.slot.date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' })
          : '';
        return b.status === 'CHECKED_IN' || slotDateBkk === todayBkkStr;
      }
      // If searching explicitly: match APPROVED/CHECKED_IN for staff, or PENDING/COMPLETED too if Admin wants retroactive time entry
      const allowedStatus = isActiveStatus || (isAdmin && (b.status === 'PENDING' || b.status === 'COMPLETED'));
      if (!allowedStatus) return false;

      const fullName = formatUserName(b.user)?.toLowerCase() || '';
      const rawName = b.user?.name?.toLowerCase() || '';
      const sid = b.user?.studentId?.toLowerCase() || '';
      const bNum = b.bookingNumber?.toLowerCase() || '';
      const skill = b.skillTopic?.toLowerCase() || '';
      const roomName = b.slot?.room?.name?.toLowerCase() || '';
      return fullName.includes(q) || rawName.includes(q) || sid.includes(q) || bNum.includes(q) || skill.includes(q) || roomName.includes(q);
    })
    .sort((a, b) => {
      // CHECKED_IN first so staff can easily check them out
      if (a.status === 'CHECKED_IN' && b.status !== 'CHECKED_IN') return -1;
      if (b.status === 'CHECKED_IN' && a.status !== 'CHECKED_IN') return 1;
      return new Date(b.slot?.date || 0).getTime() - new Date(a.slot?.date || 0).getTime();
    });

  // Helper: Open slots sorted with today's slots first for Walk-in modal
  const walkInOpenSlots = slots
    .filter((s) => s.isOpen)
    .sort((a, b) => {
      const aDate = a.date ? new Date(a.date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' }) : '';
      const bDate = b.date ? new Date(b.date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Bangkok' }) : '';
      if (aDate === todayBkkStr && bDate !== todayBkkStr) return -1;
      if (bDate === todayBkkStr && aDate !== todayBkkStr) return 1;
      return `${aDate} ${a.startTime}`.localeCompare(`${bDate} ${b.startTime}`);
    });

  const walkInFilteredStudents = students.filter((u) => {
    const q = walkInStudentSearch.toLowerCase().trim();
    if (!q) return true;
    const fullName = formatUserName(u)?.toLowerCase() || '';
    const sid = u.studentId?.toLowerCase() || '';
    const email = u.email?.toLowerCase() || '';
    const dept = u.department?.toLowerCase() || '';
    return fullName.includes(q) || sid.includes(q) || email.includes(q) || dept.includes(q);
  });

  // Live preview of manual duration in Admin Modal
  const manualCalculatedMinutes = (() => {
    if (!manualTimeForm.isCompleted || !manualTimeForm.checkInDate || !manualTimeForm.checkInTime || !manualTimeForm.checkOutTime) {
      return null;
    }
    const startMs = new Date(`${manualTimeForm.checkInDate}T${manualTimeForm.checkInTime}:00+07:00`).getTime();
    const endMs = new Date(`${manualTimeForm.checkInDate}T${manualTimeForm.checkOutTime}:00+07:00`).getTime();
    if (isNaN(startMs) || isNaN(endMs) || endMs <= startMs) return -1;
    return Math.round((endMs - startMs) / 60000);
  })();

  // Monthly Calendar Grid Generator
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Calendar cells: 42 cells (6 rows x 7 cols)
  const calendarCells = [];
  // 1. Previous month padding
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const d = new Date(year, month - 1, dayNum);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    calendarCells.push({
      dateStr,
      dayNumber: dayNum,
      isCurrentMonth: false,
      isToday: false,
    });
  }
  // 2. Current month days (Bangkok local date for accurate Today highlight)
  const todayDateStr = todayBkkStr;
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    calendarCells.push({
      dateStr,
      dayNumber: dayNum,
      isCurrentMonth: true,
      isToday: dateStr === todayDateStr,
    });
  }
  // 3. Next month padding
  const remainingCells = 42 - calendarCells.length;
  for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
    const d = new Date(year, month + 1, dayNum);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    calendarCells.push({
      dateStr,
      dayNumber: dayNum,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  // Group slots by dateStr for fast lookup in calendar
  const slotsByDate: Record<string, any[]> = {};
  filteredSlots.forEach((slot) => {
    const dStr = getCleanSlotDateStr(slot.date);
    if (!slotsByDate[dStr]) slotsByDate[dStr] = [];
    slotsByDate[dStr].push(slot);
  });

  // Slots for the currently selected date (detail sidebar / list)
  const selectedDateSlots = filteredSlots.filter((slot) => {
    return getCleanSlotDateStr(slot.date) === selectedDate;
  });

  // Quick Book Strip: Next 6 upcoming open bookable slots within advance window
  const quickBookSlots = filteredSlots
    .filter((slot) => {
      if (!slot.isOpen) return false;
      const seat = getSlotRemainingSeats(slot);
      if (seat.remainingSeats <= 0) return false;
      return getSlotWindowState(slot) === 'BOOKABLE';
    })
    .sort((a, b) => {
      const aKey = `${getCleanSlotDateStr(a.date)} ${a.startTime}`;
      const bKey = `${getCleanSlotDateStr(b.date)} ${b.startTime}`;
      return aKey.localeCompare(bKey);
    })
    .slice(0, 6);

  // Format relative day label for Quick Book Strip (วันนี้ / พรุ่งนี้ / พ. 23 ธ.ค.)
  const tomorrowBkkStr = (() => {
    const [ty, tm, td] = todayBkkStr.split('-').map(Number);
    const d = new Date(Date.UTC(ty, tm - 1, td + 1, 12, 0, 0));
    return d.toISOString().slice(0, 10);
  })();
  const formatQuickDayLabel = (dateStr: string) => {
    if (dateStr === todayBkkStr) return 'วันนี้';
    if (dateStr === tomorrowBkkStr) return 'พรุ่งนี้';
    const [sy, sm, sd] = dateStr.split('-').map(Number);
    if (isNaN(sy) || isNaN(sm) || isNaN(sd)) return dateStr;
    return new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0)).toLocaleDateString('th-TH', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  // Thai Month Display string, e.g. "กันยายน 2569"
  const thaiMonthDisplay = currentMonth.toLocaleDateString('th-TH', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header & Stats Banner - Luminous Rose/Coral & Teal Clinical Practice Card */}
      <div className="relative bg-gradient-to-r from-rose-50/70 via-white to-pink-50/60 dark:from-slate-900 dark:via-slate-850 dark:to-rose-950/40 rounded-3xl p-6 sm:p-8 border border-rose-200/80 dark:border-rose-900/60 shadow-lg shadow-rose-900/5 dark:shadow-black/20">
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute right-0 top-0 w-96 h-96 bg-rose-400/15 dark:bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-teal-400/15 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-rose-100/80 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200/90 dark:border-rose-800/80 text-xs font-bold uppercase tracking-wide mb-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              ระบบบริหารการฝึกทักษะด้วยตนเอง (Self-Practice Skill Lab)
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              ตารางขอเข้าฝึกปฏิบัติการด้วยตนเองของนิสิต
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              เปิดให้จองล่วงหน้าได้สูงสุด {config?.maxAdvanceDays || 7} วัน พร้อมระบบสแกน QR Code เช็คอิน-เช็คเอาท์
              เพื่อบันทึกและประเมินชั่วโมงการฝึกปฏิบัติการจริงอัตโนมัติ
            </p>
          </div>

          {/* KPI Mini-Cards */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 px-4 py-3 rounded-2xl shadow-xs">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">กำลังฝึกอยู่ในแล็บ</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                {stats?.activeNow || 0} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">คน</span>
              </div>
            </div>

            <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 px-4 py-3 rounded-2xl shadow-xs">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">ชั่วโมงฝึกสะสมรวม</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                {stats?.totalPracticeHours || '0.0'} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">ชม.</span>
              </div>
            </div>

            {stats?.pendingApprovals > 0 && (
              <div className="bg-amber-50 dark:bg-amber-950/40 backdrop-blur-md border border-amber-200 dark:border-amber-800/60 px-4 py-3 rounded-2xl shadow-xs">
                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">รออาจารย์อนุมัติ</div>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1">
                  <Clock className="w-5 h-5 text-amber-500" />
                  {stats.pendingApprovals} <span className="text-xs font-normal text-amber-700 dark:text-amber-300">รายการ</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800 relative z-10">
          <button
            onClick={() => setActiveTab('TIMETABLE')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'TIMETABLE'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>ตารางรอบเวลา & จองเข้าฝึก (Timetable)</span>
          </button>

          <button
            onClick={() => setActiveTab('BOOKINGS')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'BOOKINGS'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>รายการคำขอ & การอนุมัติ ({bookings.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('SCANNER');
              setIsCameraActive(true);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'SCANNER'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>จุดบันทึกเวลาเข้า-ออก (QR / ค้นหานิสิต)</span>
          </button>

          <button
            onClick={() => setActiveTab('HOURS_LOG')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'HOURS_LOG'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/25 font-black'
                : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>📊 สรุปชั่วโมงฝึกสะสม (Logbook)</span>
          </button>

          {canManageSlots && (
            <button
              onClick={() => setActiveTab('SETTINGS')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'SETTINGS'
                  ? 'bg-slate-800 text-white shadow-md shadow-slate-800/25'
                  : 'bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>ตั้งค่าระบบจอง</span>
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            {lastUpdated && (
              <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                อัปเดตล่าสุด: {lastUpdated}
              </span>
            )}
            <button
              onClick={() => fetchData(true)}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/90 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700 shadow-2xs transition cursor-pointer disabled:opacity-60"
              title="รีเฟรชข้อมูลตารางและการจองทันที"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-rose-600 dark:text-rose-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'กำลังโหลด...' : 'รีเฟรช'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: TIMETABLE & CALENDAR VIEW */}
      {activeTab === 'TIMETABLE' && (
        <div className="space-y-5">
          {/* 1. COMPACT ROOM FILTER CHIPS + SKILL SEARCH + COLLAPSIBLE STAFF ROOM MANAGER */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
            {/* Search & Staff Action Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Unified Skill / Room Search */}
              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="ค้นหาหัตถการที่จะฝึก (เช่น ฉีดยา, OSCE, สายสวน) หรือชื่อห้อง..."
                  value={slotSearch}
                  onChange={(e) => setSlotSearch(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-9 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/25 focus:border-rose-500 transition"
                />
                {slotSearch && (
                  <button
                    type="button"
                    onClick={() => setSlotSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                    title="ล้างคำค้นหา"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Staff / Teacher Quick Controls */}
              {canManageSlots && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRoomManagement(!showRoomManagement)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                      showRoomManagement
                        ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Building className="w-3.5 h-3.5 text-rose-500" />
                    <span>จัดการห้อง ({rooms.length})</span>
                    {showRoomManagement ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleAutoGenerateStandardSlots}
                    disabled={submitting}
                    className="px-3 py-2 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                    title="สร้างรอบเวลา 09:00-12:00 และ 13:00-16:00 อัตโนมัติสำหรับวันจันทร์-ศุกร์ ในเดือนที่เลือก"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>สร้างรอบอัตโนมัติ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCreateSlotForm({
                        roomId: rooms.length > 0 ? rooms[0].id : '',
                        date: selectedDate || todayBkkStr,
                        startTime: '13:00',
                        endTime: '16:00',
                        maxCapacity: 6,
                        isOpen: true,
                        closeReason: '',
                        availableSkills: '',
                      });
                      setShowCreateSlotModal(true);
                    }}
                    className="px-3.5 py-2 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white rounded-xl text-xs font-bold shadow-sm shadow-rose-600/20 flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>สร้างรอบเปิดแล็บ</span>
                  </button>
                </div>
              )}
            </div>

            {/* 1-Row Compact Room Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedRoomId('ALL')}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  selectedRoomId === 'ALL'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>ทุกห้อง ({rooms.length})</span>
              </button>

              {rooms.map((room) => {
                const isRoomOpen = room.isActive !== false;
                const isSelectedRoom = selectedRoomId === room.id;
                return (
                  <button
                    type="button"
                    key={room.id}
                    onClick={() => setSelectedRoomId(isSelectedRoom ? 'ALL' : room.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                      isSelectedRoom
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : !isRoomOpen
                        ? 'bg-rose-50/50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-900/60 opacity-80 hover:opacity-100'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'
                    }`}
                    title={`${room.name}${room.location ? ` • ${room.location}` : ''} (${isRoomOpen ? 'เปิดให้จอง' : 'ปิดบริการชั่วคราว'})`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isSelectedRoom ? 'bg-white' : isRoomOpen ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <span className="font-mono text-[10px] opacity-85">{room.code}</span>
                    <span className="max-w-[160px] truncate">{room.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Collapsible Staff Room Management Panel */}
            {canManageSlots && showRoomManagement && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    จัดการเปิด/ปิดรับจองหรือแก้ไขรายละเอียดห้องปฏิบัติการทักษะ
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenAddRoomModal}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มห้องปฏิบัติการใหม่</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {rooms.map((room) => {
                    const isOpen = room.isActive !== false;
                    return (
                      <div
                        key={room.id}
                        className={`rounded-2xl p-4 border transition flex flex-col justify-between space-y-3 ${
                          isOpen
                            ? 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-700'
                            : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40 opacity-90'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/80 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                              {room.code}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isOpen
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                              <span>{isOpen ? 'เปิดให้จอง' : 'ปิดชั่วคราว'}</span>
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-2">
                            {room.name}
                          </h4>

                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                            {room.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                {room.location}
                              </span>
                            )}
                            <span>•</span>
                            <span>ความจุ {room.capacity || 10} คน/รอบ</span>
                          </div>

                          {room.description && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800 line-clamp-2">
                              {room.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleRoomStatus(room)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                              isOpen
                                ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300'
                                : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:hover:bg-emerald-900 dark:text-emerald-300'
                            }`}
                          >
                            {isOpen ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>ปิดรับจองห้องนี้</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>เปิดรับจองห้องนี้</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditRoomModal(room)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                              title="แก้ไขข้อมูลห้อง"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRoom(room.id, room.name)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                              title="ลบหรือปิดห้อง"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. QUICK BOOK SPOTLIGHT STRIP (NEXT AVAILABLE SLOTS WITHIN ADVANCE WINDOW) */}
          {!loading && (quickBookSlots.length > 0 || slotSearch.trim()) && (
            <div className="bg-gradient-to-r from-rose-50/80 via-white to-pink-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/30 rounded-3xl border border-rose-200/80 dark:border-rose-900/50 p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-800">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>รอบว่างพร้อมจองเร็วๆ นี้</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        ภายใน {config?.maxAdvanceDays || 7} วัน
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      กดเลือกรอบด้านล่างเพื่อเปิดฟอร์มจองด้านข้างได้ทันทีใน 1 คลิก
                    </p>
                  </div>
                </div>
                {slotSearch.trim() && (
                  <button
                    type="button"
                    onClick={() => setSlotSearch('')}
                    className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    ล้างคำค้น &quot;{slotSearch}&quot;
                  </button>
                )}
              </div>

              {quickBookSlots.length === 0 ? (
                <div className="py-4 px-4 rounded-2xl bg-white/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 text-center text-xs text-slate-500 dark:text-slate-400">
                  ไม่พบรอบว่างที่เปิดจองได้ในช่วง {config?.maxAdvanceDays || 7} วันนี้สำหรับคำค้น &quot;{slotSearch}&quot;
                </div>
              ) : (
                <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-visible no-scrollbar pb-1 md:pb-0">
                  {quickBookSlots.map((slot) => {
                    const seat = getSlotRemainingSeats(slot);
                    const dateStr = getCleanSlotDateStr(slot.date);
                    const myBooking = userBookedSlotMap.get(slot.id);
                    const isTodaySlot = dateStr === todayBkkStr;
                    const quickSkills = slot.availableSkills
                      ? String(slot.availableSkills).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 2)
                      : [];

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedDate(dateStr);
                          setActiveSlotForDrawer(slot);
                        }}
                        className={`min-w-[260px] md:min-w-0 text-left rounded-2xl p-3.5 border transition-all cursor-pointer group flex flex-col justify-between gap-2.5 shadow-2xs hover:shadow-md ${
                          myBooking
                            ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/70 hover:border-sky-400'
                            : 'bg-white dark:bg-slate-800/90 border-slate-200/90 dark:border-slate-700/80 hover:border-rose-400 dark:hover:border-rose-500'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                                isTodaySlot
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70'
                              }`}
                            >
                              <Calendar className="w-3 h-3" />
                              {formatQuickDayLabel(dateStr)}
                            </span>
                            {myBooking ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-100 dark:bg-sky-900/70 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-700">
                                <Check className="w-3 h-3 stroke-[3]" /> จองแล้ว
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                ว่าง {seat.remainingSeats}/{seat.maxCapacity} ที่
                              </span>
                            )}
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                              <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              <span>{slot.startTime} - {slot.endTime} น.</span>
                              <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded ml-auto shrink-0">
                                {slot.room?.code}
                              </span>
                            </div>
                            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate mt-0.5">
                              {slot.room?.name}
                            </div>
                          </div>

                          {quickSkills.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {quickSkills.map((sk) => (
                                <span
                                  key={sk}
                                  className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 truncate max-w-[140px]"
                                >
                                  {sk}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/70 text-[11px] font-bold">
                          <span className={myBooking ? 'text-sky-700 dark:text-sky-300' : 'text-rose-600 dark:text-rose-400'}>
                            {myBooking ? 'ดูสถานะ / QR Code' : 'จองรอบนี้เลย'}
                          </span>
                          <ArrowRight
                            className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${
                              myBooking ? 'text-sky-600 dark:text-sky-400' : 'text-rose-500'
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. CALENDAR CONTROLS & VIEW SWITCHER */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Left: Month Navigator & Today */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center bg-slate-100/80 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <button
                    onClick={handlePrevMonth}
                    title="เดือนก่อนหน้า"
                    className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 transition cursor-pointer shadow-none hover:shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="px-4 py-1 text-center min-w-[155px]">
                    <span className="text-sm font-black text-slate-900 dark:text-slate-100 capitalize block">
                      {thaiMonthDisplay}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      (พ.ศ. {currentMonth.getFullYear() + 543})
                    </span>
                  </div>
                  <button
                    onClick={handleNextMonth}
                    title="เดือนถัดไป"
                    className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 transition cursor-pointer shadow-none hover:shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <button
                  onClick={handleTodayMonth}
                  className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  วันนี้
                </button>
              </div>

              {/* Right: View Mode Toggle */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold self-start lg:self-auto">
                <button
                  onClick={() => setViewMode('CALENDAR')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    viewMode === 'CALENDAR'
                      ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>รูปปฏิทิน</span>
                </button>
                <button
                  onClick={() => setViewMode('LIST')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    viewMode === 'LIST'
                      ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>รายการการ์ด</span>
                </button>
                <button
                  onClick={() => setViewMode('TABLE')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    viewMode === 'TABLE'
                      ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>ตารางกระชับ</span>
                </button>
              </div>
            </div>

            {/* Quick Legend Bar (Full Dark Mode Support) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="font-bold text-slate-700 dark:text-slate-300">สัญลักษณ์:</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> ว่างพร้อมจอง
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span> จองแล้ว ✓
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> เต็มแล้ว
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> ปิดรอบ
                </span>
                <span className="flex items-center gap-1.5 opacity-60">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> ผ่านแล้ว / เกิน {config?.maxAdvanceDays || 7} วัน
                </span>
              </div>
              <div className="text-slate-400 dark:text-slate-500">
                คลิกรอบเวลาเพื่อเปิดฟอร์มจองด้านข้างได้ทันที
              </div>
            </div>
          </div>

          {/* VIEW 1: SIDE-BY-SIDE MONTHLY CALENDAR (8 COLS) + STICKY DAY SLOTS PANEL (4 COLS) */}
          {viewMode === 'CALENDAR' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* LEFT: 7-Column Calendar Grid */}
              <div className="xl:col-span-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
                {/* 7 Days of the Week Header */}
                <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/80 text-center text-[11px] sm:text-xs font-black text-slate-700 dark:text-slate-300 py-3">
                  <div className="text-rose-600 dark:text-rose-400">อาทิตย์</div>
                  <div>จันทร์</div>
                  <div>อังคาร</div>
                  <div>พุธ</div>
                  <div>พฤหัสบดี</div>
                  <div>ศุกร์</div>
                  <div className="text-indigo-600 dark:text-indigo-400">เสาร์</div>
                </div>

                {/* 42 Calendar Cells (6 rows x 7 cols) */}
                <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
                  {calendarCells.map((cell, idx) => {
                    const cellSlots = slotsByDate[cell.dateStr] || [];
                    const isSelected = selectedDate === cell.dateStr;

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedDate(cell.dateStr)}
                        className={`min-h-[96px] sm:min-h-[118px] p-1.5 sm:p-2 flex flex-col justify-between transition cursor-pointer relative group ${
                          !cell.isCurrentMonth
                            ? 'bg-slate-50/40 dark:bg-slate-950/40 text-slate-300 dark:text-slate-600'
                            : isSelected
                            ? 'bg-rose-50/60 dark:bg-rose-950/35 ring-2 ring-inset ring-rose-500'
                            : 'bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {/* Day Number Header */}
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full transition ${
                              cell.isToday
                                ? 'bg-rose-600 text-white shadow-sm'
                                : isSelected
                                ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200'
                                : cell.isCurrentMonth
                                ? 'text-slate-800 dark:text-slate-200'
                                : 'text-slate-400 dark:text-slate-600'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>

                          {/* Quick Add icon for staff */}
                          {canManageSlots && cell.isCurrentMonth && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCreateSlotForm({
                                  roomId: rooms.length > 0 ? rooms[0].id : '',
                                  date: cell.dateStr,
                                  startTime: '13:00',
                                  endTime: '16:00',
                                  maxCapacity: 6,
                                  isOpen: true,
                                  closeReason: '',
                                  availableSkills: '',
                                });
                                setShowCreateSlotModal(true);
                              }}
                              title={`สร้างรอบเปิดแล็บวันที่ ${cell.dateStr}`}
                              className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-full bg-rose-100 dark:bg-rose-950 hover:bg-rose-200 text-rose-700 dark:text-rose-300 flex items-center justify-center text-xs transition cursor-pointer"
                            >
                              +
                            </button>
                          )}
                        </div>

                        {/* Event Chips List inside Day Cell */}
                        <div className="flex-1 space-y-1 overflow-y-auto max-h-[72px] scrollbar-none">
                          {cellSlots.slice(0, 3).map((slot) => {
                            const isOpen = slot.isOpen;
                            const seat = getSlotRemainingSeats(slot);
                            const isFull = seat.remainingSeats <= 0;
                            const myBooking = userBookedSlotMap.get(slot.id);
                            const winState = getSlotWindowState(slot);
                            const isDimmed = !myBooking && winState !== 'BOOKABLE';

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDate(cell.dateStr);
                                  setActiveSlotForDrawer(slot);
                                }}
                                className={`w-full px-1.5 py-1 rounded-lg text-[10px] font-bold truncate flex items-center justify-between border transition cursor-pointer text-left shadow-2xs hover:scale-[1.02] ${
                                  isDimmed ? 'opacity-50 hover:opacity-85' : ''
                                } ${
                                  myBooking
                                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border-sky-300 dark:border-sky-700 hover:bg-sky-100'
                                    : !isOpen
                                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                                    : isFull
                                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                                    : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 hover:border-emerald-300'
                                }`}
                                title={`${slot.room?.name || 'Lab'} (${slot.startTime}-${slot.endTime} น.) • ${
                                  myBooking
                                    ? 'ท่านจองรอบนี้ไว้แล้ว'
                                    : !isOpen
                                    ? 'ปิดรอบ'
                                    : isFull
                                    ? 'เต็มแล้ว'
                                    : winState === 'PAST'
                                    ? 'ผ่านไปแล้ว'
                                    : winState === 'OUT_OF_WINDOW'
                                    ? `ยังไม่ถึงช่วงเปิดจองล่วงหน้า (${config?.maxAdvanceDays || 7} วัน)`
                                    : `ว่าง ${seat.remainingSeats}/${seat.maxCapacity} ที่`
                                }${slot.availableSkills ? ` | หัตถการ: ${slot.availableSkills}` : ''}`}
                              >
                                <span className="truncate flex items-center gap-1">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                      myBooking
                                        ? 'bg-sky-500'
                                        : !isOpen
                                        ? 'bg-rose-500'
                                        : isFull
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500'
                                    }`}
                                  />
                                  <span>{slot.startTime}</span>
                                </span>
                                <span className="text-[9px] font-mono ml-1 flex-shrink-0">
                                  {myBooking ? 'จองแล้ว✓' : !isOpen ? 'ปิด' : isFull ? 'เต็ม' : `${seat.remainingSeats}ที่`}
                                </span>
                              </button>
                            );
                          })}

                          {cellSlots.length > 3 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDate(cell.dateStr);
                              }}
                              className="w-full text-[9px] font-bold text-rose-700 dark:text-rose-300 hover:text-rose-900 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 py-0.5 rounded text-center transition cursor-pointer"
                            >
                              +{cellSlots.length - 3} รอบเพิ่มเติม
                            </button>
                          )}
                        </div>

                        {cellSlots.length === 0 && cell.isCurrentMonth && (
                          <div className="text-[10px] text-slate-300 dark:text-slate-700 text-center py-1 opacity-0 group-hover:opacity-100 transition">
                            ไม่มีรอบ
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT (Sticky on Desktop): Selected Day Details Panel */}
              <div className="xl:col-span-4 xl:sticky xl:top-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 mb-0.5">
                      <CalendarRange className="w-3.5 h-3.5" />
                      <span>รอบเวลาของวันที่เลือก</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 leading-snug">
                      {(() => {
                        const [sy, sm, sd] = (selectedDate || todayBkkStr).split('-').map(Number);
                        if (isNaN(sy) || isNaN(sm) || isNaN(sd)) return selectedDate;
                        return new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0)).toLocaleDateString('th-TH', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        });
                      })()}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      พบทั้งหมด <strong>{selectedDateSlots.length}</strong> รอบเวลา
                    </p>
                  </div>

                  {canManageSlots && (
                    <button
                      type="button"
                      onClick={() => {
                        setCreateSlotForm({
                          roomId: rooms.length > 0 ? rooms[0].id : '',
                          date: selectedDate,
                          startTime: '13:00',
                          endTime: '16:00',
                          maxCapacity: 6,
                          isOpen: true,
                          closeReason: '',
                          availableSkills: '',
                        });
                        setShowCreateSlotModal(true);
                      }}
                      className="shrink-0 px-2.5 py-1.5 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl text-[11px] font-bold border border-rose-200 dark:border-rose-800/60 transition cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>เพิ่มรอบ</span>
                    </button>
                  )}
                </div>

                {/* Selected Date Slots Stack */}
                {selectedDateSlots.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 dark:text-slate-500 space-y-2">
                    <CalendarDays className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      ไม่มีรอบเวลาเปิดให้บริการในวันที่เลือก
                    </p>
                    <p className="text-[11px] leading-relaxed">
                      {canManageSlots
                        ? 'กดปุ่ม "+ เพิ่มรอบ" เพื่อเปิดรอบให้นิสิตยื่นจอง'
                        : 'ลองเลือกวันที่มีจุดสีเขียวบนปฏิทิน หรือเลือกจากแถบ "รอบว่างเร็วๆ นี้" ด้านบน'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 xl:max-h-[68vh] xl:overflow-y-auto xl:pr-1">
                    {selectedDateSlots.map((slot) => {
                      const isOpen = slot.isOpen;
                      const seat = getSlotRemainingSeats(slot);
                      const isFull = seat.remainingSeats <= 0;
                      const myBooking = userBookedSlotMap.get(slot.id);
                      const winState = getSlotWindowState(slot);
                      const isBookableNow = isOpen && !isFull && winState === 'BOOKABLE' && !myBooking;

                      return (
                        <div
                          key={slot.id}
                          className={`rounded-2xl border p-3.5 shadow-2xs transition flex flex-col justify-between space-y-3 ${
                            myBooking
                              ? 'bg-sky-50/50 dark:bg-sky-950/25 border-sky-200 dark:border-sky-800/70'
                              : !isOpen
                              ? 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 opacity-80'
                              : isFull || winState !== 'BOOKABLE'
                              ? 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80'
                              : 'bg-white dark:bg-slate-800/90 border-slate-200/90 dark:border-slate-700 hover:shadow-md hover:border-rose-300 dark:hover:border-rose-600'
                          }`}
                        >
                          <div>
                            {/* Room Header */}
                            <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-700/80">
                              <div className="min-w-0">
                                <span className="font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 px-2 py-0.5 rounded">
                                  {slot.room?.code}
                                </span>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 line-clamp-1">
                                  {slot.room?.name}
                                </h4>
                                {slot.room?.location && (
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span className="truncate">{slot.room.location}</span>
                                  </span>
                                )}
                              </div>

                              {/* Status Badge */}
                              <div className="shrink-0">
                                {myBooking ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-100 dark:bg-sky-900/70 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-700">
                                    <Check className="w-3 h-3 stroke-[3]" /> จองแล้ว
                                  </span>
                                ) : !isOpen ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                    <Lock className="w-3 h-3" /> ปิดรอบ
                                  </span>
                                ) : isFull ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                    <Users className="w-3 h-3" /> เต็มแล้ว
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                    <Unlock className="w-3 h-3" /> ว่าง {seat.remainingSeats} ที่
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Time & Capacity Info */}
                            <div className="mt-2.5 space-y-1.5 text-xs">
                              <div className="flex items-center justify-between text-slate-700 dark:text-slate-200 font-semibold bg-slate-50 dark:bg-slate-900/70 p-2 rounded-xl border border-slate-100 dark:border-slate-700/80">
                                <span className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-rose-500" />
                                  {slot.startTime} - {slot.endTime} น.
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 font-normal text-[11px]">
                                  <strong>{seat.occupiedCount}</strong> / {seat.maxCapacity} คน
                                </span>
                              </div>

                              {!isOpen && slot.closeReason && (
                                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/60 p-2 rounded-xl text-rose-700 dark:text-rose-300 text-[11px] flex items-start gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                                  <span>{slot.closeReason}</span>
                                </div>
                              )}

                              {isOpen && !myBooking && winState !== 'BOOKABLE' && (
                                <div className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 px-2.5 py-1.5 rounded-xl">
                                  {winState === 'PAST'
                                    ? 'รอบเวลานี้ผ่านไปแล้ว'
                                    : `เปิดให้จองล่วงหน้าได้ไม่เกิน ${config?.maxAdvanceDays || 7} วัน`}
                                </div>
                              )}
                            </div>

                            {/* Available Skills Display */}
                            <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                                <BriefcaseMedical className="w-3 h-3 text-rose-500" />
                                หัตถการที่เปิดให้ฝึก:
                              </span>
                              {renderSkillTags(slot.availableSkills, 3)}
                            </div>
                          </div>

                          {/* Footer Actions */}
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex flex-col gap-2">
                            {myBooking ? (
                              <button
                                type="button"
                                onClick={() => setActiveSlotForDrawer(slot)}
                                className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>ดูสถานะการจองของฉัน</span>
                              </button>
                            ) : isBookableNow ? (
                              <button
                                type="button"
                                onClick={() => setActiveSlotForDrawer(slot)}
                                className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>ขอยื่นจองรอบนี้</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveSlotForDrawer(slot)}
                                className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>ดูรายละเอียดรอบนี้</span>
                              </button>
                            )}

                            {canManageSlots && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditSlotModal(slot)}
                                  className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Edit className="w-3.5 h-3.5 text-slate-500" />
                                  <span>แก้ไขรอบ</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSlotToToggle(slot);
                                    setCloseReasonInput(slot.closeReason || '');
                                  }}
                                  className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
                                    isOpen
                                      ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 border-rose-200 dark:border-rose-800'
                                      : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 border-emerald-200 dark:border-emerald-800'
                                  }`}
                                >
                                  {isOpen ? (
                                    <>
                                      <Lock className="w-3.5 h-3.5" />
                                      <span>ปิดรับจอง</span>
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="w-3.5 h-3.5" />
                                      <span>เปิดรับจอง</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2: CARD / LIST VIEW */}
          {viewMode === 'LIST' && (
            <div className="space-y-4">
              {loading ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 text-center shadow-sm">
                  <LoadingSpinner
                    message="กำลังโหลดตารางช่วงเวลา..."
                    submessage="กำลังดึงข้อมูลความจุและสถานะการเปิดรับจองจาก Supabase"
                  />
                </div>
              ) : filteredSlots.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 text-center text-slate-400 dark:text-slate-500 text-xs shadow-sm space-y-2">
                  <CalendarDays className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-700 dark:text-slate-200">ไม่มีช่วงเวลาเปิดให้บริการในเดือนนี้</p>
                  <p>กรุณาเปลี่ยนเดือน หรือให้เจ้าหน้าที่สร้างรอบเวลาเปิดให้บริการ</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredSlots.map((slot) => {
                    const isOpen = slot.isOpen;
                    const isFull = slot.isFull;

                    return (
                      <div
                        key={slot.id}
                        className={`rounded-2xl border p-5 shadow-sm transition flex flex-col justify-between space-y-4 ${
                          !isOpen
                            ? 'bg-slate-50/80 border-slate-200 opacity-80'
                            : isFull
                            ? 'bg-white border-amber-200'
                            : 'bg-white border-slate-200/90 hover:shadow-md hover:border-teal-300'
                        }`}
                      >
                        <div>
                          {/* Top Header: Date & Room & Status */}
                          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                            <div>
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="font-mono text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                                  {slot.room?.code}
                                </span>
                                <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                  {new Date(slot.date).toLocaleDateString('th-TH', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: '2-digit',
                                  })}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-slate-900 mt-1 line-clamp-1">
                                {slot.room?.name}
                              </h4>
                              {slot.room?.location && (
                                <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-slate-400" />
                                  {slot.room.location}
                                </span>
                              )}
                            </div>

                            {/* Status Badge */}
                            <div>
                              {!isOpen ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                  <Lock className="w-3 h-3 text-rose-600" /> ปิดรอบ
                                </span>
                              ) : isFull ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  <Users className="w-3 h-3 text-amber-600" /> เต็มแล้ว
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <Unlock className="w-3 h-3 text-emerald-600" /> ว่าง {slot.availableSeats} ที่
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Time & Capacity Info */}
                          <div className="mt-3 space-y-2 text-xs">
                            <div className="flex items-center justify-between text-slate-700 font-semibold bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-teal-600" />
                                {slot.startTime} - {slot.endTime} น.
                              </span>
                              <span className="text-slate-500 font-normal text-[11px]">
                                ความจุ: <strong>{slot.bookedCount}</strong> / {slot.maxCapacity} คน
                              </span>
                            </div>

                            {!isOpen && slot.closeReason && (
                              <div className="bg-rose-50 border border-rose-100 p-2.5 rounded-xl text-rose-700 text-[11px] flex items-start gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                                <span>เหตุผลที่ปิด: {slot.closeReason}</span>
                              </div>
                            )}
                          </div>

                          {/* Available Skills Display */}
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                              <BriefcaseMedical className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                              หัตถการที่เปิดให้ฝึก:
                            </span>
                            {renderSkillTags(slot.availableSkills, 3)}
                          </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                          {isOpen && !isFull ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDate(getCleanSlotDateStr(slot.date));
                                setActiveSlotForDrawer(slot);
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>ขอยื่นจองรอบเวลานี้</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedDate(getCleanSlotDateStr(slot.date));
                                setActiveSlotForDrawer(slot);
                              }}
                              className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>ดูรายละเอียดรอบนี้</span>
                            </button>
                          )}

                          {canManageSlots && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOpenEditSlotModal(slot)}
                                className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5 text-slate-600" />
                                <span>แก้ไขรอบ</span>
                              </button>

                              <button
                                onClick={() => {
                                  setSlotToToggle(slot);
                                  setCloseReasonInput(slot.closeReason || '');
                                }}
                                className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1 ${
                                  isOpen
                                    ? 'text-rose-700 bg-rose-50 hover:bg-rose-100 border-rose-200'
                                    : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                                }`}
                              >
                                {isOpen ? (
                                  <>
                                    <Lock className="w-3.5 h-3.5 text-rose-600" />
                                    <span>ปิดรับจอง</span>
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>เปิดรับจอง</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: COMPACT TABLE VIEW FOR SLOTS */}
          {viewMode === 'TABLE' && (
            <div className="space-y-4">
              {/* Search & Status Filters */}
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="ค้นหาห้องแล็บ, รหัสห้อง, หัตถการ, หรือวันที่ (เช่น 2026-10)..."
                    value={slotSearch}
                    onChange={(e) => setSlotSearch(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-bold text-[11px] mr-1 shrink-0">สถานะ:</span>
                  {[
                    { id: 'ALL', label: 'ทั้งหมด' },
                    { id: 'OPEN', label: 'เปิดรับจอง' },
                    { id: 'FULL', label: 'เต็มแล้ว' },
                    { id: 'CLOSED', label: 'ปิดรอบ' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setSlotStatusFilter(st.id as any)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer text-xs shrink-0 whitespace-nowrap ${
                        slotStatusFilter === st.id
                          ? 'bg-teal-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 ml-2 shrink-0">
                    (พบ {tableFilteredSlots.length} รอบ)
                  </span>
                </div>
              </div>

              {/* High-density Slots Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-3 px-4">วันที่</th>
                        <th className="py-3 px-4">ช่วงเวลา</th>
                        <th className="py-3 px-4">ห้องปฏิบัติการ</th>
                        <th className="py-3 px-4">หัตถการที่เปิดให้ฝึก</th>
                        <th className="py-3 px-4">ความจุ / ที่นั่ง</th>
                        <th className="py-3 px-4 text-center">สถานะรอบ</th>
                        <th className="py-3 px-4 text-right">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {loading ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-600" />
                            กำลังโหลดข้อมูลรอบฝึกปฏิบัติการ...
                          </td>
                        </tr>
                      ) : tableFilteredSlots.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            ไม่พบรอบเวลาเปิดให้บริการตามเงื่อนไขที่เลือก
                          </td>
                        </tr>
                      ) : (
                        tableFilteredSlots.map((slot) => {
                          const isOpen = slot.isOpen;
                          const isFull = slot.isFull;
                          const percent = Math.min(100, Math.round((slot.bookedCount / (slot.maxCapacity || 1)) * 100));

                          return (
                            <tr
                              key={slot.id}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition cursor-pointer group"
                              onClick={() => {
                                const cleanDate = typeof slot.date === 'string' ? slot.date.slice(0, 10) : new Date(slot.date).toISOString().slice(0, 10);
                                setSelectedDate(cleanDate);
                                setActiveSlotForDrawer(slot);
                              }}
                            >
                              <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-900 dark:text-slate-100">
                                <div>
                                  {(() => {
                                    const cleanDate = typeof slot.date === 'string' ? slot.date.slice(0, 10) : new Date(slot.date).toISOString().slice(0, 10);
                                    const [sy, sm, sd] = cleanDate.split('-').map(Number);
                                    const dispDate = new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0, 0));
                                    return dispDate.toLocaleDateString('th-TH', {
                                      weekday: 'short',
                                      day: 'numeric',
                                      month: 'short',
                                      year: '2-digit',
                                    });
                                  })()}
                                </div>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                                  {slot.startTime} - {slot.endTime} น.
                                </span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono text-[10px] font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/60 px-1.5 py-0.5 rounded">
                                    {slot.room?.code}
                                  </span>
                                  <span className="font-medium text-slate-900 dark:text-slate-100">
                                    {slot.room?.name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                {renderSkillTags(slot.availableSkills, 2)}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                      {slot.bookedCount} / {slot.maxCapacity} คน
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                      ว่าง {slot.availableSeats} ที่
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all ${
                                        isFull
                                          ? 'bg-amber-500'
                                          : percent > 60
                                          ? 'bg-teal-500'
                                          : 'bg-emerald-500'
                                      }`}
                                      style={{ width: `${percent}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-center whitespace-nowrap">
                                {!isOpen ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                    <Lock className="w-3 h-3 text-rose-600" /> ปิดรอบ
                                  </span>
                                ) : isFull ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    <Users className="w-3 h-3 text-amber-600" /> เต็มแล้ว
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                    <Unlock className="w-3 h-3 text-emerald-600" /> เปิดรับจอง
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cleanDate = typeof slot.date === 'string' ? slot.date.slice(0, 10) : new Date(slot.date).toISOString().slice(0, 10);
                                      setSelectedDate(cleanDate);
                                      setActiveSlotForDrawer(slot);
                                    }}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                                    title="ดูรายละเอียดและจองรอบ"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>

                                  {/* Student Booking */}
                                  {isOpen && !isFull && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const cleanDate = typeof slot.date === 'string' ? slot.date.slice(0, 10) : new Date(slot.date).toISOString().slice(0, 10);
                                        setSelectedDate(cleanDate);
                                        setActiveSlotForDrawer(slot);
                                      }}
                                      className="px-2.5 py-1 text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 rounded-lg shadow-xs transition cursor-pointer"
                                    >
                                      จอง
                                    </button>
                                  )}

                                  {/* Staff Controls */}
                                  {canManageSlots && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleOpenEditSlotModal(slot)}
                                        className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg transition"
                                        title="แก้ไขรอบ"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSlotToToggle(slot);
                                          setCloseReasonInput(slot.closeReason || '');
                                        }}
                                        className={`p-1.5 rounded-lg transition ${
                                          isOpen
                                            ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800'
                                            : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800'
                                        }`}
                                        title={isOpen ? 'ปิดรอบ' : 'เปิดรอบ'}
                                      >
                                        {isOpen ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSlot(slot.id)}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition"
                                        title="ลบรอบ"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BOOKINGS & APPROVALS */}
      {activeTab === 'BOOKINGS' && (
        <div className="space-y-5">
          {/* Header Controls: Status Tabs, Search & View Switcher */}
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Status Tabs */}
              <div className="flex items-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto no-scrollbar pb-1.5 sm:flex-wrap">
                {[
                  { id: 'ALL', label: 'ทั้งหมด' },
                  { id: 'PENDING', label: 'รออาจารย์อนุมัติ' },
                  { id: 'APPROVED', label: 'อนุมัติแล้ว (รอเข้าฝึก)' },
                  { id: 'CHECKED_IN', label: 'กำลังฝึกปฏิบัติ' },
                  { id: 'COMPLETED', label: 'ฝึกเสร็จสิ้น' },
                  { id: 'REJECTED', label: 'ไม่อนุมัติ' },
                ].map((st) => {
                  const count = st.id === 'ALL' ? bookings.length : bookings.filter((b) => b.status === st.id).length;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setBookingStatusFilter(st.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                        bookingStatusFilter === st.id
                          ? 'bg-teal-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{st.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                          bookingStatusFilter === st.id
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* View Switcher: Table vs Cards */}
              <div className="flex items-center gap-2 self-end md:self-auto">
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
                  <button
                    onClick={() => setBookingViewMode('TABLE')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      bookingViewMode === 'TABLE'
                        ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>ตารางกระชับ</span>
                  </button>
                  <button
                    onClick={() => setBookingViewMode('CARDS')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      bookingViewMode === 'CARDS'
                        ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>มุมมองการ์ด</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Search Box */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหาเลขที่คำขอ, ชื่อนาย/นางสาว, รหัสนิสิต, หัตถการ, หรืออาจารย์..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm"
              />
            </div>
          </div>

          {/* Bookings Content: COMPACT TABLE vs CARDS */}
          {bookingViewMode === 'TABLE' ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">เลขที่คำขอ</th>
                      <th className="py-3 px-4">วัน-เวลาฝึก</th>
                      <th className="py-3 px-4">ห้องปฏิบัติการ</th>
                      <th className="py-3 px-4">นิสิตผู้ขอ</th>
                      <th className="py-3 px-4">หัตถการ & ชุดพัสดุ</th>
                      <th className="py-3 px-4">อาจารย์ผู้ดูแล</th>
                      <th className="py-3 px-4 text-center">สถานะ</th>
                      <th className="py-3 px-4 text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-slate-400">
                          ไม่พบรายการคำขอเข้าฝึกปฏิบัติการตามเงื่อนไขที่เลือก
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => {
                        const isPending = b.status === 'PENDING';
                        const isApproved = b.status === 'APPROVED';
                        const isCheckedIn = b.status === 'CHECKED_IN';
                        const isCompleted = b.status === 'COMPLETED';
                        const isRejected = b.status === 'REJECTED';

                        return (
                          <tr
                            key={b.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition cursor-pointer group"
                            onClick={() => setSelectedBookingForDetail(b)}
                          >
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                                {b.bookingNumber}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-slate-900 dark:text-slate-100">
                                {new Date(b.slot?.date).toLocaleDateString('th-TH', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: '2-digit',
                                })}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3 text-teal-600" />
                                {b.slot?.startTime} - {b.slot?.endTime} น.
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-800/60 px-2 py-0.5 rounded text-[11px]">
                                {b.slot?.room?.name || b.slot?.room?.code || '-'}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-semibold text-slate-900 dark:text-slate-100">
                                {formatUserName(b.user)}
                              </div>
                              {b.user?.studentId && (
                                <span className="font-mono text-[10px] text-teal-700 bg-teal-50 dark:bg-teal-950/60 px-1 rounded">
                                  {b.user.studentId}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 max-w-[220px]">
                              <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                                {b.skillTopic}
                              </div>
                              {b.practiceKit && (
                                <div className="text-[10px] text-teal-700 dark:text-teal-300 flex items-center gap-1 mt-0.5 truncate">
                                  <Boxes className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">{b.practiceKit.name}</span>
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {b.advisorName ? (
                                <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-medium flex items-center gap-1">
                                  <GraduationCap className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                                  <span>{formatTeacherName(b.advisorName)}</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[11px]">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              {isPending && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                                  <Clock className="w-3 h-3 text-amber-600" /> รออนุมัติ
                                </span>
                              )}
                              {isApproved && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3 text-teal-600" /> อนุมัติแล้ว
                                </span>
                              )}
                              {isCheckedIn && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-0.5 rounded-full animate-pulse">
                                  <Sparkles className="w-3 h-3 text-indigo-600" /> กำลังฝึก
                                </span>
                              )}
                              {isCompleted && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                  <Check className="w-3 h-3 text-emerald-600" /> เสร็จสิ้น ({b.actualMinutes || 0}น.)
                                </span>
                              )}
                              {isRejected && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 px-2.5 py-0.5 rounded-full">
                                  <XCircle className="w-3 h-3 text-rose-600" /> ไม่อนุมัติ
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1.5">
                                {/* 1-Click Direct Check-in / Check-out (No QR required) */}
                                {(canApprove || canManageSlots) && isApproved && (
                                  <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleDirectCheckInOut(b)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-xs transition disabled:opacity-50 cursor-pointer"
                                    title="เช็คอินเข้าฝึกทันทีโดยไม่ต้องสแกน QR"
                                  >
                                    <LogIn className="w-3.5 h-3.5" />
                                    <span>เช็คอิน</span>
                                  </button>
                                )}
                                {(canApprove || canManageSlots) && isCheckedIn && (
                                  <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleDirectCheckInOut(b)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-lg shadow-xs transition disabled:opacity-50 cursor-pointer"
                                    title="เช็คเอาท์จบการฝึกทันที"
                                  >
                                    <LogOut className="w-3.5 h-3.5" />
                                    <span>เช็คเอาท์</span>
                                  </button>
                                )}

                                {/* ADMIN ONLY: Manual / Retroactive Time Entry */}
                                {isAdmin && !isRejected && b.status !== 'CANCELLED' && (
                                  <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleOpenManualTimeModal(b)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800/60 rounded-lg transition disabled:opacity-50 cursor-pointer"
                                    title="บันทึก/แก้ไขเวลาเข้า-ออกย้อนหลัง (เฉพาะแอดมิน)"
                                  >
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="hidden xl:inline">บันทึกเวลา (Admin)</span>
                                  </button>
                                )}

                                {/* QR Code Button */}
                                {(isApproved || isCheckedIn) && (
                                  <button
                                    onClick={() => setActiveBookingForQr(b)}
                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition"
                                    title="เปิดบัตร QR Code"
                                  >
                                    <QrCode className="w-4 h-4" />
                                  </button>
                                )}

                                {/* Quick Approve / Reject for Instructors/Officers */}
                                {isPending && canApprove && (
                                  <>
                                    <button
                                      disabled={submitting}
                                      onClick={() => handleApproveBooking(b.id)}
                                      className="px-2.5 py-1 text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 rounded-lg shadow-xs transition disabled:opacity-50"
                                      title="อนุมัติคำขอ"
                                    >
                                      อนุมัติ
                                    </button>
                                    <button
                                      disabled={submitting}
                                      onClick={() => handleRejectBooking(b.id)}
                                      className="px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition disabled:opacity-50"
                                      title="ไม่อนุมัติ"
                                    >
                                      ไม่อนุมัติ
                                    </button>
                                  </>
                                )}

                                {/* Detail Button */}
                                <button
                                  onClick={() => setSelectedBookingForDetail(b)}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                                  title="ดูรายละเอียดฉบับเต็ม"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : filteredBookings.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-400 dark:text-slate-500 text-xs shadow-sm">
                ไม่พบคำขอเข้าฝึกปฏิบัติในหมวดหมู่นี้
              </div>
            ) : (
              <div className="space-y-4">
              {filteredBookings.map((b) => {
                const isPending = b.status === 'PENDING';
                const isApproved = b.status === 'APPROVED';
                const isCheckedIn = b.status === 'CHECKED_IN';
                const isCompleted = b.status === 'COMPLETED';
                const isRejected = b.status === 'REJECTED';

                return (
                  <div
                    key={b.id}
                    className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4 border-l-4 ${
                      isPending
                        ? 'border-l-amber-500'
                        : isApproved
                        ? 'border-l-teal-500'
                        : isCheckedIn
                        ? 'border-l-indigo-600'
                        : isCompleted
                        ? 'border-l-emerald-600'
                        : 'border-l-rose-500'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded">
                          {b.bookingNumber}
                        </span>
                        <span className="text-xs font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-800/60 px-2 py-0.5 rounded">
                          {b.slot?.room?.name}
                        </span>
                        {/* Status Label */}
                        {isPending && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" /> รออาจารย์อนุมัติ
                          </span>
                        )}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3 text-teal-600 dark:text-teal-400" /> อนุมัติแล้ว (พร้อมสแกนเข้า)
                          </span>
                        )}
                        {isCheckedIn && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 px-2.5 py-0.5 rounded-full animate-pulse">
                            <Sparkles className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> กำลังฝึกปฏิบัติการอยู่
                          </span>
                        )}
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> เสร็จสิ้น ({b.actualMinutes || 0} นาที)
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 px-2.5 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3 text-rose-600" /> ไม่อนุมัติ
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-semibold text-slate-800">{formatUserName(b.user)}</span>
                          {b.user?.studentId && (
                            <span className="font-mono text-[10px] text-teal-700 bg-teal-50 px-1 rounded">
                              {b.user.studentId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div className="md:col-span-2 space-y-1.5">
                        <div>
                          <span className="text-slate-400 font-bold">หัตถการที่ฝึก: </span>
                          <span className="text-slate-900 font-black text-sm">{b.skillTopic}</span>
                        </div>
                        {b.objectives && (
                          <div>
                            <span className="text-slate-400 font-bold">วัตถุประสงค์: </span>
                            <span className="text-slate-700 font-medium">{b.objectives}</span>
                          </div>
                        )}
                        {b.advisorName && (
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-700">
                            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                            <span>อาจารย์ผู้ดูแล: {formatTeacherName(b.advisorName)}</span>
                          </div>
                        )}
                        {b.practiceKit && (
                          <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1.5 rounded-xl mt-1">
                            <div className="flex items-center gap-1.5">
                              <Boxes className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
                              <span>ชุดพัสดุหัตถการ: <strong className="font-bold">{b.practiceKit.name}</strong></span>
                            </div>
                            {canManageSlots && (
                              <a
                                href="/kits"
                                className="text-[10px] font-bold text-teal-700 hover:text-teal-900 underline flex items-center gap-0.5"
                              >
                                จัดจ่ายชุดนี้ ➔
                              </a>
                            )}
                          </div>
                        )}
                        {b.additionalEquipment && (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                            <Package className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                            <span>อุปกรณ์ขอเพิ่ม: <strong>{b.additionalEquipment}</strong></span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-1 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-teal-600" />
                          <span>วันที่: {new Date(b.slot?.date).toLocaleDateString('th-TH')}</span>
                        </div>
                        <div className="flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-teal-600" />
                          <span>เวลา: {b.slot?.startTime} - {b.slot?.endTime} น.</span>
                        </div>
                        {b.checkInTime && (
                          <div className="text-[11px] text-indigo-700 font-medium pt-1 border-t border-slate-200">
                            เช็คอิน: {new Date(b.checkInTime).toLocaleTimeString('th-TH')}
                            {b.checkOutTime && ` • ออก: ${new Date(b.checkOutTime).toLocaleTimeString('th-TH')}`}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <div>
                        {isRejected && b.rejectionReason && (
                          <span className="text-xs text-rose-700 font-medium">
                            เหตุผล: {b.rejectionReason}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* 1-Click Direct Check-in / Check-out (No QR required) */}
                        {(canApprove || canManageSlots) && isApproved && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDirectCheckInOut(b)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer"
                          >
                            <LogIn className="w-4 h-4" />
                            <span>เช็คอินเข้าฝึกทันที</span>
                          </button>
                        )}
                        {(canApprove || canManageSlots) && isCheckedIn && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDirectCheckInOut(b)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-amber-600/20 transition cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>เช็คเอาท์ทันที</span>
                          </button>
                        )}

                        {/* ADMIN ONLY: Manual / Retroactive Time Entry */}
                        {isAdmin && !isRejected && b.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleOpenManualTimeModal(b)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-bold transition cursor-pointer"
                          >
                            <Clock className="w-4 h-4" />
                            <span>บันทึก/แก้ไขเวลา (Admin)</span>
                          </button>
                        )}

                        {/* QR Code Button for Student or Officer */}
                        {(isApproved || isCheckedIn) && (
                          <button
                            onClick={() => setActiveBookingForQr(b)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
                          >
                            <QrCode className="w-4 h-4" />
                            <span>เปิดบัตร QR Code เข้าห้องแล็บ</span>
                          </button>
                        )}

                        {/* Approval Buttons for Instructor / Staff */}
                        {isPending && canApprove && (
                          <>
                            <button
                              disabled={submitting}
                              onClick={() => handleRejectBooking(b.id)}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed border border-rose-200 transition cursor-pointer"
                            >
                              ไม่อนุมัติ
                            </button>
                            <button
                              disabled={submitting}
                              onClick={() => handleApproveBooking(b.id)}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center gap-1.5"
                            >
                              {submitting ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>กำลังดำเนินการ...</span>
                                </>
                              ) : (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>อนุมัติคำขอ</span>
                                </>
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TIME RECORDING STATION (QR + QUICK SEARCH + WALK-IN) */}
      {activeTab === 'SCANNER' && (
        <div className={`${(canApprove || canManageSlots) ? 'max-w-6xl' : 'max-w-2xl'} mx-auto space-y-6`}>
          <div className={`grid grid-cols-1 ${(canApprove || canManageSlots) ? 'lg:grid-cols-12' : ''} gap-6 items-start`}>
            {/* LEFT: QR Scanner & Manual Code */}
            <div className={`${(canApprove || canManageSlots) ? 'lg:col-span-5' : ''} bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6 text-center`}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                  จุดสแกน QR Code เช็คอิน & เช็คเอาท์
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  นำบัตร QR Code ประจำคำขอมาจ่อที่กล้อง หรือกรอกรหัส Token เพื่อบันทึกเวลาเข้า-ออกห้องปฏิบัติการจริง
                </p>
              </div>

              {/* Camera Viewfinder */}
              <div className="relative bg-slate-950 rounded-2xl overflow-hidden aspect-square max-w-sm mx-auto shadow-inner flex items-center justify-center border-2 border-indigo-500/30">
                <div id="practice-qr-reader" className="w-full h-full"></div>

                {/* World-Class 1:1 Square Viewfinder Reticle Overlay */}
                {isCameraActive && !cameraError && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                    <div className="relative w-56 h-56 max-w-[78%] max-h-[78%] aspect-square">
                      <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-indigo-400 rounded-tl-xl shadow-[0_0_8px_rgba(129,140,248,0.6)]" />
                      <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-indigo-400 rounded-tr-xl shadow-[0_0_8px_rgba(129,140,248,0.6)]" />
                      <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-indigo-400 rounded-bl-xl shadow-[0_0_8px_rgba(129,140,248,0.6)]" />
                      <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-indigo-400 rounded-br-xl shadow-[0_0_8px_rgba(129,140,248,0.6)]" />
                      <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_10px_rgba(129,140,248,0.9)] animate-scanner-laser" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400/40" />
                    </div>
                  </div>
                )}

                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-rose-300 text-xs text-center space-y-2">
                    <AlertTriangle className="w-8 h-8 text-rose-400" />
                    <p className="font-bold">{cameraError}</p>
                    <p className="text-[11px] text-slate-400">ท่านสามารถใช้ช่องกรอกรหัส Token หรือค้นหารหัสนิสิตด้านข้างแทนได้</p>
                  </div>
                )}
              </div>

              {/* Manual Code Input Option */}
              <div className="pt-2">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">หรือกรอกรหัสคำขอ / Token ด้วยตนเอง</div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleProcessScannedCode(manualCodeInput);
                  }}
                  className="flex items-center gap-2 max-w-md mx-auto"
                >
                  <input
                    type="text"
                    disabled={processingManualCode}
                    placeholder="เช่น SPK-E58C4F... หรือ SPB-2569..."
                    value={manualCodeInput}
                    onChange={(e) => setManualCodeInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-mono font-bold text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 uppercase disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={processingManualCode || !manualCodeInput.trim()}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer flex items-center gap-1.5 min-w-[90px] justify-center"
                  >
                    {processingManualCode ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>กำลังบันทึก...</span>
                      </>
                    ) : (
                      <span>บันทึก</span>
                    )}
                  </button>
                </form>
              </div>

              {/* Scanner Feedback Card */}
              {scannerStatus.type && (
                <div
                  className={`p-4 rounded-2xl border text-left text-xs transition animate-fade-in ${
                    scannerStatus.type === 'SUCCESS'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {scannerStatus.type === 'SUCCESS' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="font-bold text-sm">{scannerStatus.title}</h5>
                      <p className="mt-1 leading-relaxed">{scannerStatus.message}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Non-QR Check-in by Student Search & Walk-in (Staff / Teacher / Admin) */}
            {(canApprove || canManageSlots) && (
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Search className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      เช็คอิน-เช็คเอาท์ด้วยชื่อ / รหัสนิสิต (ไม่ต้องใช้ QR)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      ค้นหารายชื่อนิสิตที่อนุมัติแล้วเพื่อกดบันทึกเวลาเข้า-ออกทันที หรือบันทึก Walk-in หน้าห้อง
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenWalkInModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex-shrink-0"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ บันทึกนิสิต Walk-in หน้าห้อง</span>
                  </button>
                </div>

                {/* Quick Student Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={stationStudentSearch}
                    onChange={(e) => setStationStudentSearch(e.target.value)}
                    placeholder={
                      isAdmin
                        ? 'พิมพ์รหัสนิสิต, ชื่อ-สกุล, เลขคำขอ, ห้องแล็บ หรือหัตถการ...'
                        : 'พิมพ์รหัสนิสิต, ชื่อ-สกุล หรือเลขคำขอ (เว้นว่างเพื่อดูรายการวันนี้)...'
                    }
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                  {stationStudentSearch && (
                    <button
                      type="button"
                      onClick={() => setStationStudentSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 px-3 py-2 rounded-xl">
                    <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                    <span>สิทธิ์ผู้ดูแลระบบ (Admin): ท่านสามารถค้นหาคำขอเดิมและกดปุ่ม &ldquo;บันทึก/แก้ไขเวลา (Admin)&rdquo; เพื่อลงเวลาย้อนหลังได้</span>
                  </div>
                )}

                {/* Station Bookings List */}
                <div className="space-y-2.5 max-h-[470px] overflow-y-auto pr-1">
                  {stationMatchedBookings.length === 0 ? (
                    <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-slate-400 space-y-2">
                      <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 stroke-[1.5]" />
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                        {stationStudentSearch.trim()
                          ? `ไม่พบรายการที่ตรงกับ "${stationStudentSearch}"`
                          : 'ไม่มีนิสิตที่รอเช็คอินวันนี้ หรือกำลังฝึกอยู่ในขณะนี้'}
                      </p>
                      <p className="text-[11px]">
                        ลองพิมพ์รหัสนิสิต/ชื่อ-สกุลเพื่อค้นหา หรือกดปุ่ม &ldquo;+ บันทึกนิสิต Walk-in หน้าห้อง&rdquo; ด้านบน
                      </p>
                    </div>
                  ) : (
                    stationMatchedBookings.map((b) => {
                      const isCheckedIn = b.status === 'CHECKED_IN';
                      const isApproved = b.status === 'APPROVED';
                      return (
                        <div
                          key={b.id}
                          className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isCheckedIn
                              ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60'
                              : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 hover:border-teal-300 dark:hover:border-teal-700'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-[11px] font-black text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                                {b.bookingNumber}
                              </span>
                              {isCheckedIn && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-full animate-pulse">
                                  <Sparkles className="w-3 h-3" /> กำลังฝึกอยู่
                                </span>
                              )}
                              {isApproved && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-3 h-3" /> พร้อมเช็คอิน
                                </span>
                              )}
                              {b.status === 'COMPLETED' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                                  <Check className="w-3 h-3" /> เสร็จสิ้น ({b.actualMinutes || 0} น.)
                                </span>
                              )}
                              {b.status === 'PENDING' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full">
                                  <Clock className="w-3 h-3" /> รออนุมัติ
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-black text-slate-900 dark:text-white">
                                {formatUserName(b.user)}
                              </span>
                              {b.user?.studentId && (
                                <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded">
                                  {b.user.studentId}
                                </span>
                              )}
                            </div>

                            <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                              <strong className="font-bold">{b.skillTopic}</strong> • {b.slot?.room?.name || '-'}
                            </div>

                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                              <span>
                                รอบ:{' '}
                                {b.slot?.date
                                  ? new Date(b.slot.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
                                  : '-'}{' '}
                                ({b.slot?.startTime}-{b.slot?.endTime} น.)
                              </span>
                              {b.checkInTime && (
                                <span className="text-indigo-700 dark:text-indigo-300 font-semibold">
                                  • เข้า: {new Date(b.checkInTime).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isApproved && (
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleDirectCheckInOut(b)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                              >
                                <LogIn className="w-4 h-4" />
                                <span>เช็คอินเข้าแล็บ</span>
                              </button>
                            )}
                            {isCheckedIn && (
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleDirectCheckInOut(b)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                              >
                                <LogOut className="w-4 h-4" />
                                <span>เช็คเอาท์จบการฝึก</span>
                              </button>
                            )}
                            {isAdmin && (
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleOpenManualTimeModal(b)}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/70 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-bold transition cursor-pointer"
                                title="บันทึก/แก้ไขเวลาเข้า-ออกย้อนหลัง (เฉพาะแอดมิน)"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>แก้ไขเวลา (Admin)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS (Staff/Admin) */}
      {activeTab === 'SETTINGS' && canManageSlots && (
        <div className="max-w-3xl mx-auto space-y-8">
          {/* SECTION 1: MANAGE PRACTICE ROOMS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Building className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  จัดการห้องปฏิบัติการพยาบาล (Skill Lab Rooms)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  เพิ่ม แก้ไข หรือปิดใช้งานห้องปฏิบัติการที่เปิดให้นิสิตเข้าฝึกปฏิบัติการ
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddRoomModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มห้องปฏิบัติการใหม่</span>
              </button>
            </div>

            {/* Rooms List / Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rooms.map((r) => (
                <div
                  key={r.id}
                  className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700 p-4 space-y-3 hover:border-teal-200 dark:hover:border-teal-600 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-teal-800 dark:text-teal-300 bg-teal-100/80 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800/60 px-2 py-0.5 rounded-md">
                          {r.code}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          ความจุ: {r.capacity} คน
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {r.name}
                      </h4>
                      {r.location && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          <span>{r.location}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditRoomModal(r)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-700 rounded-lg transition cursor-pointer"
                        title="แก้ไขข้อมูลห้อง"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(r.id, r.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-700 rounded-lg transition cursor-pointer"
                        title="ลบหรือปิดใช้งานห้อง"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {r.description && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-150 dark:border-slate-800 line-clamp-2">
                      {r.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2: BOOKING POLICY SETTINGS */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-teal-600" />
                กำหนดนโยบายและเงื่อนไขการขอเข้าฝึกปฏิบัติการ
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                ปรับปรุงจำนวนวันเปิดให้จองล่วงหน้า และกฎเกณฑ์ในการใช้ห้องปฏิบัติการพยาบาล
              </p>
            </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                อนุญาตให้จองล่วงหน้าได้สูงสุด (วัน) *
              </label>
              <input
                type="number"
                min="1"
                max="30"
                required
                value={settingsForm.maxAdvanceDays}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, maxAdvanceDays: Number(e.target.value) })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                ค่าปัจจุบัน: จองล่วงหน้าได้ไม่เกิน {settingsForm.maxAdvanceDays} วันนับจากวันนี้
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ต้องจองก่อนเวลาเริ่มอย่างน้อย (ชั่วโมง)
              </label>
              <input
                type="number"
                min="0"
                max="72"
                value={settingsForm.minAdvanceHours}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, minAdvanceHours: Number(e.target.value) })
                }
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  อนุญาตให้สแกนเช็คอินล่วงหน้า (นาที) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="180"
                  required
                  value={settingsForm.checkInEarlyMinutes}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, checkInEarlyMinutes: Number(e.target.value) })
                  }
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  เช่น 30 นาที (เริ่ม 13:00 น. จะสแกนเข้าได้ตั้งแต่ 12:30 น.)
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  อนุญาตให้สแกนเช็คเอาท์ล่วงหน้า (นาที) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="180"
                  required
                  value={settingsForm.checkOutEarlyMinutes}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, checkOutEarlyMinutes: Number(e.target.value) })
                  }
                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  เช่น 15 นาที (สิ้นสุด 16:00 น. จะสแกนออกได้ตั้งแต่ 15:45 น.)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ข้อตกลงและระเบียบการใช้ห้องแล็บ (แสดงให้นิสิตรับทราบก่อนจอง)
              </label>
              <textarea
                rows={4}
                value={settingsForm.rulesNotice}
                onChange={(e) => setSettingsForm({ ...settingsForm, rulesNotice: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              ></textarea>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>กำลังบันทึกการตั้งค่า...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>บันทึกการตั้งค่า</span>
                  </>
                )}
              </button>
            </div>
          </form>
          </div>
        </div>
      )}

      {/* TAB 5: HOURS_LOG (Student Personal Log & Staff/Teacher Cohort Summary) */}
      {activeTab === 'HOURS_LOG' && (
        <PracticeHoursSummary
          bookings={bookings}
          currentUser={currentUser}
          isOfficer={isOfficer}
          isApprover={isApprover}
          isTeacher={isTeacher}
          isAdmin={isAdmin}
          canManageSlots={canManageSlots}
          rooms={rooms}
          courses={courses}
          initialCourseId={initialCourseId}
          onOpenQrCode={(b) => setActiveBookingForQr(b)}
        />
      )}

      {/* MODAL: CREATE OPEN PRACTICE SESSION / EVENT (Staff / Teacher) */}
      {showCreateSlotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-100 dark:border-teal-800/60">
                  สำหรับอาจารย์ / เจ้าหน้าที่ห้องแล็บ
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1 flex items-center gap-2">
                  <CalendarRange className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  สร้างรอบเปิดห้องแล็บ (Open Session / Event)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  กำหนดห้องปฏิบัติการ วันที่ เวลา และความจุ เพื่อเปิดให้นิสิตยื่นขอเข้าฝึกปฏิบัติด้วยตนเอง
                </p>
              </div>
              <button
                onClick={() => setShowCreateSlotModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="space-y-4">
              {/* Room Select with Quick Add Button */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    ห้องปฏิบัติการที่เปิดให้บริการ <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleOpenAddRoomModal}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-2 py-0.5 rounded-lg border border-teal-200 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>เพิ่มห้องใหม่</span>
                  </button>
                </div>
                <select
                  required
                  value={createSlotForm.roomId}
                  onChange={(e) => setCreateSlotForm({ ...createSlotForm, roomId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="">-- กรุณาเลือกห้องปฏิบัติการ --</option>
                  {rooms.length === 0 && (
                    <option value="">-- ยังไม่มีห้องปฏิบัติการ กรุณากดปุ่มเพิ่มห้องใหม่ --</option>
                  )}
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code}) {r.location ? `• ${r.location}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Time Presets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    วันที่เปิดรอบ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={createSlotForm.date}
                    onChange={(e) => setCreateSlotForm({ ...createSlotForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ความจุผู้เข้าฝึกสูงสุด (คน) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={createSlotForm.maxCapacity}
                    onChange={(e) => setCreateSlotForm({ ...createSlotForm, maxCapacity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Time Slots & Quick Preset Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    ช่วงเวลาเปิดให้บริการ <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setCreateSlotForm({ ...createSlotForm, startTime: '09:00', endTime: '12:00' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      เช้า (09-12)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateSlotForm({ ...createSlotForm, startTime: '13:00', endTime: '16:00' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      บ่าย (13-16)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateSlotForm({ ...createSlotForm, startTime: '16:30', endTime: '19:30' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      เย็น (16:30-19:30)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium">เวลาเริ่ม:</span>
                    <input
                      type="time"
                      required
                      value={createSlotForm.startTime}
                      onChange={(e) => setCreateSlotForm({ ...createSlotForm, startTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 mt-0.5"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium">เวลาสิ้นสุด:</span>
                    <input
                      type="time"
                      required
                      value={createSlotForm.endTime}
                      onChange={(e) => setCreateSlotForm({ ...createSlotForm, endTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Recommended Skills Preset Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  หัตถการที่เปิดให้ฝึกในรอบนี้ (คั่นด้วยเครื่องหมายจุลภาค ,)
                </label>
                <input
                  type="text"
                  placeholder="เช่น การฉีดยา IM/SC, การใส่สายสวนปัสสาวะ, การทำแผล Dressing"
                  value={createSlotForm.availableSkills}
                  onChange={(e) => setCreateSlotForm({ ...createSlotForm, availableSkills: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  💡 หากเว้นว่างไว้ นิสิตจะสามารถพิมพ์ระบุหัตถการที่ต้องการฝึกได้อย่างอิสระ
                </p>
              </div>

              {/* Status toggle */}
              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <input
                  type="checkbox"
                  id="slotIsOpen"
                  checked={createSlotForm.isOpen}
                  onChange={(e) => setCreateSlotForm({ ...createSlotForm, isOpen: e.target.checked })}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="slotIsOpen" className="text-xs font-bold text-slate-700 cursor-pointer">
                  เปิดให้รับการจองได้ทันที (หากไม่เลือก นิสิตจะเห็นเป็นรอบที่ยังปิดอยู่)
                </label>
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateSlotModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>กำลังบันทึกข้อมูล...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>บันทึกและสร้างรอบเปิดแล็บ</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PRACTICE SLOT / EVENT (Staff / Teacher) */}
      {slotToEdit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-100 dark:border-teal-800/60">
                  แก้ไขข้อมูลรอบเวลา
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1 flex items-center gap-2">
                  <Edit className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  แก้ไขรอบเปิดห้องแล็บ
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  ปรับเปลี่ยนห้อง วันที่ เวลาเปิดให้บริการ หรือจำนวนความจุผู้เข้าฝึก
                </p>
              </div>
              <button
                onClick={() => setSlotToEdit(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSlot} className="space-y-4">
              {/* Room Select */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ห้องปฏิบัติการที่เปิดให้บริการ <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={editSlotForm.roomId}
                  onChange={(e) => setEditSlotForm({ ...editSlotForm, roomId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.code}) {r.location ? `• ${r.location}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Max Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    วันที่เปิดรอบ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={editSlotForm.date}
                    onChange={(e) => setEditSlotForm({ ...editSlotForm, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ความจุผู้เข้าฝึกสูงสุด (คน) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={editSlotForm.maxCapacity}
                    onChange={(e) => setEditSlotForm({ ...editSlotForm, maxCapacity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Time Slots & Quick Preset Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    ช่วงเวลาเปิดให้บริการ <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setEditSlotForm({ ...editSlotForm, startTime: '09:00', endTime: '12:00' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      เช้า (09-12)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditSlotForm({ ...editSlotForm, startTime: '13:00', endTime: '16:00' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      บ่าย (13-16)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditSlotForm({ ...editSlotForm, startTime: '16:30', endTime: '19:30' })}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                    >
                      เย็น (16:30-19:30)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium">เวลาเริ่ม:</span>
                    <input
                      type="time"
                      required
                      value={editSlotForm.startTime}
                      onChange={(e) => setEditSlotForm({ ...editSlotForm, startTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 mt-0.5"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-medium">เวลาสิ้นสุด:</span>
                    <input
                      type="time"
                      required
                      value={editSlotForm.endTime}
                      onChange={(e) => setEditSlotForm({ ...editSlotForm, endTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Recommended Skills Preset Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  หัตถการที่เปิดให้ฝึกในรอบนี้ (คั่นด้วยเครื่องหมายจุลภาค ,)
                </label>
                <input
                  type="text"
                  placeholder="เช่น การฉีดยา IM/SC, การใส่สายสวนปัสสาวะ, การทำแผล Dressing"
                  value={editSlotForm.availableSkills}
                  onChange={(e) => setEditSlotForm({ ...editSlotForm, availableSkills: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  💡 หากเว้นว่างไว้ นิสิตจะสามารถพิมพ์ระบุหัตถการที่ต้องการฝึกได้อย่างอิสระ
                </p>
              </div>

              {/* Status toggle & Reason */}
              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="editSlotIsOpen"
                    checked={editSlotForm.isOpen}
                    onChange={(e) => setEditSlotForm({ ...editSlotForm, isOpen: e.target.checked })}
                    className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="editSlotIsOpen" className="text-xs font-bold text-slate-700 cursor-pointer">
                    เปิดให้รับการจองได้ (Active)
                  </label>
                </div>

                {!editSlotForm.isOpen && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      เหตุผลที่ปิดรอบเวลา (จะแสดงให้นิสิตเห็น)
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น คาบเรียนปฏิบัติการประจำ, ซ่อมบำรุงหุ่น"
                      value={editSlotForm.closeReason}
                      onChange={(e) => setEditSlotForm({ ...editSlotForm, closeReason: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                )}
              </div>

              {/* Actions & Delete Button */}
              <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDeleteSlot(slotToEdit.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed border border-rose-200 transition cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>ลบรอบนี้</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setSlotToEdit(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center gap-1.5"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>กำลังบันทึกการแก้ไข...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>บันทึกการแก้ไข</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER DRAWER: 1-CLICK SLOT DETAIL & SELF-PRACTICE BOOKING FORM */}
      {(() => {
        const resolvedDrawerSlot = activeSlotForDrawer
          ? slots.find((s) => s.id === activeSlotForDrawer.id) || activeSlotForDrawer
          : null;
        const drawerDateStr = resolvedDrawerSlot ? getCleanSlotDateStr(resolvedDrawerSlot.date) : '';
        const drawerSameDaySlots = drawerDateStr
          ? slots.filter((s) => getCleanSlotDateStr(s.date) === drawerDateStr)
          : [];
        const drawerExistingBooking =
          resolvedDrawerSlot && currentUser?.id
            ? bookings.find(
                (b) =>
                  b.slotId === resolvedDrawerSlot.id &&
                  b.userId === currentUser.id &&
                  ['PENDING', 'APPROVED', 'CHECKED_IN'].includes(b.status)
              ) || null
            : null;

        return (
          <PracticeBookingDrawer
            isOpen={Boolean(resolvedDrawerSlot)}
            slot={resolvedDrawerSlot}
            sameDaySlots={drawerSameDaySlots}
            courses={courses}
            practiceKits={practiceKits}
            instructors={teachers}
            allStudents={students}
            config={config}
            existingUserBooking={drawerExistingBooking}
            canManageSlots={canManageSlots}
            onClose={() => setActiveSlotForDrawer(null)}
            onSelectSlot={(nextSlot) => {
              setSelectedDate(getCleanSlotDateStr(nextSlot.date));
              setActiveSlotForDrawer(nextSlot);
            }}
            onEditSlot={(targetSlot) => handleOpenEditSlotModal(targetSlot)}
            onToggleSlotOpen={(targetSlot) => {
              setSlotToToggle(targetSlot);
              setCloseReasonInput(targetSlot.closeReason || '');
            }}
            onSuccess={() => {
              fetchData();
            }}
            onViewMyBookings={() => {
              setActiveTab('BOOKINGS');
            }}
            onShowQr={(booking) => {
              setActiveBookingForQr(booking);
            }}
          />
        );
      })()}

      {/* MODAL: CLOSE/OPEN SLOT REASON */}
      {slotToToggle && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              {slotToToggle.isOpen ? (
                <>
                  <Lock className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  ปิดรอบเวลา (ระงับการจอง)
                </>
              ) : (
                <>
                  <Unlock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  เปิดรอบเวลาให้จองได้
                </>
              )}
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              {slotToToggle.room?.name} • วันที่ {new Date(slotToToggle.date).toLocaleDateString('th-TH')} ({slotToToggle.startTime} - {slotToToggle.endTime} น.)
            </p>

            {slotToToggle.isOpen && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  เหตุผลที่ปิดรอบเวลา (จะแสดงให้นิสิตเห็น)
                </label>
                <input
                  type="text"
                  placeholder="เช่น คาบเรียนปฏิบัติการประจำ, ซ่อมบำรุงหุ่นจำลอง"
                  value={closeReasonInput}
                  onChange={(e) => setCloseReasonInput(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSlotToToggle(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleToggleSlot}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 ${
                  slotToToggle.isOpen ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                }`}
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังดำเนินการ...</span>
                  </>
                ) : (
                  <span>{slotToToggle.isOpen ? 'ยืนยันปิดรอบ' : 'ยืนยันเปิดรอบ'}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PRACTICE ROOM */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Building className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  {roomToEdit ? 'แก้ไขห้องปฏิบัติการ' : 'เพิ่มห้องปฏิบัติการใหม่'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  ระบุรหัส ชื่อห้อง และสถานที่ตั้ง เพื่อใช้เปิดรอบฝึกทักษะ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddRoomModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    รหัสห้อง *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น LAB-SIM-01"
                    value={roomForm.code}
                    onChange={(e) => setRoomForm({ ...roomForm, code: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ความจุมาตรฐาน (คน) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ชื่อห้องปฏิบัติการ *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ห้องปฏิบัติการทักษะทางการพยาบาล 1 (Skill Lab 1)"
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  สถานที่ตั้ง / อาคาร / ชั้น
                </label>
                <input
                  type="text"
                  placeholder="เช่น อาคารเฉลิมพระเกียรติฯ ชั้น 3 ห้อง 302"
                  value={roomForm.location}
                  onChange={(e) => setRoomForm({ ...roomForm, location: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  คำอธิบายหรืออุปกรณ์ประจำห้อง (ไม่บังคับ)
                </label>
                <textarea
                  rows={2}
                  placeholder="เช่น มีเตียงคนไข้ 6 เตียง, หุ่นฝึกฉีดยา, หุ่นฝึกสวนปัสสาวะ"
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingRoom}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  {savingRoom ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>กำลังบันทึกข้อมูล...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{roomToEdit ? 'บันทึกการแก้ไข' : 'บันทึกห้องปฏิบัติการ'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QR CODE CARD FOR STUDENT (DARK-MODE PROOF & ANTI-GLARE) */}
      {activeBookingForQr && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          {/* Main Modal Card / Mobile Bottom Sheet */}
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4 relative border border-slate-100 dark:border-slate-800 pb-8 sm:pb-6">
            {/* Mobile Drag Handle */}
            <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2 sm:hidden" />
            <button
              onClick={() => {
                setActiveBookingForQr(null);
                setIsQrFullscreen(false);
              }}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold cursor-pointer"
            >
              ✕
            </button>

            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-100 dark:border-teal-800/60">
                บัตรเข้าห้องปฏิบัติการพยาบาล
              </span>
              <h4 className="text-base font-black text-slate-900 dark:text-slate-100 mt-1">
                {activeBookingForQr.slot?.room?.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(activeBookingForQr.slot?.date).toLocaleDateString('th-TH')} ({activeBookingForQr.slot?.startTime} - {activeBookingForQr.slot?.endTime} น.)
              </p>
            </div>

            {/* Anti-Glare Dark-Mode Proof White Card Container (ล็อกพื้นหลังขาวบริสุทธิ์เพื่อรักษา Quiet Zone) */}
            <div className="bg-white rounded-2xl p-4 shadow-md border-2 border-slate-100 inline-block relative group">
              {qrDataUrl ? (
                <div className="relative">
                  <img
                    src={qrDataUrl}
                    alt="Booking QR Code"
                    className="w-56 h-56 mx-auto object-contain bg-white rounded-xl cursor-pointer transition hover:scale-[1.02]"
                    onClick={() => setIsQrFullscreen(true)}
                    title="แตะเพื่อขยายใหญ่เต็มหน้าจอ"
                  />
                  {/* Subtle expand pill button on image */}
                  <button
                    type="button"
                    onClick={() => setIsQrFullscreen(true)}
                    className="absolute bottom-2 right-2 px-2 py-1 bg-slate-900/80 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold backdrop-blur-sm flex items-center gap-1 cursor-pointer transition shadow"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>ขยายเต็มจอ</span>
                  </button>
                </div>
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-400">
                  กำลังสร้าง QR Code...
                </div>
              )}
            </div>

            {/* Smart Anti-Glare Scanning Hint for Students */}
            <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-2.5 text-[11px] text-amber-800 dark:text-amber-200 leading-snug text-left flex items-start gap-2">
              <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>ทริกสแกนไวในเสี้ยววินาที:</strong> เพิ่มความสว่างหน้าจอ และเอียงหน้าจอหลบแสงสะท้อนหลอดไฟเพดานเล็กน้อย หรือแตะปุ่ม <em>ขยายเต็มจอ</em>
              </span>
            </div>

            <div className="space-y-1">
              <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200 tracking-wider">
                {activeBookingForQr.qrCodeToken}
              </span>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {formatUserName(activeBookingForQr.user)}
                {activeBookingForQr.user?.studentId && ` (${activeBookingForQr.user.studentId})`}
              </p>
              <p className="text-[11px] text-teal-700 dark:text-teal-400 font-semibold">
                หัตถการ: {activeBookingForQr.skillTopic}
              </p>
            </div>

            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={() => setIsQrFullscreen(true)}
                className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-teal-600/20"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>เปิดโหมดสแกนเต็มจอ</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-200 dark:border-slate-700"
                title="พิมพ์บัตร QR Code"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* FULLSCREEN POPUP OVERLAY ON MOBILE/DESKTOP */}
          {isQrFullscreen && (
            <div
              className="fixed inset-0 z-[60] bg-white flex flex-col items-center justify-center p-6 select-none animate-fadeIn cursor-pointer"
              onClick={() => setIsQrFullscreen(false)}
            >
              <div className="text-center space-y-4 max-w-sm w-full">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-100">
                    โหมดสแกนหน้าจอความเร็วสูง (High-Contrast Scan)
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-2">
                    {activeBookingForQr.slot?.room?.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {activeBookingForQr.qrCodeToken}
                  </p>
                </div>

                {/* Giant Pure White Card with Large QR Code */}
                <div className="bg-white p-6 rounded-3xl border-4 border-slate-900 shadow-2xl inline-block mx-auto">
                  <img
                    src={qrDataUrl}
                    alt="Fullscreen Booking QR"
                    className="w-72 h-72 sm:w-80 sm:h-80 max-w-[85vw] max-h-[50vh] object-contain mx-auto"
                  />
                </div>

                <div className="space-y-1 text-slate-600 text-xs">
                  <p className="font-bold text-slate-900">{formatUserName(activeBookingForQr.user)}</p>
                  <p className="text-[11px] text-teal-600">หัตถการ: {activeBookingForQr.skillTopic}</p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsQrFullscreen(false);
                    }}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-2xl shadow-lg transition cursor-pointer flex items-center gap-2 mx-auto"
                  >
                    <Minimize2 className="w-4 h-4" />
                    <span>แตะเพื่อย่อขนาด หรือแตะที่ใดก็ได้</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: BOOKING DETAIL & QUICK ACTIONS */}
      {selectedBookingForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-mono text-xs font-black text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                  {selectedBookingForDetail.bookingNumber}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
                  รายละเอียดคำขอเข้าฝึกปฏิบัติการ
                </h3>
              </div>
              <button
                onClick={() => setSelectedBookingForDetail(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              {/* Slot & Room Info */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-800 dark:text-teal-300">
                    {selectedBookingForDetail.slot?.room?.name} ({selectedBookingForDetail.slot?.room?.code})
                  </span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {new Date(selectedBookingForDetail.slot?.date).toLocaleDateString('th-TH', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>เวลา {selectedBookingForDetail.slot?.startTime} - {selectedBookingForDetail.slot?.endTime} น.</span>
                </div>
              </div>

              {/* Student Info */}
              <div className="p-3 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1">
                <span className="text-[11px] text-slate-400 font-bold block">ข้อมูลนิสิตผู้ยื่นคำขอ:</span>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {formatUserName(selectedBookingForDetail.user)}
                  </span>
                  {selectedBookingForDetail.user?.studentId && (
                    <span className="font-mono text-xs text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-1.5 py-0.5 rounded font-bold border border-teal-100 dark:border-teal-800/60">
                      {selectedBookingForDetail.user.studentId}
                    </span>
                  )}
                </div>
              </div>

              {/* Skills & Objectives */}
              <div className="space-y-1.5">
                <div>
                  <span className="text-slate-400 font-bold">หัตถการที่ขอฝึก: </span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedBookingForDetail.skillTopic}</span>
                </div>
                {selectedBookingForDetail.objectives && (
                  <div>
                    <span className="text-slate-400 font-bold">วัตถุประสงค์: </span>
                    <span className="text-slate-700 dark:text-slate-300">{selectedBookingForDetail.objectives}</span>
                  </div>
                )}
                {selectedBookingForDetail.advisorName && (
                  <div className="flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold pt-1">
                    <GraduationCap className="w-4 h-4 text-indigo-600" />
                    <span>อาจารย์ผู้ดูแล: {formatTeacherName(selectedBookingForDetail.advisorName)}</span>
                  </div>
                )}
                {selectedBookingForDetail.practiceKit && (
                  <div className="bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/60 p-2.5 rounded-xl text-teal-900 dark:text-teal-200 flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>ชุดพัสดุหัตถการ: <strong>{selectedBookingForDetail.practiceKit.name}</strong></span>
                  </div>
                )}
                {(selectedBookingForDetail.groupCode || selectedBookingForDetail.notes?.includes('[กลุ่ม')) && (
                  <div className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 p-2.5 rounded-xl text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>การเข้าฝึก: <strong>{selectedBookingForDetail.notes || 'ฝึกเป็นกลุ่ม'}</strong></span>
                  </div>
                )}
                {selectedBookingForDetail.additionalEquipment && (
                  <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 p-2.5 rounded-xl text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <Package className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>อุปกรณ์ขอเพิ่ม: <strong>{selectedBookingForDetail.additionalEquipment}</strong></span>
                  </div>
                )}
                {selectedBookingForDetail.rejectionReason && (
                  <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 p-2.5 rounded-xl text-rose-700 dark:text-rose-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <span>เหตุผลที่ไม่อนุมัติ: {selectedBookingForDetail.rejectionReason}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
              {(canApprove || canManageSlots) && selectedBookingForDetail.status === 'APPROVED' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    const b = selectedBookingForDetail;
                    setSelectedBookingForDetail(null);
                    handleDirectCheckInOut(b);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>เช็คอินเข้าฝึก</span>
                </button>
              )}
              {(canApprove || canManageSlots) && selectedBookingForDetail.status === 'CHECKED_IN' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    const b = selectedBookingForDetail;
                    setSelectedBookingForDetail(null);
                    handleDirectCheckInOut(b);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>เช็คเอาท์จบการฝึก</span>
                </button>
              )}
              {isAdmin &&
                selectedBookingForDetail.status !== 'REJECTED' &&
                selectedBookingForDetail.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      const b = selectedBookingForDetail;
                      setSelectedBookingForDetail(null);
                      handleOpenManualTimeModal(b);
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Clock className="w-4 h-4" />
                    <span>บันทึก/แก้ไขเวลา (Admin)</span>
                  </button>
                )}
              {(selectedBookingForDetail.status === 'APPROVED' || selectedBookingForDetail.status === 'CHECKED_IN') && (
                <button
                  type="button"
                  onClick={() => {
                    const b = selectedBookingForDetail;
                    setSelectedBookingForDetail(null);
                    setActiveBookingForQr(b);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition cursor-pointer flex items-center gap-1.5"
                >
                  <QrCode className="w-4 h-4" />
                  <span>เปิดบัตร QR Code</span>
                </button>
              )}
              {selectedBookingForDetail.status === 'PENDING' && canApprove && (
                <>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      const id = selectedBookingForDetail.id;
                      setSelectedBookingForDetail(null);
                      handleRejectBooking(id);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
                  >
                    ไม่อนุมัติ
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      const id = selectedBookingForDetail.id;
                      setSelectedBookingForDetail(null);
                      handleApproveBooking(id);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>อนุมัติคำขอ</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedBookingForDetail(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: WALK-IN RECORDING & IMMEDIATE CHECK-IN (Staff/Teacher/Admin) */}
      {/* =================================================================== */}
      {showWalkInModal && (canApprove || canManageSlots) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800/60">
                  <UserPlus className="w-3.5 h-3.5" /> Walk-in Check-in
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1.5">
                  บันทึกนิสิตเข้าฝึกหน้าห้อง (ไม่ต้องจองล่วงหน้า)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ระบบจะสร้างคำขอแบบอนุมัติอัตโนมัติและเช็คอินเข้าห้องปฏิบัติการทันที
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveWalkIn} className="space-y-4">
              {/* 1. Open Slot */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  1. เลือกรอบฝึก & ห้องปฏิบัติการ *
                </label>
                <select
                  required
                  value={walkInForm.slotId}
                  onChange={(e) => setWalkInForm((prev) => ({ ...prev, slotId: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="">-- เลือกรอบเวลาที่เปิดให้บริการ --</option>
                  {walkInOpenSlots.map((s) => {
                    const sDate = new Date(s.date).toLocaleDateString('th-TH', {
                      day: 'numeric',
                      month: 'short',
                      year: '2-digit',
                    });
                    const remaining = Math.max(0, (s.maxCapacity || 0) - (s.bookedCount || 0));
                    return (
                      <option key={s.id} value={s.id}>
                        {sDate} ({s.startTime}-{s.endTime} น.) • {s.room?.name || '-'} [ว่าง {remaining} ที่]
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* 2. Search & Select Student */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  2. ค้นหาและเลือกนิสิต *
                </label>
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={walkInStudentSearch}
                    onChange={(e) => setWalkInStudentSearch(e.target.value)}
                    placeholder="พิมพ์รหัสนิสิต หรือชื่อนิสิตเพื่อกรองรายชื่อ..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <select
                  required
                  value={walkInForm.studentUserId}
                  onChange={(e) => setWalkInForm((prev) => ({ ...prev, studentUserId: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="">-- เลือกนิสิต ({walkInFilteredStudents.length} คน) --</option>
                  {walkInFilteredStudents.slice(0, 80).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.studentId ? `[${u.studentId}] ` : ''}
                      {formatUserName(u)}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Skill Topic */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  3. หัตถการที่ฝึกปฏิบัติ *
                </label>
                {(() => {
                  const selectedSlot = slots.find((s) => s.id === walkInForm.slotId);
                  const quickSkills = selectedSlot?.availableSkills
                    ? selectedSlot.availableSkills.split(',').map((k: string) => k.trim()).filter(Boolean)
                    : [];
                  if (quickSkills.length === 0) return null;
                  return (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {quickSkills.map((sk: string) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => setWalkInForm((prev) => ({ ...prev, skillTopic: sk }))}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            walkInForm.skillTopic === sk
                              ? 'bg-teal-600 text-white border-teal-600'
                              : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800/60 hover:bg-teal-100'
                          }`}
                        >
                          {sk}
                        </button>
                      ))}
                    </div>
                  );
                })()}
                <input
                  type="text"
                  required
                  value={walkInForm.skillTopic}
                  onChange={(e) => setWalkInForm((prev) => ({ ...prev, skillTopic: e.target.value }))}
                  placeholder="ระบุชื่อหัตถการ เช่น การฉีดยาเข้ากล้ามเนื้อ, การเจาะเลือด"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              {/* 4. Optional Course & Advisor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    รายวิชา (ถ้ามี)
                  </label>
                  <select
                    value={walkInForm.courseId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const foundCourse = courses.find((c) => c.id === cId);
                      setWalkInForm((prev) => ({
                        ...prev,
                        courseId: cId,
                        advisorName: foundCourse?.instructorName || prev.advisorName,
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="">ไม่ระบุ / ฝึกทักษะอิสระ</option>
                    {courses
                      .filter((c) => (c.status || 'ACTIVE') === 'ACTIVE')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    อาจารย์ผู้รับผิดชอบ (ถ้ามี)
                  </label>
                  <select
                    value={walkInForm.advisorName}
                    onChange={(e) => setWalkInForm((prev) => ({ ...prev, advisorName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="">-- ไม่ระบุ --</option>
                    {teachers.map((t) => {
                      const tName = formatTeacherName(t.name);
                      return (
                        <option key={t.id} value={tName}>
                          {tName}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* 5. Optional Note */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  หมายเหตุ Walk-in (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={walkInForm.notes}
                  onChange={(e) => setWalkInForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="เช่น มาซ่อมเสริมทักษะก่อนสอบ OSCE"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingWalkIn}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-50 shadow-md shadow-teal-600/20 flex items-center gap-1.5 cursor-pointer"
                >
                  {savingWalkIn ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3.5 h-3.5" />
                      <span>บันทึก & เช็คอินเข้าฝึกทันที</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADMIN MANUAL / RETROACTIVE TIME ENTRY (STRICTLY ADMIN ONLY) */}
      {/* =================================================================== */}
      {bookingForManualTime && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-amber-200 dark:border-amber-800/70 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/70 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800/60">
                  <ShieldCheck className="w-3.5 h-3.5" /> เฉพาะผู้ดูแลระบบ (Admin Only)
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mt-1.5">
                  บันทึก / แก้ไขเวลาเข้าฝึกย้อนหลัง
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingForManualTime(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Booking Info Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-black text-slate-800 dark:text-slate-200">
                  {bookingForManualTime.bookingNumber}
                </span>
                <span className="text-[11px] font-bold text-teal-700 dark:text-teal-400">
                  {bookingForManualTime.slot?.room?.name || '-'}
                </span>
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                นิสิต: {formatUserName(bookingForManualTime.user)}{' '}
                {bookingForManualTime.user?.studentId && `(${bookingForManualTime.user.studentId})`}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                หัตถการ: <strong>{bookingForManualTime.skillTopic}</strong>
              </div>
            </div>

            <form onSubmit={handleSaveManualTime} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่เข้าฝึกจริง *
                </label>
                <input
                  type="date"
                  required
                  value={manualTimeForm.checkInDate}
                  onChange={(e) => setManualTimeForm((prev) => ({ ...prev, checkInDate: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    เวลาเช็คอิน (เข้า) *
                  </label>
                  <input
                    type="time"
                    required
                    value={manualTimeForm.checkInTime}
                    onChange={(e) => setManualTimeForm((prev) => ({ ...prev, checkInTime: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    เวลาเช็คเอาท์ (ออก)
                  </label>
                  <input
                    type="time"
                    disabled={!manualTimeForm.isCompleted}
                    required={manualTimeForm.isCompleted}
                    value={manualTimeForm.checkOutTime}
                    onChange={(e) => setManualTimeForm((prev) => ({ ...prev, checkOutTime: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-slate-100 disabled:opacity-40"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={manualTimeForm.isCompleted}
                  onChange={(e) => setManualTimeForm((prev) => ({ ...prev, isCompleted: e.target.checked }))}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                />
                <span>เช็คเอาท์เสร็จสิ้นแล้ว (คำนวณชั่วโมงฝึกทันที)</span>
              </label>

              {/* Live Calculated Duration Preview */}
              {manualTimeForm.isCompleted && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold flex items-center justify-between ${
                    manualCalculatedMinutes !== null && manualCalculatedMinutes > 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  <span>ระยะเวลาฝึกจริงที่คำนวณได้:</span>
                  <span>
                    {manualCalculatedMinutes !== null && manualCalculatedMinutes > 0
                      ? `${manualCalculatedMinutes} นาที (${(manualCalculatedMinutes / 60).toFixed(2)} ชม.)`
                      : 'เวลาออกต้องมากกว่าเวลาเข้า'}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  หมายเหตุ / เหตุผลการบันทึกเวลาย้อนหลัง *
                </label>
                <input
                  type="text"
                  required
                  value={manualTimeForm.notes}
                  onChange={(e) => setManualTimeForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="เช่น นิสิตลืมสแกนเช็คเอาท์ / อินเทอร์เน็ตหน้าห้องขัดข้อง"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setBookingForManualTime(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingManualTime || (manualTimeForm.isCompleted && (manualCalculatedMinutes === null || manualCalculatedMinutes <= 0))}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 disabled:opacity-50 shadow-md shadow-amber-600/20 flex items-center gap-1.5 cursor-pointer"
                >
                  {savingManualTime ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>ยืนยันบันทึกเวลา (Admin)</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
