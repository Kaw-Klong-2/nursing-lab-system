#!/usr/bin/env node
/**
 * Capture Real Live-UI Screenshots of KUNurse+Lab v2.14.0 (Desktop + Mobile)
 * Uses headless Chrome via native Chrome DevTools Protocol (CDP) with zero-PII
 * anonymized demo student data paired with real non-PII KU Nursing Lab catalog items.
 *
 * Output:
 *   - manual/images/student_v214/*.png (Retina 2x annotated PNGs)
 *   - public/manuals/images/*.png      (Web-ready copies for /help)
 */
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env manually so Prisma works cleanly
const envPath = path.join(ROOT_DIR, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const OUT_DIR = path.join(ROOT_DIR, 'manual', 'images', 'student_v214');
const PUBLIC_IMG_DIR = path.join(ROOT_DIR, 'public', 'manuals', 'images');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_IMG_DIR, { recursive: true });

const BASE_URL = process.env.CAPTURE_BASE_URL || 'http://localhost:3099';
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];
const BROWSER_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!BROWSER_PATH) {
  throw new Error('Chrome or Edge binary not found.');
}

// ============================================================================
// 1. FETCH REAL NON-PII CATALOG DATA FROM PRISMA (Items, Rooms, Kits ONLY)
// ============================================================================
async function loadNonPiiCatalog() {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  try {
    const [eqRaw, conRaw, roomsRaw, kitsRaw, categoriesRaw] = await Promise.all([
      prisma.item.findMany({
        where: { type: 'EQUIPMENT', imageUrl: { not: null } },
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          unit: true,
          brand: true,
          model: true,
          location: true,
          imageUrl: true,
          isBorrowable: true,
          categoryId: true,
          category: { select: { id: true, name: true, code: true, type: true } },
        },
        take: 10,
        orderBy: { code: 'asc' },
      }),
      prisma.item.findMany({
        where: { type: 'CONSUMABLE', imageUrl: { not: null } },
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          unit: true,
          usageUnit: true,
          conversionRatio: true,
          location: true,
          imageUrl: true,
          categoryId: true,
          category: { select: { id: true, name: true, code: true, type: true } },
        },
        take: 10,
        orderBy: { code: 'asc' },
      }),
      prisma.practiceRoom.findMany({
        where: { isActive: true },
        select: { id: true, code: true, name: true, location: true, capacity: true, description: true },
        take: 5,
        orderBy: { code: 'asc' },
      }),
      prisma.practiceKit.findMany({
        where: { isActive: true },
        select: {
          id: true,
          code: true,
          name: true,
          category: true,
          description: true,
          targetCourse: true,
          imageUrl: true,
          isActive: true,
          items: {
            select: {
              id: true,
              quantity: true,
              itemId: true,
              item: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                  type: true,
                  unit: true,
                  imageUrl: true,
                },
              },
            },
          },
        },
        take: 6,
        orderBy: { code: 'asc' },
      }),
      prisma.category.findMany({
        select: { id: true, code: true, name: true, type: true },
        take: 20,
      }),
    ]);

    return { eqRaw, conRaw, roomsRaw, kitsRaw, categoriesRaw };
  } finally {
    await prisma.$disconnect();
  }
}

// ============================================================================
// 2. BUILD ZERO-PII ANONYMIZED DEMO DATASET
// ============================================================================
function buildDemoData({ eqRaw, conRaw, roomsRaw, kitsRaw, categoriesRaw }) {
  const now = new Date();
  const isoDayOffset = (days, hour = 9, min = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  };
  const ymdOffset = (days) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const DEMO_STUDENT = {
    id: 'demo-student-001',
    prefix: 'นางสาว',
    name: 'ณัฐธิดา ใจดี',
    email: 'natthida.j@ku.th',
    role: 'USER',
    studentId: '6711700123',
    department: 'คณะพยาบาลศาสตร์ (นิสิตชั้นปีที่ 2)',
    phone: '080-000-0123',
    status: 'ACTIVE',
  };

  const DEMO_COMPANIONS = [
    DEMO_STUDENT,
    {
      id: 'demo-student-002',
      prefix: 'นางสาว',
      name: 'พิมพ์ชนก สุขใจ',
      email: 'pimchanok.s@ku.th',
      role: 'USER',
      studentId: '6711700124',
      department: 'คณะพยาบาลศาสตร์',
    },
    {
      id: 'demo-student-003',
      prefix: 'นาย',
      name: 'ธนภัทร พยาบาลดี',
      email: 'thanaphat.p@ku.th',
      role: 'USER',
      studentId: '6711700125',
      department: 'คณะพยาบาลศาสตร์',
    },
  ];

  const DEMO_INSTRUCTORS = [
    {
      id: 'demo-teacher-001',
      prefix: 'อ.ดร.',
      name: 'สุภาวดี พยาบาลศาสตร์',
      email: 'supawadee.p@ku.th',
      role: 'TEACHER',
      department: 'สาขาการพยาบาลพื้นฐาน',
    },
    {
      id: 'demo-teacher-002',
      prefix: 'ผศ.ดร.',
      name: 'กมลชนก ใจมั่น',
      email: 'kamonchanok.j@ku.th',
      role: 'TEACHER',
      department: 'สาขาการพยาบาลผู้ใหญ่และผู้สูงอายุ',
    },
    {
      id: 'demo-teacher-003',
      prefix: 'อ.',
      name: 'ปิยะธิดา สุขสวัสดิ์',
      email: 'piyathida.s@ku.th',
      role: 'APPROVER',
      department: 'สาขาการพยาบาลเด็กและวัยรุ่น',
    },
  ];

  const DEMO_COURSES = [
    {
      id: 'demo-course-001',
      code: '01901211',
      name: 'ปฏิบัติการพยาบาลพื้นฐาน (Fundamental Nursing Lab)',
      semester: '1/2569',
      academicYear: '2569',
      isActive: true,
      instructorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      instructorId: 'demo-teacher-001',
      instructor: DEMO_INSTRUCTORS[0],
      sections: ['Sec 1', 'Sec 2', 'Sec 3'],
      subGroups: [
        { id: 'sg-101', name: 'กลุ่มย่อย 1: การทำแผลปลอดเชื้อ (Sterile Dressing)', sortOrder: 1, isActive: true },
        { id: 'sg-102', name: 'กลุ่มย่อย 2: การสวนปัสสาวะ (Foley Catheterization)', sortOrder: 2, isActive: true },
        { id: 'sg-103', name: 'กลุ่มย่อย 3: การฉีดยาเข้ากล้ามเนื้อ (IM Injection)', sortOrder: 3, isActive: true },
      ],
      _count: { enrollments: 120 },
    },
    {
      id: 'demo-course-002',
      code: '01901222',
      name: 'ปฏิบัติการประเมินภาวะสุขภาพ (Health Assessment Lab)',
      semester: '1/2569',
      academicYear: '2569',
      isActive: true,
      instructorName: 'ผศ.ดร.กมลชนก ใจมั่น',
      instructorId: 'demo-teacher-002',
      instructor: DEMO_INSTRUCTORS[1],
      sections: ['Sec 1', 'Sec 2'],
      subGroups: [
        { id: 'sg-201', name: 'กลุ่มย่อย 1: การตรวจร่างกายระบบหัวใจและปอด', sortOrder: 1, isActive: true },
        { id: 'sg-202', name: 'กลุ่มย่อย 2: การตรวจระบบประสาทและสัญญาณชีพ', sortOrder: 2, isActive: true },
      ],
      _count: { enrollments: 118 },
    },
  ];

  const equipmentList = eqRaw.map((item, idx) => {
    const assets = [1, 2, 3].map((seq) => ({
      id: `demo-asset-${idx + 1}-${seq}`,
      itemId: item.id,
      assetCode: `${item.code}-${String(seq).padStart(2, '0')}`,
      sequenceNumber: seq,
      location: item.location || 'ห้อง Prep Room ชั้น 3',
      brand: item.brand || 'Laerdal',
      model: item.model || 'Sim-Standard',
      condition: 'GOOD',
      status: 'AVAILABLE',
      isBorrowable: true,
      imageUrl: item.imageUrl,
      item: { id: item.id, code: item.code, name: item.name, imageUrl: item.imageUrl, category: item.category },
    }));
    return {
      ...item,
      currentStock: 6,
      physicalStock: 6,
      availableStock: 5,
      reservedStock: 1,
      isBorrowable: true,
      location: item.location || 'ห้อง Prep Room ชั้น 3',
      customBadge: idx === 0 ? 'OSCE ยอดนิยม' : idx === 1 ? 'ฝึกทักษะพื้นฐาน' : null,
      customBadgeColor: idx === 0 ? 'teal' : 'indigo',
      assets,
      availableAssets: assets,
      stockLots: [],
    };
  });

  const consumablesList = conRaw.map((item, idx) => ({
    ...item,
    currentStock: 40 + idx * 10,
    physicalStock: 40 + idx * 10,
    availableStock: 38 + idx * 10,
    reservedStock: 2,
    conversionRatio: item.conversionRatio || 10,
    usageUnit: item.usageUnit || 'ชิ้น',
    unitCost: 45 + idx * 15,
    location: item.location || 'ตู้เวชภัณฑ์ A1 ชั้น 3',
    stockLots: [
      {
        id: `demo-lot-${idx + 1}`,
        lotNumber: `LOT-2569-${String(idx + 1).padStart(2, '0')}`,
        quantity: 40 + idx * 10,
        expiryDate: isoDayOffset(240),
        isExpired: false,
      },
    ],
  }));

  const eq0 = equipmentList[0] || { id: 'eq-1', code: 'EQ-001', name: 'หุ่นฝึกสวนปัสสาวะ (Catheterization Model)', unit: 'ชุด' };
  const eq1 = equipmentList[1] || { id: 'eq-2', code: 'EQ-002', name: 'เครื่องวัดความดันโลหิตดิจิทัล', unit: 'เครื่อง' };
  const eq2 = equipmentList[2] || { id: 'eq-3', code: 'EQ-003', name: 'หูฟังแพทย์ Stethoscope', unit: 'อัน' };
  const con0 = consumablesList[0] || { id: 'con-1', code: 'CON-001', name: 'ถุงมือตรวจโรค (Examination Gloves)', unit: 'กล่อง', usageUnit: 'คู่' };
  const con1 = consumablesList[1] || { id: 'con-2', code: 'CON-002', name: 'ชุดทำแผลปลอดเชื้อ (Sterile Dressing Set)', unit: 'ชุด', usageUnit: 'ชุด' };

  const DEMO_BORROWS = [
    {
      id: 'demo-brw-001',
      requestNumber: 'BRW-2569-0218',
      status: 'DISPENSED',
      useTarget: 'SIMULATION',
      purpose: 'ฝึกทักษะการสวนปัสสาวะและตรวจสัญญาณชีพ เตรียมสอบ OSCE ณ ห้อง Skill Lab 1',
      borrowDate: isoDayOffset(-1, 9, 0),
      expectedReturnDate: isoDayOffset(2, 16, 30),
      createdAt: isoDayOffset(-2, 10, 15),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      courseSubGroupId: 'sg-102',
      courseSubGroup: DEMO_COURSES[0].subGroups[1],
      sectionLabel: 'Sec 1',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      teacherAcknowledged: true,
      teacherAcknowledgedBy: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      approvedBy: 'เจ้าหน้าที่ห้องปฏิบัติการ',
      items: [
        {
          id: 'bi-1',
          itemId: eq0.id,
          quantity: 1,
          returnedQty: 0,
          item: eq0,
          asset: eq0.assets?.[0] || { id: 'a1', assetCode: `${eq0.code}-01`, condition: 'GOOD' },
          assetCode: eq0.assets?.[0]?.assetCode || `${eq0.code}-01`,
        },
        {
          id: 'bi-2',
          itemId: eq1.id,
          quantity: 1,
          returnedQty: 0,
          item: eq1,
          asset: eq1.assets?.[0] || { id: 'a2', assetCode: `${eq1.code}-01`, condition: 'GOOD' },
          assetCode: eq1.assets?.[0]?.assetCode || `${eq1.code}-01`,
        },
      ],
    },
    {
      id: 'demo-brw-002',
      requestNumber: 'BRW-2569-0225',
      status: 'PENDING',
      useTarget: 'SIMULATION',
      purpose: 'ฝึกหัตถการการทำแผลปลอดเชื้อกลุ่มย่อยที่ 1 (One-Stop พร้อมเบิกชุดทำแผล)',
      borrowDate: isoDayOffset(1, 13, 0),
      expectedReturnDate: isoDayOffset(3, 16, 30),
      createdAt: isoDayOffset(0, 8, 45),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      courseSubGroupId: 'sg-101',
      courseSubGroup: DEMO_COURSES[0].subGroups[0],
      sectionLabel: 'Sec 1',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      requisitionRequestId: 'demo-req-001',
      requisitionRequest: {
        id: 'demo-req-001',
        requestNumber: 'REQ-2569-0142',
        status: 'PENDING',
        useTarget: 'SIMULATION',
        items: [
          { id: 'ri-1', itemId: con0.id, quantity: 2, requestedUnit: con0.unit, item: con0 },
          { id: 'ri-2', itemId: con1.id, quantity: 3, requestedUnit: con1.unit, item: con1 },
        ],
      },
      items: [
        {
          id: 'bi-3',
          itemId: eq2.id,
          quantity: 2,
          returnedQty: 0,
          item: eq2,
        },
      ],
    },
    {
      id: 'demo-brw-003',
      requestNumber: 'BRW-2569-0220',
      status: 'APPROVED',
      useTarget: 'SIMULATION',
      purpose: 'เตรียมอุปกรณ์ฝึกตรวจร่างกายระบบหัวใจและปอด',
      borrowDate: isoDayOffset(0, 13, 0),
      expectedReturnDate: isoDayOffset(1, 16, 30),
      createdAt: isoDayOffset(-1, 14, 20),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[1].id,
      course: DEMO_COURSES[1],
      courseSubGroupId: 'sg-201',
      courseSubGroup: DEMO_COURSES[1].subGroups[0],
      sectionLabel: 'Sec 2',
      advisorName: 'ผศ.ดร.กมลชนก ใจมั่น',
      teacherAcknowledged: true,
      approvedBy: 'เจ้าหน้าที่ห้องปฏิบัติการ',
      items: [
        {
          id: 'bi-4',
          itemId: eq1.id,
          quantity: 1,
          returnedQty: 0,
          item: eq1,
        },
      ],
    },
    {
      id: 'demo-brw-004',
      requestNumber: 'BRW-2569-0195',
      status: 'RETURNED',
      useTarget: 'SIMULATION',
      purpose: 'ฝึกปฏิบัติการวัดสัญญาณชีพและประเมินภาวะสุขภาพเบื้องต้น',
      borrowDate: isoDayOffset(-7, 9, 0),
      expectedReturnDate: isoDayOffset(-5, 16, 30),
      returnedAt: isoDayOffset(-5, 15, 20),
      createdAt: isoDayOffset(-8, 11, 0),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[1].id,
      course: DEMO_COURSES[1],
      sectionLabel: 'Sec 1',
      advisorName: 'ผศ.ดร.กมลชนก ใจมั่น',
      teacherAcknowledged: true,
      approvedBy: 'เจ้าหน้าที่ห้องปฏิบัติการ',
      items: [
        {
          id: 'bi-5',
          itemId: eq2.id,
          quantity: 1,
          returnedQty: 1,
          item: eq2,
        },
      ],
    },
  ];

  const DEMO_REQS = [
    {
      id: 'demo-req-001',
      requestNumber: 'REQ-2569-0142',
      status: 'PENDING',
      useTarget: 'SIMULATION',
      purpose: 'ฝึกหัตถการการทำแผลปลอดเชื้อกลุ่มย่อยที่ 1 (One-Stop พ่วงกับ BRW-2569-0225)',
      dateNeeded: isoDayOffset(1, 13, 0),
      createdAt: isoDayOffset(0, 8, 45),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      courseSubGroupId: 'sg-101',
      courseSubGroup: DEMO_COURSES[0].subGroups[0],
      sectionLabel: 'Sec 1',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      borrowRequest: { id: 'demo-brw-002', requestNumber: 'BRW-2569-0225', status: 'PENDING' },
      items: [
        { id: 'ri-1', itemId: con0.id, quantity: 2, requestedUnit: con0.unit, item: con0 },
        { id: 'ri-2', itemId: con1.id, quantity: 3, requestedUnit: con1.unit, item: con1 },
      ],
    },
    {
      id: 'demo-req-002',
      requestNumber: 'REQ-2569-0136',
      status: 'APPROVED',
      useTarget: 'HUMAN',
      purpose: 'ฝึกปฏิบัติการบนหอผู้ป่วย (ใช้งานกับคนจริง — ล็อกเฉพาะล็อตยังไม่หมดอายุ)',
      dateNeeded: isoDayOffset(0, 14, 0),
      createdAt: isoDayOffset(-1, 15, 30),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      sectionLabel: 'Sec 1',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      items: [
        { id: 'ri-3', itemId: con0.id, quantity: 1, requestedUnit: con0.unit, item: con0 },
      ],
    },
    {
      id: 'demo-req-003',
      requestNumber: 'REQ-2569-0118',
      status: 'DISPENSED',
      useTarget: 'SIMULATION',
      purpose: 'วัสดุสิ้นเปลืองประกอบการฝึกทักษะฉีดยาและทำแผล',
      dateNeeded: isoDayOffset(-3, 9, 0),
      createdAt: isoDayOffset(-4, 11, 0),
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      sectionLabel: 'Sec 1',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      items: [
        { id: 'ri-4', itemId: con1.id, quantity: 2, requestedUnit: con1.unit, item: con1 },
      ],
    },
  ];

  const demoRooms = roomsRaw.length
    ? roomsRaw
    : [
        { id: 'rm-1', code: 'LAB-SIM-01', name: 'ห้องฝึกปฏิบัติการพยาบาลพื้นฐาน 1 (Skill Lab 1)', location: 'ชั้น 3 อาคารคณะพยาบาลศาสตร์', capacity: 12 },
        { id: 'rm-2', code: 'LAB-SIM-02', name: 'ห้องฝึกปฏิบัติการผู้ใหญ่และผู้สูงอายุ (Skill Lab 2)', location: 'ชั้น 3 อาคารคณะพยาบาลศาสตร์', capacity: 10 },
      ];

  const DEMO_SLOTS = [
    {
      id: 'demo-slot-001',
      roomId: demoRooms[0].id,
      room: demoRooms[0],
      date: ymdOffset(0),
      startTime: '13:00',
      endTime: '16:00',
      maxCapacity: 8,
      bookedCount: 3,
      availableCapacity: 5,
      isOpen: true,
      availableSkills: 'การทำแผลปลอดเชื้อ (Sterile Dressing), การสวนปัสสาวะ, การตรวจสัญญาณชีพ, การฉีดยาเข้ากล้ามเนื้อ',
      bookings: [],
    },
    {
      id: 'demo-slot-002',
      roomId: (demoRooms[1] || demoRooms[0]).id,
      room: demoRooms[1] || demoRooms[0],
      date: ymdOffset(1),
      startTime: '09:00',
      endTime: '12:00',
      maxCapacity: 6,
      bookedCount: 2,
      availableCapacity: 4,
      isOpen: true,
      availableSkills: 'การตรวจร่างกายระบบหัวใจและปอด, การให้ออกซิเจน, การดูดเสมหะ (Suction)',
      bookings: [],
    },
    {
      id: 'demo-slot-003',
      roomId: demoRooms[0].id,
      room: demoRooms[0],
      date: ymdOffset(1),
      startTime: '13:00',
      endTime: '16:00',
      maxCapacity: 8,
      bookedCount: 1,
      availableCapacity: 7,
      isOpen: true,
      availableSkills: 'เตรียมสอบ OSCE การพยาบาลพื้นฐานครบทุกฐาน',
      bookings: [],
    },
  ];

  const DEMO_BOOKINGS = [
    {
      id: 'demo-pbk-001',
      bookingNumber: 'PRAC-2569-0088',
      qrCodeToken: 'PRAC-QR-DEMO-2569-0088',
      status: 'APPROVED',
      skillTopic: 'การทำแผลปลอดเชื้อ (Sterile Dressing) เตรียมสอบ OSCE',
      objectives: 'ฝึกซ้อมขั้นตอนปลอดเชื้อและจัดเตรียมเครื่องมือให้คล่องแคล่วก่อนสอบ',
      advisorName: 'อ.ดร.สุภาวดี พยาบาลศาสตร์',
      courseId: DEMO_COURSES[0].id,
      course: DEMO_COURSES[0],
      courseSubGroupId: 'sg-101',
      courseSubGroup: DEMO_COURSES[0].subGroups[0],
      sectionLabel: 'Sec 1',
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      slotId: DEMO_SLOTS[0].id,
      slot: DEMO_SLOTS[0],
      companions: [DEMO_COMPANIONS[1]],
      createdAt: isoDayOffset(-1, 16, 0),
    },
    {
      id: 'demo-pbk-002',
      bookingNumber: 'PRAC-2569-0071',
      qrCodeToken: 'PRAC-QR-DEMO-2569-0071',
      status: 'COMPLETED',
      skillTopic: 'การตรวจวัดสัญญาณชีพและประเมินภาวะสุขภาพ',
      advisorName: 'ผศ.ดร.กมลชนก ใจมั่น',
      courseId: DEMO_COURSES[1].id,
      course: DEMO_COURSES[1],
      sectionLabel: 'Sec 1',
      userId: DEMO_STUDENT.id,
      user: DEMO_STUDENT,
      slotId: DEMO_SLOTS[1].id,
      slot: { ...DEMO_SLOTS[1], date: ymdOffset(-4) },
      checkInTime: isoDayOffset(-4, 9, 5),
      checkOutTime: isoDayOffset(-4, 12, 0),
      actualMinutes: 175,
      createdAt: isoDayOffset(-5, 10, 0),
    },
  ];

  const mkKitComp = (item, qty) => ({
    id: `kc-${item.id}-${qty}`,
    itemId: item.id,
    code: item.code,
    name: item.name,
    type: item.type,
    unit: item.unit,
    quantity: qty,
    requiredPerSet: qty,
    availableStock: 25,
    currentStock: 25,
    imageUrl: item.imageUrl,
  });

  const DEMO_KITS = [
    {
      id: 'demo-kit-001',
      code: 'KIT-NS-001',
      name: 'ชุดฝึกทำแผลปลอดเชื้อ (Sterile Dressing Set)',
      category: 'หัตถการพื้นฐาน',
      description: 'ชุดฝึกหัตถการทำแผลแบบปลอดเชื้อมาตรฐาน ครบทั้งอุปกรณ์และเวชภัณฑ์สำหรับเตรียมสอบ OSCE',
      targetCourse: '01901211 ปฏิบัติการพยาบาลพื้นฐาน',
      isActive: true,
      maxAvailableSets: 6,
      maxAvailableKits: 6,
      components: [mkKitComp(eq0, 1), mkKitComp(con0, 2), mkKitComp(con1, 2)],
      items: [
        { id: 'ki-1', quantity: 1, itemId: eq0.id, item: { ...eq0, currentStock: 6, availableStock: 5 } },
        { id: 'ki-2', quantity: 2, itemId: con0.id, item: { ...con0, currentStock: 40, availableStock: 38 } },
        { id: 'ki-3', quantity: 2, itemId: con1.id, item: { ...con1, currentStock: 50, availableStock: 48 } },
      ],
    },
    {
      id: 'demo-kit-002',
      code: 'KIT-NS-002',
      name: 'ชุดฝึกสวนปัสสาวะ (Foley Catheterization Kit)',
      category: 'หัตถการพื้นฐาน',
      description: 'ชุดอุปกรณ์ฝึกทักษะการสวนปัสสาวะคงคาแบบปลอดเชื้อ พร้อมหุ่นจำลองและถุงมือปราศจากเชื้อ',
      targetCourse: '01901211 ปฏิบัติการพยาบาลพื้นฐาน',
      isActive: true,
      maxAvailableSets: 5,
      maxAvailableKits: 5,
      components: [mkKitComp(eq0, 1), mkKitComp(con0, 2)],
      items: [
        { id: 'ki-4', quantity: 1, itemId: eq0.id, item: { ...eq0, currentStock: 6, availableStock: 5 } },
        { id: 'ki-5', quantity: 2, itemId: con0.id, item: { ...con0, currentStock: 40, availableStock: 38 } },
      ],
    },
    {
      id: 'demo-kit-003',
      code: 'KIT-HA-001',
      name: 'ชุดตรวจประเมินสัญญาณชีพและร่างกาย (Vital Signs & Assessment)',
      category: 'ประเมินภาวะสุขภาพ',
      description: 'ชุดอุปกรณ์ตรวจวัดสัญญาณชีพและตรวจร่างกายระบบหัวใจ-ปอดสำหรับนิสิตพยาบาล',
      targetCourse: '01901222 ปฏิบัติการประเมินภาวะสุขภาพ',
      isActive: true,
      maxAvailableSets: 6,
      maxAvailableKits: 6,
      components: [mkKitComp(eq1, 1), mkKitComp(eq2, 1)],
      items: [
        { id: 'ki-6', quantity: 1, itemId: eq1.id, item: { ...eq1, currentStock: 6, availableStock: 5 } },
        { id: 'ki-7', quantity: 1, itemId: eq2.id, item: { ...eq2, currentStock: 6, availableStock: 5 } },
      ],
    },
  ];

  const DEMO_ASSETS = equipmentList.flatMap((eq) =>
    (eq.assets || []).map((a) => ({
      ...a,
      item: {
        id: eq.id,
        code: eq.code,
        name: eq.name,
        imageUrl: eq.imageUrl,
        category: eq.category,
        brand: eq.brand,
        model: eq.model,
      },
    }))
  );

  return {
    DEMO_STUDENT,
    DEMO_COMPANIONS,
    DEMO_INSTRUCTORS,
    DEMO_COURSES,
    equipmentList,
    consumablesList,
    allItems: [...equipmentList, ...consumablesList],
    categories: categoriesRaw,
    DEMO_BORROWS,
    DEMO_REQS,
    demoRooms,
    DEMO_SLOTS,
    DEMO_BOOKINGS,
    DEMO_KITS,
    DEMO_ASSETS,
  };
}

// ============================================================================
// 3. MINIMAL NATIVE CDP CLIENT (Zero external dependencies on Node 25!)
// ============================================================================
class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`${msg.error.code}: ${msg.error.message}`));
          else res(msg.result);
        } else if (msg.method) {
          const handlers = this.listeners.get(msg.method) || [];
          for (const fn of handlers) {
            Promise.resolve(fn(msg.params)).catch((e) => console.error('[CDP event err]', msg.method, e.message));
          }
        }
      });
    });
  }

  send(method, params = {}, timeoutMs = 25000) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout (${timeoutMs}ms) for ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

async function launchChromeCdp(port = 9400 + Math.floor(Math.random() * 400)) {
  const userDataDir = path.join(ROOT_DIR, `.tmp-chrome-manual-${Date.now()}`);
  fs.mkdirSync(userDataDir, { recursive: true });
  const proc = spawn(
    BROWSER_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      '--lang=th-TH',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let target = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        target = list.find((t) => t.type === 'page');
        if (target?.webSocketDebuggerUrl) break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!target?.webSocketDebuggerUrl) {
    proc.kill();
    throw new Error('Failed to connect to Chrome CDP endpoint.');
  }

  const cdp = new CdpClient(target.webSocketDebuggerUrl);
  await cdp.connect();
  return { proc, cdp, userDataDir };
}

function fulfillJson(cdp, requestId, data, status = 200) {
  const body = Buffer.from(JSON.stringify(data), 'utf8').toString('base64');
  return cdp.send('Fetch.fulfillRequest', {
    requestId,
    responseCode: status,
    responseHeaders: [
      { name: 'Content-Type', value: 'application/json; charset=utf-8' },
      { name: 'Cache-Control', value: 'no-store' },
    ],
    body,
  });
}

async function evalJs(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    const desc =
      res.exceptionDetails.exception?.description ||
      res.exceptionDetails.text ||
      JSON.stringify(res.exceptionDetails);
    throw new Error(`JS Eval error: ${desc}`);
  }
  return res.result?.value;
}

async function waitForPageReady(cdp, waitFnExpr, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ready = await evalJs(cdp, `Boolean(${waitFnExpr})`).catch(() => false);
    if (ready) {
      await new Promise((r) => setTimeout(r, 900));
      return true;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  const href = await evalJs(cdp, 'window.location.href').catch(() => 'unknown');
  console.warn(`⚠️ waitForPageReady timed out on ${href}`);
  await new Promise((r) => setTimeout(r, 800));
  return false;
}

async function injectAnnotations(cdp, callouts) {
  await evalJs(
    cdp,
    `(() => {
      document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());
      const layer = document.createElement('div');
      layer.className = 'manual-callout-layer';
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;font-family:"TH Sarabun New","Sarabun","Prompt",sans-serif;';
      const callouts = ${JSON.stringify(callouts)};
      for (const c of callouts) {
        let rect = null;
        const rootEl = c.scope === 'all' ? document : (document.querySelector(c.scope || 'main') || document);
        if (c.rect) {
          rect = c.rect;
        } else if (c.selector) {
          const el = rootEl.querySelector(c.selector) || document.querySelector(c.selector);
          if (el) {
            const r = el.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) rect = { left: r.left, top: r.top, width: r.width, height: r.height };
          }
        } else if (c.textMatch) {
          const nodes = Array.from(rootEl.querySelectorAll(c.tag || 'button, a, h1, h2, h3, h4, label, span, div'));
          const found = nodes.find(el => {
            const t = (el.textContent || '').trim();
            if (!t.includes(c.textMatch)) return false;
            if (c.excludeText && t.includes(c.excludeText)) return false;
            const r = el.getBoundingClientRect();
            return r.width > 12 && r.height > 12 && r.top >= 0 && r.top < window.innerHeight - 10;
          });
          if (found) {
            const target = c.closest ? (found.closest(c.closest) || found) : found;
            const r = target.getBoundingClientRect();
            rect = { left: r.left, top: r.top, width: r.width, height: r.height };
          }
        }
        if (!rect) continue;

        const color = c.color || '#0f766e';
        const pad = c.pad ?? 4;

        // Highlight box
        if (c.box !== false) {
          const box = document.createElement('div');
          box.style.cssText = [
            'position:fixed',
            'left:' + Math.max(2, rect.left - pad) + 'px',
            'top:' + Math.max(2, rect.top - pad) + 'px',
            'width:' + (rect.width + pad * 2) + 'px',
            'height:' + (rect.height + pad * 2) + 'px',
            'border:2.5px dashed ' + color,
            'border-radius:12px',
            'background:' + (c.tint || 'rgba(15, 118, 110, 0.06)'),
            'box-shadow:0 0 0 3px rgba(255,255,255,0.85)',
          ].join(';');
          layer.appendChild(box);
        }

        // Pill badge with number & concise label
        const badge = document.createElement('div');
        const place = c.place || 'top-left';
        let bx = rect.left;
        let by = rect.top - 36;
        if (place === 'top-right') {
          bx = rect.left + rect.width - 210;
          by = rect.top - 36;
        } else if (place === 'bottom-left') {
          bx = rect.left;
          by = rect.top + rect.height + 8;
        } else if (place === 'bottom-right') {
          bx = rect.left + rect.width - 210;
          by = rect.top + rect.height + 8;
        } else if (place === 'left') {
          bx = Math.max(8, rect.left - 220);
          by = rect.top + 2;
        } else if (place === 'right') {
          bx = rect.left + rect.width + 10;
          by = rect.top + 2;
        } else if (place === 'inside-top-right') {
          bx = rect.left + rect.width - 230;
          by = rect.top + 8;
        }
        if (typeof c.dx === 'number') bx += c.dx;
        if (typeof c.dy === 'number') by += c.dy;
        bx = Math.max(8, Math.min(window.innerWidth - 260, bx));
        by = Math.max(8, Math.min(window.innerHeight - 38, by));

        badge.style.cssText = [
          'position:fixed',
          'left:' + bx + 'px',
          'top:' + by + 'px',
          'display:inline-flex',
          'align-items:center',
          'gap:7px',
          'background:' + color,
          'color:#ffffff',
          'padding:4px 12px 4px 5px',
          'border-radius:999px',
          'border:2px solid #ffffff',
          'box-shadow:0 6px 18px rgba(15,23,42,0.28)',
          'font-size:15px',
          'font-weight:700',
          'line-height:1.15',
          'white-space:nowrap',
        ].join(';');

        const numSpan = document.createElement('span');
        numSpan.textContent = String(c.num);
        numSpan.style.cssText = [
          'display:inline-flex',
          'align-items:center',
          'justify-content:center',
          'width:22px',
          'height:22px',
          'border-radius:999px',
          'background:#ffffff',
          'color:' + color,
          'font-size:13px',
          'font-weight:900',
          'font-family:system-ui,sans-serif',
        ].join(';');

        const textSpan = document.createElement('span');
        textSpan.textContent = c.label;
        badge.appendChild(numSpan);
        badge.appendChild(textSpan);
        layer.appendChild(badge);
      }
      document.body.appendChild(layer);
    })()`
  );
  await new Promise((r) => setTimeout(r, 200));
}

async function dismissPushBanner(cdp) {
  await evalJs(
    cdp,
    `(() => {
      // Dismiss web push & PWA install floating banners cleanly
      const fixedEls = Array.from(document.querySelectorAll('.fixed'));
      for (const el of fixedEls) {
        const txt = (el.textContent || '');
        if (
          txt.includes('ติดตั้งแอป KUNurse+Lab') ||
          txt.includes('เปิดแจ้งเตือนผลการอนุมัติ') ||
          txt.includes('ไว้คราวหลัง')
        ) {
          el.style.display = 'none';
        }
      }
    })()`
  ).catch(() => {});
  await new Promise((r) => setTimeout(r, 200));
}

async function saveShot(cdp, filename) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const buf = Buffer.from(data, 'base64');
  const outPath = path.join(OUT_DIR, filename);
  const pubPath = path.join(PUBLIC_IMG_DIR, filename);
  fs.writeFileSync(outPath, buf);
  fs.writeFileSync(pubPath, buf);
  console.log(`📸 Captured ${filename} (${(buf.length / 1024).toFixed(0)} KB)`);
}

async function setViewport(cdp, width, height, isMobile = false) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: isMobile,
  });
}

async function setAuthMode(cdp, loggedIn, student) {
  await evalJs(
    cdp,
    `(() => {
      try {
        localStorage.setItem('push_banner_dismissed', '1');
        localStorage.setItem('theme', 'light');
        document.documentElement.classList.remove('dark');
        if (${loggedIn ? 'true' : 'false'}) {
          const u = ${JSON.stringify(student)};
          localStorage.setItem('active_user_id', u.id);
          localStorage.setItem('cached_current_user', JSON.stringify(u));
          localStorage.setItem('session_last_active', String(Date.now()));
          localStorage.setItem('session_expires_at', String(Date.now() + 86400000));
        } else {
          localStorage.removeItem('active_user_id');
          localStorage.removeItem('cached_current_user');
          localStorage.removeItem('session_last_active');
          localStorage.removeItem('session_expires_at');
        }
      } catch (e) {
        return String(e);
      }
      return 'ok';
    })()`
  );
}

async function warmUpRoutes() {
  const routes = ['/login', '/', '/borrow/request', '/borrow', '/kits', '/practice', '/practice/book', '/inventory', '/maintenance/report', '/help'];
  console.log(`🔥 Warming up ${routes.length} Next.js routes on ${BASE_URL}...`);
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const r = await fetch(`${BASE_URL}/login`);
      if (r.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  for (const rt of routes) {
    try {
      const t0 = Date.now();
      const r = await fetch(`${BASE_URL}${rt}`);
      console.log(`   • ${rt} -> ${r.status} (${Date.now() - t0}ms)`);
    } catch (e) {
      console.log(`   • ${rt} -> warn: ${e.message}`);
    }
  }
}

// ============================================================================
// 4. MAIN CAPTURE ORCHESTRATION
// ============================================================================
async function main() {
  await warmUpRoutes();
  console.log('🔎 Loading real non-PII KU Nursing Lab catalog items from database...');
  const raw = await loadNonPiiCatalog();
  const demo = buildDemoData(raw);
  console.log(
    `✅ Loaded ${demo.equipmentList.length} equipment, ${demo.consumablesList.length} consumables, ${demo.demoRooms.length} rooms, ${demo.DEMO_KITS.length} kits.`
  );

  let authState = { loggedIn: false };

  console.log('🚀 Launching headless Chrome via native CDP...');
  const { proc, cdp, userDataDir } = await launchChromeCdp();

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Fetch.enable', {
      patterns: [{ urlPattern: `${BASE_URL}/api/*` }],
    });

    cdp.on('Fetch.requestPaused', async (params) => {
      const { requestId, request } = params;
      const urlObj = new URL(request.url);
      const p = urlObj.pathname;
      const sp = urlObj.searchParams;

      try {
        if (p === '/api/auth/me') {
          if (authState.loggedIn) {
            return await fulfillJson(cdp, requestId, { authenticated: true, user: demo.DEMO_STUDENT });
          }
          return await fulfillJson(cdp, requestId, { authenticated: false, user: null }, 401);
        }
        if (p === '/api/auth/heartbeat' || p === '/api/auth/logout') {
          return await fulfillJson(cdp, requestId, { ok: true });
        }
        if (p === '/api/feedback/config') {
          return await fulfillJson(cdp, requestId, { enabled: false, triggerProbability: 0 });
        }
        if (p === '/api/notifications') {
          return await fulfillJson(cdp, requestId, {
            unreadCount: 2,
            notifications: [
              {
                id: 'n1',
                title: 'อนุมัติคำขอยืม-เบิกแล้ว',
                message: 'คำขอ BRW-2569-0220 ได้รับการอนุมัติแล้ว สามารถติดต่อรับอุปกรณ์ได้ที่ห้อง Prep Room',
                isRead: false,
                createdAt: new Date().toISOString(),
              },
              {
                id: 'n2',
                title: 'แจ้งเตือนกำหนดส่งคืนอุปกรณ์',
                message: 'BRW-2569-0218 เหลือเวลาอีก 2 วันก่อนครบกำหนดส่งคืน',
                isRead: false,
                createdAt: new Date().toISOString(),
              },
            ],
          });
        }
        if (p === '/api/academic-terms') {
          return await fulfillJson(cdp, requestId, [
            { id: 't1', name: 'ภาคต้น 2569', academicYear: 2569, semester: 1, isActive: true },
          ]);
        }
        if (p === '/api/courses') {
          return await fulfillJson(cdp, requestId, demo.DEMO_COURSES);
        }
        if (p === '/api/users') {
          const role = sp.get('role');
          if (role === 'USER') return await fulfillJson(cdp, requestId, demo.DEMO_COMPANIONS);
          return await fulfillJson(cdp, requestId, demo.DEMO_INSTRUCTORS);
        }
        if (p === '/api/items') {
          const type = sp.get('type');
          if (type === 'EQUIPMENT') return await fulfillJson(cdp, requestId, demo.equipmentList);
          if (type === 'CONSUMABLE') return await fulfillJson(cdp, requestId, demo.consumablesList);
          return await fulfillJson(cdp, requestId, demo.allItems);
        }
        if (p === '/api/categories') {
          return await fulfillJson(cdp, requestId, demo.categories);
        }
        if (p === '/api/storage/locations') {
          return await fulfillJson(cdp, requestId, [
            { id: 'st-1', code: 'CAB-A1', name: 'ตู้เก็บอุปกรณ์ A1', roomName: 'ห้อง Prep Room ชั้น 3' },
            { id: 'st-2', code: 'CAB-B2', name: 'ตู้เวชภัณฑ์ปลอดเชื้อ B2', roomName: 'ห้อง Prep Room ชั้น 3' },
          ]);
        }
        if (p === '/api/borrow/availability') {
          return await fulfillJson(cdp, requestId, {
            availableCount: 5,
            availableAssets: demo.equipmentList[0]?.assets || [],
          });
        }
        if (p === '/api/borrow') {
          return await fulfillJson(cdp, requestId, demo.DEMO_BORROWS);
        }
        if (p === '/api/requisitions') {
          return await fulfillJson(cdp, requestId, demo.DEMO_REQS);
        }
        if (p === '/api/kits') {
          return await fulfillJson(cdp, requestId, demo.DEMO_KITS);
        }
        if (p === '/api/practice/rooms') {
          return await fulfillJson(cdp, requestId, demo.demoRooms);
        }
        if (p === '/api/practice/config') {
          return await fulfillJson(cdp, requestId, {
            maxAdvanceDays: 7,
            minAdvanceHours: 12,
            checkInEarlyMinutes: 30,
            checkOutEarlyMinutes: 15,
            rulesNotice:
              'กรุณามาถึงหน้าห้องปฏิบัติการก่อนเวลานัดหมาย 5–10 นาที เพื่อสแกน QR Code Check-in และจัดเก็บอุปกรณ์ให้เรียบร้อยหลังฝึกซ้อม',
          });
        }
        if (p === '/api/practice/slots') {
          return await fulfillJson(cdp, requestId, demo.DEMO_SLOTS);
        }
        if (p === '/api/practice/bookings') {
          return await fulfillJson(cdp, requestId, demo.DEMO_BOOKINGS);
        }
        if (p === '/api/practice/stats') {
          return await fulfillJson(cdp, requestId, {
            activeNowCount: 2,
            activeNowList: [],
            pendingCount: 1,
            totalMinutes: 270,
            popularSkills: [{ name: 'การทำแผลปลอดเชื้อ', count: 14 }],
            recentBookings: demo.DEMO_BOOKINGS,
            userStats: {
              totalSessions: 2,
              totalMinutes: 270,
              totalHours: '4.5',
              upcomingCount: 1,
              upcomingBookings: [demo.DEMO_BOOKINGS[0]],
            },
          });
        }
        if (p === '/api/assets') {
          return await fulfillJson(cdp, requestId, demo.DEMO_ASSETS);
        }
        if (p === '/api/maintenance/attachments') {
          return await fulfillJson(cdp, requestId, { enabled: true, configured: true, provider: 'KU_DRIVE' });
        }
        if (p === '/api/rooms' || p === '/api/room-bookings') {
          return await fulfillJson(cdp, requestId, []);
        }
        if (p === '/api/holidays') {
          return await fulfillJson(cdp, requestId, []);
        }

        return await fulfillJson(cdp, requestId, {});
      } catch (err) {
        try {
          await cdp.send('Fetch.continueRequest', { requestId });
        } catch {}
      }
    });

    const ONLY_SHOT = process.env.ONLY_SHOT || '';
    if (ONLY_SHOT === '23') {
      console.log('⚡ ONLY_SHOT=23 mode: Capturing Desktop Dashboard (with Sidebar Manual Link) & Mobile Dashboard...');
      authState.loggedIn = true;
      await setViewport(cdp, 1440, 920, false);
      await cdp.send('Page.navigate', { url: `${BASE_URL}/` });
      await setAuthMode(cdp, true, demo.DEMO_STUDENT);
      await cdp.send('Page.reload', { ignoreCache: true });
      await waitForPageReady(
        cdp,
        `document.body.innerText.includes('ณัฐธิดา') && document.body.innerText.includes('ครุภัณฑ์และอุปกรณ์ที่ท่านต้องนำส่งคืน')`
      );
      await dismissPushBanner(cdp);
      await new Promise((r) => setTimeout(r, 600));

      await injectAnnotations(cdp, [
        { num: 1, textMatch: 'ขอยืมครุภัณฑ์', tag: 'a', label: 'ปุ่มทางลัด ยืมครุภัณฑ์ / เบิกวัสดุ / ฝึกปฏิบัติ', place: 'top-left', dy: -4, color: '#0f766e' },
        { num: 2, textMatch: 'ครุภัณฑ์และอุปกรณ์ที่ท่านต้องนำส่งคืน', tag: 'h3', closest: 'div.rounded-2xl', label: 'แถบเตือนครุภัณฑ์ที่ถือครอง & นับถอยหลังวันคืน', place: 'inside-top-right', dx: -40, dy: 12, color: '#d97706' },
        { num: 3, scope: 'all', textMatch: 'คู่มือการใช้งานสำหรับนิสิต', tag: 'a', label: 'เมนูคู่มือการใช้งานสำหรับนิสิต (เปิดได้จากทุกหน้า)', place: 'right', dx: 12, dy: 0, color: '#0284c7' },
      ]);
      await saveShot(cdp, '02_student_dashboard_desktop.png');

      console.log('→ Shot 3: Mobile Dashboard & Bottom Nav');
      await evalJs(cdp, `document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());`);
      await setViewport(cdp, 390, 844, true);
      await new Promise((r) => setTimeout(r, 700));
      await dismissPushBanner(cdp);
      await injectAnnotations(cdp, [
        { num: 1, textMatch: 'ขอยืมครุภัณฑ์', tag: 'a', label: 'ทางลัดยืม-เบิก & จองห้องฝึก', place: 'top-left', dy: -2, color: '#0f766e' },
        { num: 2, scope: 'all', selector: 'nav.fixed.bottom-0', label: 'แถบเมนูมือถือ 4 ปุ่มหลัก', place: 'top-left', dy: -20, color: '#4f46e5' },
        { num: 3, scope: 'all', selector: 'nav.fixed.bottom-0 button[title="สแกน QR Code"]', label: 'ปุ่มกล้องสแกน QR กลางจอ', place: 'top-left', dx: -15, dy: -56, color: '#0284c7' },
      ]);
      await saveShot(cdp, '03_mobile_dashboard_nav.png');
      return;
    }

    if (ONLY_SHOT === '5') {
      console.log('⚡ ONLY_SHOT=5 mode: Capturing Right-Side Cart Checkout Drawer...');
      authState.loggedIn = true;
      await setViewport(cdp, 1440, 920, false);
      await cdp.send('Page.navigate', { url: `${BASE_URL}/borrow/request` });
      await setAuthMode(cdp, true, demo.DEMO_STUDENT);
      await cdp.send('Page.reload', { ignoreCache: true });
      await waitForPageReady(
        cdp,
        `document.body.innerText.includes('เลือกจากแคตตาล็อกภาพ') || document.body.innerText.includes('เบิกวัสดุ')`
      );
      await dismissPushBanner(cdp);
      await new Promise((r) => setTimeout(r, 900));

      // Add an item to cart so Cart Drawer button appears, then open Right-Side Cart Drawer -> Stage 2 Checkout Form!
      await evalJs(
        cdp,
        `(() => {
          const addBtns = Array.from(document.querySelectorAll('main button')).filter(b => {
            const t = (b.textContent || '').trim();
            return t.includes('เบิกวัสดุ') || t.includes('ยืมครุภัณฑ์') || t.includes('เพิ่มลงตะกร้า');
          });
          if (addBtns[0]) addBtns[0].click();
        })()`
      );
      await new Promise((r) => setTimeout(r, 600));
      await evalJs(
        cdp,
        `(() => {
          const openCartBtn = Array.from(document.querySelectorAll('button')).find(b => {
            const t = (b.textContent || '').trim();
            return t.includes('ดูตะกร้าที่เลือก') || t.includes('ตะกร้าพัสดุที่เลือกไว้');
          });
          if (openCartBtn) openCartBtn.click();
        })()`
      );
      await new Promise((r) => setTimeout(r, 600));
      await evalJs(
        cdp,
        `(() => {
          const proceedBtn = Array.from(document.querySelectorAll('button')).find(b =>
            (b.textContent || '').includes('ระบุข้อมูลเพื่อขอยืม-เบิกพัสดุ')
          );
          if (proceedBtn) proceedBtn.click();
        })()`
      );
      await new Promise((r) => setTimeout(r, 600));

      // Select Course 01901211 -> auto-fills advisor & reveals CourseSubGroupSelector inside right drawer!
      await evalJs(
        cdp,
        `(() => {
          const selects = Array.from(document.querySelectorAll('select'));
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          for (const s of selects) {
            const opt = Array.from(s.options).find(o => (o.textContent || '').includes('01901211'));
            if (opt) {
              setter.call(s, opt.value);
              s.dispatchEvent(new Event('change', { bubbles: true }));
              break;
            }
          }
        })()`
      );
      await new Promise((r) => setTimeout(r, 500));

      // Also pick Subgroup 1 & Sec 1 and demo purpose for super clear realism!
      await evalJs(
        cdp,
        `(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          const selects = Array.from(document.querySelectorAll('select'));
          for (const s of selects) {
            const sgOpt = Array.from(s.options).find(o => (o.textContent || '').includes('กลุ่มย่อย 1'));
            if (sgOpt) {
              setter.call(s, sgOpt.value);
              s.dispatchEvent(new Event('change', { bubbles: true }));
            }
            const secOpt = Array.from(s.options).find(o => (o.textContent || '').trim() === 'Sec 1');
            if (secOpt) {
              setter.call(s, secOpt.value);
              s.dispatchEvent(new Event('change', { bubbles: true }));
            }
          }
          const ta = document.querySelector('textarea');
          if (ta) {
            const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
            taSetter.call(ta, 'ฝึกหัตถการทำแผลปลอดเชื้อเตรียมสอบ OSCE ห้อง Skill Lab 1');
            ta.dispatchEvent(new Event('input', { bubbles: true }));
          }
        })()`
      );
      await new Promise((r) => setTimeout(r, 400));
      await dismissPushBanner(cdp);

      await injectAnnotations(cdp, [
        { num: 1, scope: 'all', textMatch: 'รายวิชาที่ใช้ฝึกปฏิบัติการ', tag: 'label', label: 'เลือกรายวิชา → ดึงอาจารย์อัตโนมัติ', place: 'left', dx: -18, color: '#0f766e' },
        { num: 2, scope: 'all', textMatch: 'ระบุหัวข้อแล็บ', tag: 'span', label: 'ใหม่ v2.14: เลือกกลุ่มย่อย & หมู่เรียน (Sec)', place: 'left', dx: -30, color: '#4f46e5' },
        { num: 3, scope: 'all', textMatch: 'ฝึกกับหุ่นจำลอง', tag: 'button', label: 'เลือกเป้าหมายใช้งาน (หุ่นจำลอง vs คนจริง)', place: 'left', dx: -18, color: '#dc2626' },
      ]);
      await saveShot(cdp, '05_borrow_form_safety_subgroup.png');
      return;
    }

    // ------------------------------------------------------------------------
    // SHOT 1: LOGIN PAGE (Desktop 1400x880)
    // ------------------------------------------------------------------------
    authState.loggedIn = false;
    await setViewport(cdp, 1400, 880, false);
    await cdp.send('Page.navigate', { url: `${BASE_URL}/login` });
    await waitForPageReady(cdp, `document.querySelector('form') && document.body.innerText.includes('เข้าสู่ระบบ')`);
    await setAuthMode(cdp, false, demo.DEMO_STUDENT);

    // Fill demo student ID & masked password visually without submitting
    await evalJs(
      cdp,
      `(() => {
        const inputs = document.querySelectorAll('form input');
        const setNativeVal = (el, val) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(el, val);
          el.dispatchEvent(new Event('input', { bubbles: true }));
        };
        if (inputs[0]) setNativeVal(inputs[0], '6711700123');
        if (inputs[1]) setNativeVal(inputs[1], '••••••••••');
      })()`
    );
    await new Promise((r) => setTimeout(r, 300));
    await dismissPushBanner(cdp);
    await injectAnnotations(cdp, [
      { num: 1, scope: 'all', selector: 'form input[type="text"], form input:first-of-type', label: 'กรอกรหัสนิสิต 10 หลัก หรืออีเมล @ku.th', place: 'left', dx: -10, color: '#0f766e' },
      { num: 2, scope: 'all', selector: 'form input[type="password"]', label: 'กรอกรหัสผ่าน (ลืมรหัสผ่านติดต่อผู้ดูแลระบบ)', place: 'left', dx: -10, color: '#0284c7' },
      { num: 3, scope: 'all', textMatch: 'เข้าสู่ระบบ', tag: 'button', label: 'กดเข้าสู่ระบบ หรือใช้บัญชี Google (@ku.th)', place: 'right', dx: -285, dy: 44, color: '#4f46e5' },
    ]);
    await saveShot(cdp, '01_login_desktop.png');

    // ------------------------------------------------------------------------
    // SHOT 2: STUDENT DASHBOARD (Desktop 1440x920)
    // ------------------------------------------------------------------------
    console.log('→ Shot 2: Student Dashboard (Desktop)');
    authState.loggedIn = true;
    await setViewport(cdp, 1440, 920, false);
    await cdp.send('Page.navigate', { url: `${BASE_URL}/` });
    await setAuthMode(cdp, true, demo.DEMO_STUDENT);
    await cdp.send('Page.reload', { ignoreCache: true });
    await waitForPageReady(cdp, `document.body.innerText.includes('ณัฐธิดา') && document.body.innerText.includes('ครุภัณฑ์และอุปกรณ์ที่ท่านต้องนำส่งคืน')`);
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'ขอยืมครุภัณฑ์', tag: 'a', label: 'ปุ่มทางลัด ยืมครุภัณฑ์ / เบิกวัสดุ / ฝึกปฏิบัติ', place: 'top-left', dy: -4, color: '#0f766e' },
      { num: 2, textMatch: 'ครุภัณฑ์และอุปกรณ์ที่ท่านต้องนำส่งคืน', tag: 'h3', closest: 'div.rounded-2xl', label: 'แถบเตือนครุภัณฑ์ที่ถือครอง & นับถอยหลังวันคืน', place: 'inside-top-right', dx: -40, dy: 12, color: '#d97706' },
      { num: 3, scope: 'all', textMatch: 'คู่มือการใช้งานสำหรับนิสิต', tag: 'a', label: 'เปิดคู่มือออนไลน์ได้จากทุกหน้าผ่าน Sidebar', place: 'right', dx: 12, dy: 0, color: '#0284c7' },
      { num: 4, scope: 'all', textMatch: 'สลับระบบ', tag: 'button', closest: 'button', label: 'สลับระบบงาน (จองห้อง / ยืม-คืน / คลังพัสดุ)', place: 'bottom-left', dy: 6, color: '#4f46e5' },
    ]);
    await saveShot(cdp, '02_student_dashboard_desktop.png');

    // ------------------------------------------------------------------------
    // SHOT 3: MOBILE DASHBOARD & BOTTOM NAVIGATION (390x844)
    // ------------------------------------------------------------------------
    console.log('→ Shot 3: Mobile Dashboard & Bottom Nav');
    await evalJs(cdp, `document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());`);
    await setViewport(cdp, 390, 844, true);
    await new Promise((r) => setTimeout(r, 600));
    await dismissPushBanner(cdp);
    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'ขอยืมครุภัณฑ์', tag: 'a', label: 'ทางลัดยืม-เบิก & จองห้องฝึก', place: 'top-left', dy: -2, color: '#0f766e' },
      { num: 2, scope: 'all', selector: 'nav.fixed.bottom-0', label: 'แถบเมนูมือถือ 4 ปุ่มหลัก', place: 'top-left', dy: -20, color: '#4f46e5' },
      { num: 3, scope: 'all', selector: 'nav.fixed.bottom-0 button[title="สแกน QR Code"]', label: 'ปุ่มกล้องสแกน QR กลางจอ', place: 'top-left', dx: -15, dy: -56, color: '#0284c7' },
    ]);
    await saveShot(cdp, '03_mobile_dashboard_nav.png');

    // ------------------------------------------------------------------------
    // SHOT 4: VISUAL CATALOG (/borrow/request) (Desktop 1440x920)
    // ------------------------------------------------------------------------
    console.log('→ Shot 4: Visual Catalog (/borrow/request)');
    await evalJs(cdp, `document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());`);
    await setViewport(cdp, 1440, 920, false);
    await cdp.send('Page.navigate', { url: `${BASE_URL}/borrow/request` });
    await waitForPageReady(
      cdp,
      `document.body.innerText.includes('เลือกจากแคตตาล็อกภาพ') || document.body.innerText.includes('NURSING LAB STOREFRONT')`
    );
    await dismissPushBanner(cdp);
    await new Promise((r) => setTimeout(r, 900));

    // Close the blue storefront intro banner & scroll down cleanly so real item cards with photos fill the frame
    await evalJs(
      cdp,
      `(() => {
        const closeBanner = Array.from(document.querySelectorAll('main button')).find(b => b.closest('.bg-gradient-to-r') && b.querySelector('svg'));
        if (closeBanner && (closeBanner.textContent || '').trim() === '') closeBanner.click();
        const addBtns = Array.from(document.querySelectorAll('main button')).filter(b => {
          const t = (b.textContent || '').trim();
          return t.includes('เพิ่มลงตะกร้า') || t.includes('หยิบใส่ตะกร้า') || t.includes('ใส่ตะกร้า');
        });
        if (addBtns[0]) addBtns[0].click();
        const main = document.querySelector('main');
        if (main) main.scrollTop = 290;
      })()`
    );
    await new Promise((r) => setTimeout(r, 700));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'เลือกจากแคตตาล็อกภาพ', tag: 'button', label: 'สลับโหมด Visual Catalog ↔ ตารางรายการ', place: 'bottom-left', dy: 4, color: '#0f766e' },
      { num: 2, selector: 'input[placeholder*="ค้นหา"]', label: 'ค้นหาชื่อ/รหัส + ตัวกรองหมวดหมู่/OSCE/ห้องจัดเก็บ', place: 'top-left', dy: -2, color: '#0284c7' },
      { num: 3, textMatch: 'ตะกร้า', tag: 'button', label: 'กรอกจำนวนตรง หรือกดหยิบใส่ตะกร้า', place: 'top-left', color: '#4f46e5' },
      { num: 4, textMatch: 'เลือกไว้แล้ว', tag: 'button', label: 'เปิดตะกร้า Slide-Over Cart เพื่อยืนยันคำขอ', place: 'bottom-right', dx: -40, color: '#d97706' },
    ]);
    await saveShot(cdp, '04_borrow_visual_catalog.png');

    // ------------------------------------------------------------------------
    // SHOT 5: RIGHT-SIDE CART CHECKOUT DRAWER (SUBGROUP + SEC + PATIENT SAFETY LOCK)
    // ------------------------------------------------------------------------
    console.log('→ Shot 5: Right-Side Cart Checkout Drawer + SubGroup/Sec + Patient Safety Lock');
    await evalJs(
      cdp,
      `(() => {
        document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());
        const addBtns = Array.from(document.querySelectorAll('main button')).filter(b => {
          const t = (b.textContent || '').trim();
          return t.includes('เบิกวัสดุ') || t.includes('ยืมครุภัณฑ์') || t.includes('เพิ่มลงตะกร้า');
        });
        if (addBtns[0]) addBtns[0].click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 600));
    await evalJs(
      cdp,
      `(() => {
        const openCartBtn = Array.from(document.querySelectorAll('button')).find(b => {
          const t = (b.textContent || '').trim();
          return t.includes('ดูตะกร้าที่เลือก') || t.includes('ตะกร้าพัสดุที่เลือกไว้');
        });
        if (openCartBtn) openCartBtn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 600));
    await evalJs(
      cdp,
      `(() => {
        const proceedBtn = Array.from(document.querySelectorAll('button')).find(b =>
          (b.textContent || '').includes('ระบุข้อมูลเพื่อขอยืม-เบิกพัสดุ')
        );
        if (proceedBtn) proceedBtn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 600));
    await evalJs(
      cdp,
      `(() => {
        const selects = Array.from(document.querySelectorAll('select'));
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        for (const s of selects) {
          const opt = Array.from(s.options).find(o => (o.textContent || '').includes('01901211'));
          if (opt) {
            setter.call(s, opt.value);
            s.dispatchEvent(new Event('change', { bubbles: true }));
            break;
          }
        }
      })()`
    );
    await new Promise((r) => setTimeout(r, 500));
    await evalJs(
      cdp,
      `(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
        const selects = Array.from(document.querySelectorAll('select'));
        for (const s of selects) {
          const sgOpt = Array.from(s.options).find(o => (o.textContent || '').includes('กลุ่มย่อย 1'));
          if (sgOpt) { setter.call(s, sgOpt.value); s.dispatchEvent(new Event('change', { bubbles: true })); }
          const secOpt = Array.from(s.options).find(o => (o.textContent || '').trim() === 'Sec 1');
          if (secOpt) { setter.call(s, secOpt.value); s.dispatchEvent(new Event('change', { bubbles: true })); }
        }
      })()`
    );
    await new Promise((r) => setTimeout(r, 400));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, scope: 'all', textMatch: 'รายวิชาที่ใช้ฝึกปฏิบัติการ', tag: 'label', label: 'เลือกรายวิชา → ดึงอาจารย์อัตโนมัติ', place: 'left', dx: -18, color: '#0f766e' },
      { num: 2, scope: 'all', textMatch: 'ระบุหัวข้อแล็บ', tag: 'span', label: 'ใหม่ v2.14: เลือกกลุ่มย่อย & หมู่เรียน (Sec)', place: 'left', dx: -30, color: '#4f46e5' },
      { num: 3, scope: 'all', textMatch: 'ฝึกกับหุ่นจำลอง', tag: 'button', label: 'เลือกเป้าหมายใช้งาน (หุ่นจำลอง vs คนจริง)', place: 'left', dx: -18, color: '#dc2626' },
    ]);
    await saveShot(cdp, '05_borrow_form_safety_subgroup.png');

    // ------------------------------------------------------------------------
    // SHOT 6: BORROW LIST & 4 STATUSES (/borrow)
    // ------------------------------------------------------------------------
    console.log('→ Shot 6: Borrow List & Statuses (/borrow)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/borrow` });
    await waitForPageReady(cdp, `document.body.innerText.includes('BRW-2569-0225')`);
    await dismissPushBanner(cdp);
    await evalJs(cdp, `const m = document.querySelector('main'); if (m) m.scrollTop = 180;`);
    await new Promise((r) => setTimeout(r, 500));

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'ยื่นคำขอเบิก-ยืมพัสดุ', tag: 'a', label: 'สร้างคำขอ One-Stop ใหม่', place: 'bottom-right', dx: -40, color: '#0f766e' },
      { num: 2, textMatch: 'BRW-2569-0225', tag: 'span', label: 'คำขอสถานะ รออนุมัติ (แก้ไข/เพิ่มพ่วงได้)', place: 'top-left', dy: -2, color: '#d97706' },
      { num: 3, textMatch: 'แก้ไข', excludeText: 'บัญชี', tag: 'button', label: 'กดแก้ไขรายการ หรือเพิ่มพ่วง BRW/REQ', place: 'top-left', dy: -4, color: '#4f46e5' },
      { num: 4, textMatch: 'รออนุมัติ', tag: 'button', label: 'กรองดูคำขอแยกตาม 4 สถานะหลัก', place: 'top-left', dy: -4, color: '#0284c7' },
    ]);
    await saveShot(cdp, '06_borrow_list_status.png');

    // ------------------------------------------------------------------------
    // SHOT 7: EDIT REQUEST MODAL (/borrow -> Click แก้ไข inside MAIN on PENDING request)
    // ------------------------------------------------------------------------
    console.log('→ Shot 7: Edit Request Modal');
    await evalJs(
      cdp,
      `(() => {
        document.querySelectorAll('.manual-callout-layer').forEach(el => el.remove());
        const btn = Array.from(document.querySelectorAll('main button')).find(b => {
          const t = (b.textContent || '').trim();
          return t.includes('แก้ไข') && !t.includes('บัญชี');
        });
        if (btn) btn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 900));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, scope: 'all', textMatch: 'แก้ไขคำขอ', tag: 'h2, h3', label: 'แก้ไขคำขอที่ยังรออนุมัติ (รวมถึงพ่วง BRW ↔ REQ)', place: 'bottom-left', dy: 6, color: '#4f46e5' },
      { num: 2, scope: 'all', textMatch: 'หัวข้อแล็บ', tag: 'label', label: 'ปรับแก้กลุ่มย่อย/หมู่เรียน (Sec) และวันเวลานัดรับ', place: 'top-left', color: '#0f766e' },
      { num: 3, scope: 'all', textMatch: 'บันทึกการแก้ไข', tag: 'button', label: 'กดบันทึกการแก้ไข (ระบบซิงก์คำขอ One-Stop อัตโนมัติ)', place: 'top-right', dx: -110, color: '#0284c7' },
    ]);
    await saveShot(cdp, '07_borrow_edit_onestop.png');

    // ------------------------------------------------------------------------
    // SHOT 8: NURSING PRACTICE KITS (/kits)
    // ------------------------------------------------------------------------
    console.log('→ Shot 8: Practice Kits (/kits)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/kits` });
    await waitForPageReady(cdp, `document.body.innerText.includes('KIT-NS-001')`);
    await dismissPushBanner(cdp);
    await new Promise((r) => setTimeout(r, 600));

    await injectAnnotations(cdp, [
      { num: 1, selector: 'input[placeholder*="ค้นหา"]', label: 'ค้นหาชุดฝึกตามชื่อหัตถการหรือรหัสวิชา', place: 'bottom-left', dy: 4, color: '#0f766e' },
      { num: 2, textMatch: 'ส่วนประกอบในชุด', tag: 'span', label: 'ตรวจสอบอุปกรณ์และเวชภัณฑ์ครบชุด', place: 'top-left', dy: -4, color: '#0284c7' },
      { num: 3, textMatch: 'ขอยืม/เบิกชุดนี้', tag: 'button', label: 'กดขอเบิกครบทั้งชุดในคลิกเดียว (One-Click)', place: 'bottom-right', dx: -80, dy: 4, color: '#4f46e5' },
    ]);
    await saveShot(cdp, '08_practice_kits.png');

    // ------------------------------------------------------------------------
    // SHOT 9: PRACTICE SELF-STUDY TIMETABLE (/practice)
    // ------------------------------------------------------------------------
    console.log('→ Shot 9: Practice Timetable (/practice)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/practice` });
    await waitForPageReady(cdp, `document.body.innerText.includes('รายการคำขอ & การอนุมัติ')`);
    await dismissPushBanner(cdp);
    await evalJs(cdp, `const m = document.querySelector('main'); if (m) m.scrollTop = 260;`);
    await new Promise((r) => setTimeout(r, 600));

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'รายการคำขอ', tag: 'button', label: 'สลับดู ตารางรอบเวลา / รายการจองของฉัน / สรุปชั่วโมงฝึก', place: 'top-left', dy: -4, color: '#0f766e' },
      { num: 2, textMatch: '13:00', tag: 'button, div, span', label: 'รอบเวลาที่เปิดรับสมัคร (แสดงที่นั่งว่างสีเขียว)', place: 'top-left', color: '#4f46e5' },
      { num: 3, textMatch: 'เปิดให้จอง', tag: 'span', label: 'สถานะห้องปฏิบัติการที่เปิดให้จองเข้าฝึก', place: 'top-left', dy: -4, color: '#0284c7' },
    ]);
    await saveShot(cdp, '09_practice_timetable.png');

    // ------------------------------------------------------------------------
    // SHOT 10: PRACTICE FULL-SCREEN BOOKING PAGE (/practice/book?slotId=demo-slot-001)
    // ------------------------------------------------------------------------
    console.log('→ Shot 10: Practice Full-Screen Booking (/practice/book)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/practice/book?slotId=demo-slot-001` });
    await waitForPageReady(cdp, `document.body.innerText.includes('ยื่นคำขอจองรอบฝึกปฏิบัติการ')`);
    await dismissPushBanner(cdp);
    await new Promise((r) => setTimeout(r, 500));

    // Select skill topic + course 01901211 to show subgroup/section selector clearly, then scroll down smoothly
    await evalJs(
      cdp,
      `(() => {
        const skillBtn = Array.from(document.querySelectorAll('main button')).find(b => (b.textContent || '').includes('การทำแผลปลอดเชื้อ'));
        if (skillBtn) skillBtn.click();
        const selects = Array.from(document.querySelectorAll('main select'));
        for (const s of selects) {
          const opt = Array.from(s.options).find(o => (o.textContent || '').includes('01901211'));
          if (opt) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
            setter.call(s, opt.value);
            s.dispatchEvent(new Event('change', { bubbles: true }));
            break;
          }
        }
      })()`
    );
    await new Promise((r) => setTimeout(r, 600));
    await evalJs(cdp, `const m = document.querySelector('main'); if (m) m.scrollTop = 360;`);
    await new Promise((r) => setTimeout(r, 400));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'การทำแผลปลอดเชื้อ', tag: 'button', label: 'เลือกหัวข้อทักษะหัตถการที่ต้องการฝึกซ้อม', place: 'top-left', color: '#0f766e' },
      { num: 2, textMatch: 'หัวข้อแล็บ', tag: 'label', label: 'ใหม่ v2.14: เลือกรายวิชา + กลุ่มย่อย/หมู่เรียน (Sec)', place: 'top-left', color: '#4f46e5' },
      { num: 3, textMatch: 'เพื่อนร่วมกลุ่ม', tag: 'h3, label, span', label: 'เพิ่มรายชื่อเพื่อนร่วมกลุ่มฝึก (ถ้ามี)', place: 'top-left', color: '#0284c7' },
      { num: 4, textMatch: 'ยืนยันการจอง', tag: 'button', label: 'กดยืนยันการจองเพื่อรับ Digital E-Ticket', place: 'top-right', dx: -90, color: '#d97706' },
    ]);
    await saveShot(cdp, '10_practice_book_fullscreen.png');

    // ------------------------------------------------------------------------
    // SHOT 11: PRACTICE MY BOOKINGS + DIGITAL E-TICKET QR CODE (/practice -> รายการคำขอ tab -> QR modal)
    // ------------------------------------------------------------------------
    console.log('→ Shot 11: Practice E-Ticket QR');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/practice` });
    await waitForPageReady(cdp, `document.body.innerText.includes('รายการคำขอ & การอนุมัติ')`);
    await dismissPushBanner(cdp);
    await evalJs(
      cdp,
      `(() => {
        const tabBtn = Array.from(document.querySelectorAll('main button')).find(b => (b.textContent || '').includes('รายการคำขอ'));
        if (tabBtn) tabBtn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 700));
    await evalJs(
      cdp,
      `(() => {
        const qrBtn = Array.from(document.querySelectorAll('main table button, main [class*="rounded"] button')).find(b => {
          const t = (b.textContent || '') + ' ' + (b.title || '');
          if (t.includes('จุดบันทึกเวลา') || t.includes('ตารางรอบเวลา') || t.includes('รายการคำขอ')) return false;
          return t.includes('E-Ticket') || t.includes('บัตรคิว') || t.includes('QR') || t.includes('แสดงบัตร');
        });
        if (qrBtn) qrBtn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 900));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, scope: 'all', textMatch: 'PRAC-2569-0088', tag: 'span, div, p', label: 'รหัสการจอง & รอบเวลาที่ได้รับอนุมัติ', place: 'left', dx: -20, color: '#0f766e' },
      { num: 2, scope: 'all', selector: 'img[src^="data:image/png"], canvas', label: 'สแกน QR Code ที่จุด Check-in หน้าห้องแล็บ', place: 'right', dx: 12, color: '#4f46e5' },
    ]);
    await saveShot(cdp, '11_practice_eticket_qr.png');

    // ------------------------------------------------------------------------
    // SHOT 12: INVENTORY & MAINTENANCE REPORT (/inventory and /maintenance/report)
    // ------------------------------------------------------------------------
    console.log('→ Shot 12: Inventory (/inventory)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/inventory` });
    await waitForPageReady(cdp, `document.body.innerText.includes('คลังเวชภัณฑ์สิ้นเปลือง')`);
    await dismissPushBanner(cdp);
    await new Promise((r) => setTimeout(r, 600));

    await injectAnnotations(cdp, [
      { num: 1, selector: 'input[placeholder*="ค้นหา"]', label: 'ค้นหาครุภัณฑ์/เวชภัณฑ์เพื่อเช็กสต็อกพร้อมใช้', place: 'bottom-left', dy: 4, color: '#0f766e' },
      { num: 2, textMatch: 'ครุภัณฑ์คงทน', tag: 'button', label: 'กรองแยกประเภท ครุภัณฑ์ / วัสดุสิ้นเปลือง / ตู้เก็บ', place: 'bottom-left', dy: 6, color: '#0284c7' },
    ]);
    await saveShot(cdp, '12_inventory_student_view.png');

    console.log('→ Shot 13: Maintenance Report (/maintenance/report)');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/maintenance/report` });
    await waitForPageReady(cdp, `document.body.innerText.includes('เปิดใบแจ้งซ่อมครุภัณฑ์')`);
    await dismissPushBanner(cdp);
    await evalJs(
      cdp,
      `(() => {
        const assetBtn = Array.from(document.querySelectorAll('main button')).find(b => (b.textContent || '').includes('EQ-AI-0001-01'));
        if (assetBtn) assetBtn.click();
      })()`
    );
    await new Promise((r) => setTimeout(r, 500));
    await evalJs(cdp, `const m = document.querySelector('main'); if (m) m.scrollTop = 300;`);
    await new Promise((r) => setTimeout(r, 400));
    await dismissPushBanner(cdp);

    await injectAnnotations(cdp, [
      { num: 1, textMatch: 'EQ-AI-0001-01', tag: 'div, span, button', label: 'ครุภัณฑ์ที่เลือก (หรือสแกน QR บนตัวเครื่องเพื่อเติมอัตโนมัติ)', place: 'top-left', color: '#0f766e' },
      { num: 2, textMatch: 'เครื่องเปิดไม่ติด', tag: 'button', label: 'แตะเลือกอาการเสียด่วน + แนบรูปถ่ายหลักฐาน', place: 'top-left', dy: -4, color: '#dc2626' },
    ]);
    await saveShot(cdp, '13_maintenance_report.png');

    console.log('\n🎉 All 13 real v2.14.0 screenshots captured cleanly!');
  } finally {
    cdp.close();
    try { proc.kill('SIGKILL'); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Capture failed:', err);
  process.exit(1);
});
