export interface ExecutiveCategoryGroupConfig {
  id: string;
  name: string;
  shortName: string;
  description: string;
  color: string;
  codes: string[];
  keywords: string[];
}

export interface ExecutiveSubCategoryItem {
  code: string;
  name: string;
  value: number;
  count: number;
  /** สัดส่วน (%) ภายในกลุ่มหลักนี้ (รวม 100%) */
  percentage: number;
  /** สัดส่วน (%) เทียบพอร์ตสินทรัพย์รวมทั้งหมด */
  portfolioPercentage: number;
}

export interface ExecutiveCategoryGroupSummary {
  id: string;
  name: string;
  shortName: string;
  description: string;
  color: string;
  value: number;
  count: number;
  subCategoryCount: number;
  /** สัดส่วน (%) เทียบพอร์ตสินทรัพย์รวมทั้งหมด */
  percentage: number;
  subCategories: ExecutiveSubCategoryItem[];
}

export const EXECUTIVE_CATEGORY_GROUPS: ExecutiveCategoryGroupConfig[] = [
  {
    id: 'HIGH_FIDELITY_SIM',
    name: 'ระบบและหุ่นจำลองสถานการณ์ขั้นสูง',
    shortName: 'จำลองสถานการณ์ขั้นสูง',
    description: 'หุ่นจำลองเสมือนจริงขั้นสูง (SIM MAN, หุ่น AI) และเครื่องจำลองสถานการณ์ดิจิทัล (Body Interact)',
    color: '#0d9488',
    codes: ['SIM', 'SIM2', 'AI', 'BI'],
    keywords: ['sim man', 'sim', 'หุ่น ai', 'body interact', 'จำลองสถานการณ์'],
  },
  {
    id: 'SKILL_ASSESSMENT',
    name: 'หุ่นฝึกตรวจประเมินและทักษะเฉพาะทาง',
    shortName: 'หุ่นฝึกตรวจประเมิน/เฉพาะทาง',
    description: 'หุ่นฝึกฟังเสียงร่างกาย (SAM) หุ่นฝึกปฏิบัติการพยาบาล หุ่นสูติศาสตร์ หุ่นตรวจเต้านม และกายวิภาคศาสตร์',
    color: '#0284c7',
    codes: ['SAM', 'FMS', 'OB', 'BRE', 'ANA'],
    keywords: ['ฟังเสียง', 'สูติ', 'ทำคลอด', 'เต้านม', 'กายวิภาค', 'หุ่นฝึกปฏิบัติการ'],
  },
  {
    id: 'PROCEDURAL_TRAINERS',
    name: 'หุ่นฝึกหัตถการพยาบาล',
    shortName: 'หุ่นฝึกหัตถการ',
    description: 'หุ่นฝึกฉีดยาเข้ากล้ามเนื้อ/หลอดเลือดดำ หุ่นใส่สายสวนปัสสาวะ หุ่นทำแผลและเย็บแผล และหุ่นใส่สายให้อาหาร',
    color: '#8b5cf6',
    codes: ['IM', 'URC', 'STI', 'NG', 'IV'],
    keywords: ['ฉีดยา', 'สายสวน', 'ทำแผล', 'เย็บแผล', 'สายให้อาหาร', 'หลอดเลือดดำ', 'หัตถการ'],
  },
  {
    id: 'WARD_FACILITIES',
    name: 'เตียงผู้ป่วยและครุภัณฑ์ห้องฝึก',
    shortName: 'เตียงและครุภัณฑ์ห้องฝึก',
    description: 'เตียงผู้ป่วย ตู้ข้างเตียง รถเข็นทางการแพทย์ อุปกรณ์เคลื่อนย้ายผู้ป่วย เสาน้ำเกลือ และเฟอร์นิเจอร์ห้องฝึก',
    color: '#f59e0b',
    codes: ['BED', 'FN', 'CRT', 'CAB', 'TRS', 'SHF', 'IVP'],
    keywords: ['เตียง', 'ตู้', 'ชั้นเก็บ', 'เฟอร์นิเจอร์', 'สำนักงาน', 'รถเข็น', 'เคลื่อนย้าย', 'เสาน้ำเกลือ'],
  },
  {
    id: 'EMERGENCY_MEDICAL',
    name: 'อุปกรณ์ช่วยชีวิตฉุกเฉินและเครื่องมือแพทย์',
    shortName: 'ฉุกเฉินและเครื่องมือแพทย์',
    description: 'เครื่องกระตุกไฟฟ้าหัวใจ/AED หุ่นฝึก CPR ชุดใส่ท่อช่วยหายใจ ชุดตรวจหูตา เครื่องวัดความดัน และเครื่องมือแพทย์',
    color: '#ec4899',
    codes: ['AED', 'CPR', 'LAR', 'DIA', 'MED', 'BP', 'HB'],
    keywords: ['aed', 'กระตุกไฟฟ้า', 'cpr', 'ท่อช่วยหายใจ', 'ความดัน', 'ตรวจหู', 'ตรวจรักษา', 'การแพทย์', 'เยี่ยมบ้าน'],
  },
  {
    id: 'IT_AV',
    name: 'คอมพิวเตอร์และโสตทัศนูปกรณ์',
    shortName: 'คอมพิวเตอร์และโสตฯ',
    description: 'ครุภัณฑ์คอมพิวเตอร์ ระบบภาพและเสียง และอุปกรณ์โสตทัศนูปกรณ์สนับสนุนการเรียนการสอน',
    color: '#3b82f6',
    codes: ['IT'],
    keywords: ['คอมพิวเตอร์', 'โสต', 'โปรเจคเตอร์', 'แท็บเล็ต', 'ipad'],
  },
];

export const FALLBACK_CATEGORY_GROUP: ExecutiveCategoryGroupConfig = {
  id: 'OTHER',
  name: 'ครุภัณฑ์และอุปกรณ์อื่นๆ',
  shortName: 'ครุภัณฑ์อื่นๆ',
  description: 'ครุภัณฑ์หมวดหมู่ทั่วไปอื่นๆ ในห้องปฏิบัติการ',
  color: '#64748b',
  codes: [],
  keywords: [],
};

export const SUB_CATEGORY_DONUT_COLORS = [
  '#0d9488',
  '#0284c7',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#10b981',
  '#6366f1',
  '#f97316',
];

const CODE_TO_GROUP_MAP = new Map<string, ExecutiveCategoryGroupConfig>();
for (const group of EXECUTIVE_CATEGORY_GROUPS) {
  for (const code of group.codes) {
    CODE_TO_GROUP_MAP.set(code.toUpperCase(), group);
  }
}

/**
 * จัดกลุ่มหมวดหมู่ครุภัณฑ์ย่อย (29+ หมวดในระบบคลัง) เข้าสู่ 6 กลุ่มใหญ่เชิงกลยุทธ์
 * สำหรับแดชบอร์ดผู้บริหาร โดยจับคู่จาก Category.code ก่อน แล้ว fallback ด้วยคำสำคัญในชื่อหมวด
 */
export function resolveExecutiveCategoryGroup(
  categoryCode?: string | null,
  categoryName?: string | null
): ExecutiveCategoryGroupConfig {
  const normalizedCode = (categoryCode || '').trim().toUpperCase();
  if (normalizedCode && CODE_TO_GROUP_MAP.has(normalizedCode)) {
    return CODE_TO_GROUP_MAP.get(normalizedCode)!;
  }

  const normalizedName = (categoryName || '').trim().toLowerCase();
  if (normalizedName) {
    for (const group of EXECUTIVE_CATEGORY_GROUPS) {
      if (group.keywords.some((kw) => normalizedName.includes(kw))) {
        return group;
      }
    }
  }

  return FALLBACK_CATEGORY_GROUP;
}
