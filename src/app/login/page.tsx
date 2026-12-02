'use client';

import React, { useState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Stethoscope,
  Lock,
  Mail,
  ArrowRight,
  Building2,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  X,
  HelpCircle,
  Clock,
  User,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, currentUser, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [timeoutNotice, setTimeoutNotice] = useState(false);
  const [ssoNotice, setSsoNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [googleGisLoaded, setGoogleGisLoaded] = useState(false);
  const [isEmbeddedInIframe, setIsEmbeddedInIframe] = useState(false);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setIsEmbeddedInIframe(window.self !== window.top);
    } catch {
      setIsEmbeddedInIframe(true);
    }
  }, []);

  const getDestinationUrl = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      if (redirect && redirect.startsWith('/') && !redirect.startsWith('//')) {
        return redirect;
      }
    }
    return '/';
  };

  // Check if redirected due to session timeout or deep-link
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reason') === 'timeout') {
        setTimeoutNotice(true);
      }
      const ssoMsg = params.get('sso_notice');
      if (ssoMsg) {
        setSsoNotice(ssoMsg);
      }
      if (params.get('error')) {
        setError(params.get('error'));
      }
      const hintEmail = params.get('login_hint') || params.get('email');
      if (hintEmail) {
        setEmail(hintEmail);
      }
    }
  }, []);

  // Forgot password modal state
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'REQUEST' | 'VERIFY'>('REQUEST');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // If already logged in, redirect straight to destination
  useEffect(() => {
    if (!isLoading && currentUser) {
      router.replace(getDestinationUrl());
    }
  }, [currentUser, isLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTimeoutNotice(false);
    setSsoNotice(null);
    setSubmitting(true);

    const res = await login(email, password, rememberMe);
    if (res.success) {
      router.replace(getDestinationUrl());
    } else {
      setError(res.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      setSubmitting(false);
    }
  };

  const googleProcessingRef = useRef(false);

  // Handle Google OAuth Credential
  const handleGoogleCredentialResponse = async (response: any) => {
    if (!response || !response.credential) {
      setError('ไม่พบข้อมูลการยืนยันตัวตนจาก Google');
      return;
    }

    if (googleProcessingRef.current) return;
    googleProcessingRef.current = true;

    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setError(null);
    setTimeoutNotice(false);
    setGoogleSubmitting(true);

    const safetyTimer = setTimeout(() => {
      if (googleProcessingRef.current) {
        setGoogleSubmitting(false);
        googleProcessingRef.current = false;
      }
    }, 12000);

    try {
      const res = await loginWithGoogle(response.credential, rememberMe);
      clearTimeout(safetyTimer);
      if (res.success) {
        const dest = getDestinationUrl();
        router.replace(dest);
        setTimeout(() => {
          if (typeof window !== 'undefined' && window.location.pathname.startsWith('/login')) {
            window.location.replace(dest);
          }
        }, 600);
      } else {
        setError(res.error || 'เข้าสู่ระบบด้วย Google ไม่สำเร็จ');
        setGoogleSubmitting(false);
        googleProcessingRef.current = false;
      }
    } catch (err) {
      clearTimeout(safetyTimer);
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ Google');
      setGoogleSubmitting(false);
      googleProcessingRef.current = false;
    }
  };

  useEffect(() => {
    const handleWindowMessage = (event: MessageEvent) => {
      if (event.origin?.includes('accounts.google.com') && event.data) {
        try {
          const raw = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
          const cred = raw?.credential || raw?.id_token;
          if (cred && !googleProcessingRef.current) {
            handleGoogleCredentialResponse({ credential: cred });
          }
        } catch (e) {}
      }
    };
    window.addEventListener('message', handleWindowMessage);
    return () => window.removeEventListener('message', handleWindowMessage);
  }, [rememberMe]);

  // Initialize Google Identity Services button
  const initializeGoogleBtn = () => {
    const clientId =
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      '852809851978-sdl1j15pb8db2uh6lm9kcmopghn4hhv2.apps.googleusercontent.com';
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.id && googleBtnContainerRef.current) {
      try {
        // Expose callback globally so GIS in all browser contexts can reliably invoke it
        (window as any).handleGoogleCredentialResponse = handleGoogleCredentialResponse;

        const searchParams = new URLSearchParams(window.location.search);
        const loginHint = searchParams.get('login_hint') || searchParams.get('email');

        // Only iOS WebKit Standalone (Add to Home Screen) blocks window.opener popups.
        // Windows / Desktop PWA, standard browsers, and cross-origin iframes MUST use popup mode
        // because accounts.google.com blocks rendering inside an iframe.
        const isIosStandalone =
          typeof window !== 'undefined' && Boolean((window.navigator as any).standalone);
        let inIframe = false;
        try {
          inIframe = window.self !== window.top;
        } catch {
          inIframe = true;
        }

        const initOptions: any = {
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        };
        if (loginHint) {
          initOptions.login_hint = loginHint;
        }

        if (
          !inIframe &&
          ((isIosStandalone && process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_MODE !== 'false') ||
            process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_MODE === 'true')
        ) {
          initOptions.ux_mode = 'redirect';
          initOptions.login_uri = `${window.location.origin}/api/auth/google/callback`;
        }

        (window as any).google.accounts.id.initialize(initOptions);

        const containerWidth = googleBtnContainerRef.current.clientWidth || 320;
        const btnWidth = Math.min(Math.max(containerWidth, 240), 380);

        // Render Google button inside container
        (window as any).google.accounts.id.renderButton(googleBtnContainerRef.current, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'rectangular',
          text: 'signin_with',
          logo_alignment: 'left',
          width: String(btnWidth),
          locale: 'th',
        });
        setGoogleGisLoaded(true);
        return true;
      } catch (err) {
        console.error('Failed to initialize Google Sign-In button', err);
      }
    }
    return false;
  };

  useEffect(() => {
    if (initializeGoogleBtn()) return;
    const interval = setInterval(() => {
      if (initializeGoogleBtn()) {
        clearInterval(interval);
      }
    }, 100);
    const timeout = setTimeout(() => clearInterval(interval), 8000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    setDevOtpHint(null);
    setForgotSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setForgotError(data.error || 'ไม่สามารถส่งคำขอรีเซ็ตรหัสผ่านได้');
        setForgotSubmitting(false);
        return;
      }

      setForgotSuccess(data.message);
      if (data.devOtp) {
        setDevOtpHint(data.devOtp);
      }
      setForgotStep('VERIFY');
    } catch (err) {
      setForgotError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setForgotSubmitting(false);
    }
  };

  // Step 2: Verify OTP and Set New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (newPassword.length < 6) {
      setForgotError('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setForgotSubmitting(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail,
          otpCode: forgotOtp,
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setForgotError(data.error || 'การรีเซ็ตรหัสผ่านไม่สำเร็จ');
        setForgotSubmitting(false);
        return;
      }

      setForgotSuccess('รีเซ็ตรหัสผ่านใหม่สำเร็จแล้ว ท่านสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที');
      // Prefill login form
      setEmail(forgotEmail);
      setPassword(newPassword);

      setTimeout(() => {
        setIsForgotModalOpen(false);
        setForgotStep('REQUEST');
        setForgotEmail('');
        setForgotOtp('');
        setNewPassword('');
        setConfirmPassword('');
        setForgotSuccess(null);
      }, 2000);
    } catch (err) {
      setForgotError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50/80 via-slate-50 to-emerald-50/70 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Ambient Glow Orbs */}
      <div className="w-96 h-96 rounded-full bg-teal-200/40 blur-3xl absolute -top-20 -left-20 pointer-events-none" />
      <div className="w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl absolute -bottom-20 -right-20 pointer-events-none" />

      <div className="max-w-4xl w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column (Desktop Hero / Mascot Showcase) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-start space-y-4">
            {/* Welcoming Speech Bubble */}
            <div className="relative bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-lg shadow-teal-900/5 border border-teal-100 text-slate-800 text-xs font-medium space-y-1 max-w-xs animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center gap-1.5 text-teal-700 font-bold text-sm">
                <span>สวัสดีค่ะ ยินดีต้อนรับค่ะ</span>
                <span className="text-base">👩‍⚕️✨</span>
              </div>
              <p className="text-slate-600 leading-relaxed text-[12px]">
                ยินดีต้อนรับอาจารย์ เจ้าหน้าที่ และ<strong className="text-teal-800 font-bold">นิสิต</strong> สู่ระบบบริหารจัดการห้องปฏิบัติการพยาบาลค่ะ
              </p>
              {/* Speech bubble tail */}
              <div className="absolute -bottom-2 left-10 w-4 h-4 bg-white border-r border-b border-teal-100 transform rotate-45" />
            </div>

            {/* Mascot Image with 3D Ground Shadow */}
            <div className="relative pt-1 pl-3 group">
              <img
                src="/images/nurse-mascot.png"
                alt="Nurse Mascot"
                className="w-60 max-w-full object-contain filter drop-shadow-md hover:scale-[1.02] transition-transform duration-300"
              />
            </div>

            {/* Feature Highlights */}
            <div className="space-y-2 pt-1 w-full max-w-xs">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-teal-800 bg-white/80 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-teal-100 shadow-sm">
                <span className="text-sm">🏥</span>
                <span>จองห้องฝึกปฏิบัติการทักษะ & ห้องแล็บ</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold text-teal-800 bg-white/80 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-teal-100 shadow-sm">
                <span className="text-sm">📦</span>
                <span>ระบบเบิก-ยืมพัสดุและเวชภัณฑ์</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-semibold text-teal-800 bg-white/80 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-teal-100 shadow-sm">
                <span className="text-sm">🔔</span>
                <span>แจ้งเตือนสถานะคำขอแบบเรียลไทม์</span>
              </div>
            </div>
          </div>

          {/* Right Column (Login Card & Mobile Header) */}
          <div className="lg:col-span-7 max-w-md mx-auto w-full space-y-4 sm:space-y-5">
            {/* Brand Header */}
            <div className="text-center space-y-1.5 sm:space-y-2">
              <div className="inline-flex items-center justify-center w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/20 mb-0.5">
                <Stethoscope className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight flex items-center justify-center gap-0.5">
                <span>KUNurse</span>
                <span className="text-teal-600 font-black select-none">+</span>
                <span>Lab</span>
              </h1>
              <p className="text-xs text-teal-800 font-semibold flex items-center justify-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-600" /> ระบบบริหารจัดการห้องปฏิบัติการพยาบาล
              </p>
              <p className="text-[11px] text-slate-500">
                คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
              </p>
            </div>

            {/* Login Card */}
            <div className="bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xl shadow-teal-950/5 border border-teal-100/80 space-y-4 sm:space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-800">เข้าสู่ระบบ (Sign In)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  กรอกอีเมลและรหัสผ่านเพื่อเข้าสู่ระบบงานจริง
                </p>
              </div>

              {timeoutNotice && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">เซสชันหมดอายุ</div>
                    <div className="text-[11px] text-amber-800 font-normal mt-0.5">
                      ไม่มีการใช้งานเป็นเวลานานเกินกำหนด ระบบออกจากระบบอัตโนมัติเพื่อความปลอดภัย กรุณาเข้าสู่ระบบใหม่อีกครั้ง
                    </div>
                  </div>
                </div>
              )}

              {ssoNotice && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">เชื่อมต่ออัตโนมัติไม่สำเร็จ</div>
                    <div className="text-[11px] text-amber-800 font-normal mt-0.5 leading-relaxed">
                      {ssoNotice}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    รหัสประจำตัว (ID) หรือ อีเมล
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="เช่น admin, 6610210099 หรืออีเมล"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">รหัสผ่าน</label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setForgotStep('REQUEST');
                        setForgotError(null);
                        setForgotSuccess(null);
                        setIsForgotModalOpen(true);
                      }}
                      className="text-[11px] text-teal-600 hover:text-teal-700 font-semibold hover:underline cursor-pointer"
                    >
                      ลืมรหัสผ่าน?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="กรอกรหัสผ่าน"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-10 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between px-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300 accent-teal-600"
                    />
                    <span className="text-xs font-medium text-slate-700">จดจำฉันไว้ในระบบ</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    {rememberMe ? 'ค้างไว้ 30 วัน (มือถือ)' : 'ค้างไว้ 8 ชม. (คอมแล็บ)'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || googleSubmitting}
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-lg shadow-teal-600/30 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{submitting ? 'กำลังตรวจสอบรหัสผ่าน...' : 'เข้าสู่ระบบด้วยรหัสผ่าน'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase">
                  <span className="bg-white px-3 font-semibold text-slate-400">
                    หรือเข้าสู่ระบบด้วย
                  </span>
                </div>
              </div>

              {/* Google Sign-In Section (Instant Preloaded Official Google Button) */}
              <div className="space-y-2.5">
                <Script
                  src="https://accounts.google.com/gsi/client"
                  strategy="afterInteractive"
                  onLoad={() => initializeGoogleBtn()}
                />

                <div className="relative flex justify-center items-center w-full min-h-[44px]">
                  {/* Instant Visual Placeholder while Google GIS iframe initializes (<100ms) */}
                  {!googleGisLoaded && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 z-0 w-full py-2.5 px-4 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-3 pointer-events-none select-none"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>ลงชื่อเข้าใช้ด้วย Google</span>
                    </div>
                  )}

                  {/* Official Google Sign-In Button Container (Primary Interactive Layer) */}
                  <div
                    ref={googleBtnContainerRef}
                    className={`relative z-10 w-full flex justify-center min-h-[44px] ${
                      googleSubmitting ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  />
                </div>

                {googleSubmitting && (
                  <div className="text-center text-xs font-semibold text-teal-600 animate-pulse flex items-center justify-center gap-1.5 pt-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>กำลังยืนยันตัวตนกับบัญชี Google...</span>
                  </div>
                )}

                <p className="text-[11px] text-center text-slate-500">
                  รองรับบัญชี Google มหาวิทยาลัยเกษตรศาสตร์ (@ku.th)
                </p>

                {isEmbeddedInIframe && (
                  <div className="pt-1 text-center">
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : 'https://nursing-lab-system.vercel.app/login'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-600 hover:text-teal-700 hover:underline transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>เปิดระบบเต็มหน้าต่างใหม่ (กรณีเบราว์เซอร์จำกัดการเข้าสู่ระบบในกรอบ)</span>
                    </a>
                  </div>
                )}
              </div>

              {/* System Info / Security Note */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                  การเข้ารหัสรหัสผ่าน Bcrypt มาตรฐานสูง
                </span>
                <span>ติดต่อแอดมินเพื่อขอเปิดบัญชีใช้งาน</span>
              </div>
            </div>

            {/* Footer Credit & Copyright */}
            <div className="pt-1 text-center select-none space-y-1">
              <p className="text-[11px] text-slate-400 font-mono tracking-wide">
                &copy; 2026 Developed by <span className="font-semibold text-slate-500">KIy&#123;d6]K</span>
              </p>
              <p className="text-[10px] text-slate-400">
                KUNurse+Lab &bull; คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Forgot Password / Reset Modal */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-teal-600 via-teal-700 to-emerald-600 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-teal-300">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">รีเซ็ตรหัสผ่าน (Reset Password)</h3>
                  <p className="text-[11px] text-teal-200">
                    {forgotStep === 'REQUEST' ? 'ขั้นตอนที่ 1: ขอรหัสยืนยัน OTP' : 'ขั้นตอนที่ 2: กรอกรหัส OTP และตั้งรหัสผ่านใหม่'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {forgotError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{forgotError}</span>
                </div>
              )}

              {forgotSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{forgotSuccess}</span>
                </div>
              )}

              {devOtpHint && (
                <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-900 text-xs font-semibold space-y-1">
                  <div className="flex items-center gap-1.5 text-cyan-700 font-bold">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>รหัสยืนยัน OTP สำหรับทดสอบ:</span>
                  </div>
                  <div className="font-mono text-base font-extrabold text-teal-700 tracking-wider">
                    {devOtpHint}
                  </div>
                </div>
              )}

              {forgotStep === 'REQUEST' ? (
                /* Step 1: Request OTP Form */
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      รหัสประจำตัว (ID) หรือ อีเมล
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="เช่น admin, 6610210099 หรืออีเมล"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-4 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      ระบบจะส่งรหัสยืนยัน 6 หลัก (OTP) ไปยังอีเมลที่ผูกไว้กับบัญชีของท่าน
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      disabled={forgotSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <span>{forgotSubmitting ? 'กำลังส่งรหัส OTP...' : 'ส่งรหัสยืนยัน OTP'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Verify OTP & Set New Password */
                <form onSubmit={handleResetPassword} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">รหัสยืนยัน OTP (6 หลัก)</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="เช่น 123456"
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-center text-base font-mono font-bold tracking-widest focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">รหัสผ่านใหม่</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="อย่างน้อย 6 ตัวอักษร"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ยืนยันรหัสผ่านใหม่อีกครั้ง</label>
                    <div className="relative">
                      <input
                        type="password"
                        required
                        placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-medium focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep('REQUEST')}
                      className="text-xs font-semibold text-teal-600 hover:underline cursor-pointer"
                    >
                      ← ย้อนกลับ
                    </button>
                    <button
                      type="submit"
                      disabled={forgotSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{forgotSubmitting ? 'กำลังบันทึก...' : 'ยืนยันรหัสผ่านใหม่'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
