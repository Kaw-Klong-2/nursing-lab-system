'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ChartMotionCardProps {
  className?: string;
  delayMs?: number;
  children: React.ReactNode | ((isVisible: boolean) => React.ReactNode);
}

/**
 * การ์ดหุ้มกราฟผู้บริหารที่ตรวจจับการเลื่อนหน้าจอ (IntersectionObserver)
 * เพื่อให้การ์ดและกราฟเล่นแอนิเมชันยืด/กวาดอย่างนุ่มนวลทันทีเมื่อผู้บริหารเลื่อนลงมาเห็น
 */
export default function ChartMotionCard({
  className = '',
  delayMs = 0,
  children,
}: ChartMotionCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsVisible(true);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const el = containerRef.current;
    if (!el) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-500 ease-out will-change-transform ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-4 scale-[0.985]'
      } hover:shadow-md hover:border-slate-300/90 dark:hover:border-slate-700 ${className}`}
    >
      {typeof children === 'function' ? children(isVisible) : children}
    </div>
  );
}
