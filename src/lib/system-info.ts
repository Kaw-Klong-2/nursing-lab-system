import { APP_VERSION, APP_BUILD_DATE } from './version';

/**
 * System Information & Branding Constants
 * KUNurse+Lab Platform
 * Copyright (c) 2026 KIy{d6]K. All rights reserved.
 */
export const SYSTEM_INFO = {
  brandName: 'KUNurse+Lab',
  brandPrefix: 'KUNurse',
  brandSuffix: 'Lab',
  fullName: 'KUNurse+Lab | ระบบบริหารจัดการห้องปฏิบัติการพยาบาล',
  thaiTitle: 'ระบบบริหารจัดการห้องปฏิบัติการพยาบาล',
  thaiSub: 'ระบบบริหารจัดการห้องปฏิบัติการพยาบาลและคลังพัสดุ คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์',
  englishSub: 'Nursing Simulation Lab & Resource Management Platform',
  version: APP_VERSION,
  build: `Production (v${APP_VERSION} • ${APP_BUILD_DATE})`,
  copyrightYear: '2026',
  copyrightOwner: 'KIy{d6]K',
  developerPseudonym: 'KIy{d6]K',
  developerCredit: 'Developed by KIy{d6]K',
  fullCreditText: '© 2026 KIy{d6]K. All rights reserved.',
  licenseNoticeTh:
    'สงวนลิขสิทธิ์ © 2026 KIy{d6]K แต่เพียงผู้เดียว ห้ามคัดลอก ดัดแปลง แจกจ่าย หรือทำซ้ำส่วนหนึ่งส่วนใดของซอฟต์แวร์นี้โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษรจากเจ้าของลิขสิทธิ์',
  institution: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยเกษตรศาสตร์',
  facultyShort: 'KU Nursing',
  techStack: [
    'Next.js 15 (App Router)',
    'TypeScript 5.x',
    'Tailwind CSS',
    'Supabase Cloud (PostgreSQL)',
    'Prisma ORM',
    'Web Push & Service Worker PWA',
  ],
} as const;
