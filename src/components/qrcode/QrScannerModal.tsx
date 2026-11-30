'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Camera,
  X,
  FlipHorizontal,
  Search,
  AlertTriangle,
  CheckCircle2,
  Barcode,
  Keyboard,
  Sparkles,
  Zap,
  ZapOff
} from 'lucide-react';

import {
  extractCleanCode,
  getOptimalCameraScannerConfig,
  getOptimalScanStartConfig,
  playScanSuccessBeep,
  createScanThrottle,
} from '@/lib/scanner-utils';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan?: (decodedText: string) => void;
}

export default function QrScannerModal({ isOpen, onClose, onScan }: QrScannerModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'CAMERA' | 'MANUAL'>('CAMERA');
  const [manualCode, setManualCode] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isTorchSupported, setIsTorchSupported] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const scannerRef = useRef<any>(null);
  const scanThrottleRef = useRef(createScanThrottle(1500));
  const readerElementId = 'qr-reader-video-container';

  // Helper to extract clean code from scanned text (URL, JSON, or plain barcode)
  const processScannedResult = (decodedText: string) => {
    if (!decodedText) return;
    const { cleanCode, detectedType } = extractCleanCode(decodedText);
    if (!cleanCode) return;

    if (onScan) {
      stopScanner();
      onClose();
      onScan(cleanCode);
      return;
    }

    // Standalone Navigation
    if (detectedType === 'PRACTICE' || decodedText.includes('/practice')) {
      stopScannerAndNavigate(`/practice?token=${encodeURIComponent(cleanCode)}`);
      return;
    }

    if (detectedType === 'STORAGE_ROOM' || decodedText.includes('/storage/room/')) {
      stopScannerAndNavigate(`/storage/room/${encodeURIComponent(cleanCode)}`);
      return;
    }

    if (detectedType === 'STORAGE' || decodedText.includes('/storage/')) {
      stopScannerAndNavigate(`/storage/${encodeURIComponent(cleanCode)}`);
      return;
    }

    if (detectedType === 'CONSUMABLE' || decodedText.includes('/consumable/')) {
      stopScannerAndNavigate(`/consumable/${encodeURIComponent(cleanCode)}`);
      return;
    }

    // Default to Asset
    stopScannerAndNavigate(`/asset/${encodeURIComponent(cleanCode)}`);
  };

  const stopScannerAndNavigate = (targetUrl: string) => {
    stopScanner();
    onClose();
    router.push(targetUrl);
  };

  const stopScanner = async () => {
    setIsTorchOn(false);
    setIsTorchSupported(false);
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        // ignore stop error
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const toggleTorch = async () => {
    if (!scannerRef.current) return;
    try {
      const nextState = !isTorchOn;
      await scannerRef.current.applyVideoConstraints({
        advanced: [{ torch: nextState }],
      });
      setIsTorchOn(nextState);
    } catch (e) {
      console.warn('Torch toggle failed', e);
    }
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'CAMERA') {
      stopScanner();
      return;
    }

    let isMounted = true;

    async function startScanner() {
      setCameraError(null);
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');

        if (!isMounted) return;

        // Check container
        const container = document.getElementById(readerElementId);
        if (!container) return;

        // สถาปัตยกรรม High-Performance Scanner: Native GPU BarcodeDetector + กรองเฉพาะฟอร์แมตที่ใช้จริง
        const scannerConfig = getOptimalCameraScannerConfig([
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.EAN_13,
        ]);

        const html5QrCode = new Html5Qrcode(readerElementId, scannerConfig);
        scannerRef.current = html5QrCode;

        // คอนฟิก 24 FPS, Continuous Auto-Focus และพื้นที่สแกนกว้างพิเศษ (Wide Scan)
        const startConfig = getOptimalScanStartConfig({
          fps: 24,
          isWideScan: true,
        });

        await html5QrCode.start(
          { facingMode: 'environment' }, // กล้องหลัง
          startConfig,
          (decodedText) => {
            // ระบบ Throttle และเสียง Beep ตอบสนองระดับเสี้ยววินาที
            scanThrottleRef.current(decodedText, () => {
              playScanSuccessBeep();
              processScannedResult(decodedText);
            });
          },
          () => {
            // Frame error (normal during scanning)
          }
        );

        if (isMounted) {
          setIsScanning(true);
          // ตรวจสอบความสามารถเปิดไฟฉาย (Torch)
          try {
            const capabilities: any = html5QrCode.getRunningTrackCameraCapabilities();
            if (capabilities && (capabilities.torch || capabilities.torchFeature)) {
              setIsTorchSupported(true);
            }
          } catch {
            // ignore if not supported
          }
        }
      } catch (err: any) {
        console.error('Camera Scanner Error:', err);
        if (isMounted) {
          setCameraError(
            err?.name === 'NotAllowedError'
              ? 'กรุณาอนุญาตให้ระบบเข้าถึงกล้องถ่ายรูปในเบราว์เซอร์ของคุณ'
              : 'ไม่สามารถเปิดกล้องได้ หรืออุปกรณ์ของคุณไม่มีกล้องที่ใช้งานได้'
          );
          setActiveTab('MANUAL');
        }
      }
    }

    // Small delay to ensure DOM rendered
    const timer = setTimeout(() => {
      startScanner();
    }, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      stopScanner();
    };
  }, [isOpen, activeTab]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    processScannedResult(manualCode);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn font-sans">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto space-y-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 pb-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-800/60 flex items-center justify-center text-teal-600 dark:text-teal-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">สแกน QR Code ครุภัณฑ์</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">ส่องกล้องไปที่ป้าย QR Code เพื่อดูข้อมูลทันที</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
            <button
              onClick={() => setActiveTab('CAMERA')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'CAMERA'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>เปิดกล้องสแกน</span>
            </button>
            <button
              onClick={() => setActiveTab('MANUAL')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'MANUAL'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>ยิงบาร์โค้ด / พิมพ์รหัส</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 pt-0 space-y-4">
          {activeTab === 'CAMERA' && (
            <div className="space-y-3">
              {/* Camera Container */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-square flex items-center justify-center border-2 border-teal-500/30 shadow-inner">
                <div id={readerElementId} className="w-full h-full" />

                {/* Torch / Flashlight Button */}
                {isScanning && !cameraError && isTorchSupported && (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    className={`absolute top-3 right-3 z-20 p-2.5 rounded-xl backdrop-blur-md transition-all cursor-pointer ${
                      isTorchOn
                        ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.9)] scale-105'
                        : 'bg-black/40 text-white/90 hover:bg-black/60 border border-white/10'
                    }`}
                    title={isTorchOn ? 'ปิดไฟฉาย' : 'เปิดไฟฉาย'}
                  >
                    {isTorchOn ? <Zap className="w-4 h-4 fill-current" /> : <ZapOff className="w-4 h-4" />}
                  </button>
                )}

                {/* World-Class 1:1 Square Viewfinder Reticle Overlay */}
                {isScanning && !cameraError && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                    {/* Square Framing Box (1:1 Ratio) */}
                    <div className="relative w-56 h-56 max-w-[78%] max-h-[78%] aspect-square">
                      {/* 4 Glowing Corner Brackets */}
                      <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-teal-400 rounded-tl-xl shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
                      <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-teal-400 rounded-tr-xl shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
                      <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-teal-400 rounded-bl-xl shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
                      <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-teal-400 rounded-br-xl shadow-[0_0_8px_rgba(45,212,191,0.6)]" />

                      {/* Animated Laser Scan Line */}
                      <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_10px_rgba(45,212,191,0.9)] animate-scanner-laser" />

                      {/* Subtle Center Reticle Dot */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-teal-400/40" />
                    </div>
                  </div>
                )}

                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/90 p-6 flex flex-col items-center justify-center text-center text-white space-y-3">
                    <AlertTriangle className="w-10 h-10 text-amber-400" />
                    <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
                    <button
                      onClick={() => setActiveTab('MANUAL')}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition cursor-pointer"
                    >
                      สลับไปพิมพ์รหัสแทน
                    </button>
                  </div>
                )}
              </div>

              <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                วางกล้องให้ตรงกับป้าย QR Code ระบบจะตรวจจับและเปิดหน้าให้อัตโนมัติ
              </p>
            </div>
          )}

          {activeTab === 'MANUAL' && (
            <form onSubmit={handleManualSubmit} className="space-y-3 pt-2">
              <div className="p-3 bg-teal-50/70 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/60 rounded-2xl text-[11px] text-teal-800 dark:text-teal-200 flex items-center gap-2">
                <Barcode className="w-4 h-4 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                <span>รองรับเครื่องยิงบาร์โค้ด USB หรือพิมพ์รหัสแล็บ/เลขครุภัณฑ์</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  รหัสครุภัณฑ์ หรือเลขที่สแกนได้
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="เช่น MNK-2569-01 หรือ 7440-001-0001/2569"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono uppercase text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>ค้นหาและเปิดดูข้อมูลครุภัณฑ์</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
