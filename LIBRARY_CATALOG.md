# 📚 สารบัญคลังความรู้กลาง (LAB-system Master Library Catalog)

> **ดูแลโดย**: AI Sub-agent บรรณารักษ์ (`librarian`)  
> **คำสั่งค้นหาด่วน (ประหยัดโทเคน)**: `node scripts/librarian-audit.mjs --search <คำค้น>`  
> **คำสั่งตรวจสุขภาพคลังความรู้**: `npm run librarian:audit`

เอกสารนี้คือ **แผนที่นำทางกลาง (Single Source of Truth)** ของโปรเจกต์ระบบห้องปฏิบัติการพยาบาล (`d:\LAB-system`) สำหรับให้ทั้งผู้พัฒนา, AI Main Agent, และ Sub-agent `librarian` ใช้ค้นหาพิกัดไฟล์ คู่มือ หน้าจอ API และตารางฐานข้อมูลได้อย่างแม่นยำโดยไม่ต้องสุ่มเปิดอ่านไฟล์

---

## 📖 หมวดที่ 1: คู่มือการใช้งานระบบฉบับหลัก (Canonical User Manuals)

| กลุ่มผู้ใช้งาน | ไฟล์ต้นฉบับล่าสุด (Canonical File) | รูปแบบ | รายละเอียดสำคัญ |
| :--- | :--- | :--- | :--- |
| **ทุกบทบาท (ฉบับสมบูรณ์)** | [`manual/คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล_ฉบับสมบูรณ์.docx`](file:///d:/LAB-system/manual/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AB%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%9B%E0%B8%8F%E0%B8%B4%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%B4%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%A5_%E0%B8%89%E0%B8%9A%E0%B8%B1%E0%B8%9A%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C.docx) | `.docx` / `.pdf` | คู่มือหลักฉบับสมบูรณ์ ฟอนต์ TH Sarabun New 16pt พร้อมภาพและ Flowchart |
| **ทุกบทบาท (Markdown)** | [`manual/USER_MANUAL.md`](file:///d:/LAB-system/manual/USER_MANUAL.md) | `.md` | เนื้อหาคู่มือฉบับข้อความสำหรับค้นหาและแก้ไข |
| **นิสิตพยาบาล (ฉบับสมบูรณ์ v2.14.0)** | [`manual/คู่มือการใช้งานระบบสำหรับนิสิตพยาบาล_ฉบับสมบูรณ์_v2.14.pdf`](file:///d:/LAB-system/manual/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%99%E0%B8%B4%E0%B8%AA%E0%B8%B4%E0%B8%95%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%A5_%E0%B8%89%E0%B8%9A%E0%B8%B1%E0%B8%9A%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C_v2.14.pdf) / [`คู่มือการใช้งานระบบสำหรับนิสิตพยาบาล_ฉบับสมบูรณ์_v2.14.docx`](file:///d:/LAB-system/manual/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%99%E0%B8%B4%E0%B8%AA%E0%B8%B4%E0%B8%95%E0%B8%9E%E0%B8%A2%E0%B8%B2%E0%B8%9A%E0%B8%B2%E0%B8%A5_%E0%B8%89%E0%B8%9A%E0%B8%B1%E0%B8%9A%E0%B8%AA%E0%B8%A1%E0%B8%9A%E0%B8%B9%E0%B8%A3%E0%B8%93%E0%B9%8C_v2.14.docx) | `.pdf` / `.docx` | คู่มือนิสิตฉบับสมบูรณ์แบบ Task-First อ่านง่าย (`14 หน้า A4` ฟอนต์ TH Sarabun New 16pt) นำด้วย 5 ภารกิจที่ใช้บ่อย + แผนภาพสรุป 1 หน้า + ภาพครอบขยายจุดสำคัญ (`focus_*.png`) ปลอด PII + 10 FAQ + จัดตัดคำภาษาไทย (สำเนา `public/manuals/student-manual-complete-v2.14.pdf`) |
| **นิสิตพยาบาล (ฉบับย่อ Quick Start)** | [`manual/คู่มือฉบับย่อสำหรับนิสิต_QuickStart_v2.14.pdf`](file:///d:/LAB-system/manual/%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%89%E0%B8%9A%E0%B8%B1%E0%B8%9A%E0%B8%A2%E0%B9%88%E0%B8%AD%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%99%E0%B8%B4%E0%B8%AA%E0%B8%B4%E0%B8%95_QuickStart_v2.14.pdf) | `.pdf` / `.html` | คู่มือฉบับย่อพกพา 5 หน้า Infographic อ่านจบใน 3 นาทีบนมือถือ/LINE (สำเนา `public/manuals/student-manual-quickstart-v2.14.pdf`) |
| **นิสิตพยาบาล (In-App Help Center)** | [`src/app/help/page.tsx`](file:///d:/LAB-system/src/app/help/page.tsx) (`/help`) | Web UI | หน้าคู่มือแบบ Task-First เลือกอ่านทีละเรื่อง (การ์ด 5 ภารกิจหลัก + แผนภาพสรุป 1 หน้า + FAQ) ค้นหาเรียลไทม์ ซูมภาพ Lightbox รองรับมือถือ 390px พอดีจอ และเปิดอ่านได้ก่อนเข้าสู่ระบบ |
| **นิสิตพยาบาล (Source & Archive)** | [`manual/STUDENT_USER_MANUAL.md`](file:///d:/LAB-system/manual/STUDENT_USER_MANUAL.md) / [`STUDENT_USER_MANUAL.html`](file:///d:/LAB-system/manual/STUDENT_USER_MANUAL.html) / [`STUDENT_QUICK_START.html`](file:///d:/LAB-system/manual/STUDENT_QUICK_START.html) | `.md` / `.html` | ต้นฉบับคู่มือนิสิต `v2.14.0` (ชุดเก่า ก.ย. 2026 จัดเก็บใน `manual/archive_2026-09/`) |
| **การเชื่อมต่อตารางห้องภายนอก** | [`manual/EXTERNAL_ROOM_SYNC_API_SPEC.md`](file:///d:/LAB-system/manual/EXTERNAL_ROOM_SYNC_API_SPEC.md) | `.md` | เอกสารสเปก API สำหรับซิงก์ตารางการใช้ห้องปฏิบัติการกับระบบภายนอก |

---

## 🏛️ หมวดที่ 2: แผนภาพสถาปัตยกรรมและผังงาน (System Flowcharts & Architecture)

| ประเภทแผนภาพ | ไฟล์ต้นฉบับ (Source) | ไฟล์พร้อมใช้งาน (HTML / PDF / Word) |
| :--- | :--- | :--- |
| **ผังขั้นตอนการปฏิบัติงานแนวตั้ง (Operational Vertical Flowchart)** | [`system_flow/SYSTEM_OPERATIONAL_FLOWCHART.md`](file:///d:/LAB-system/system_flow/SYSTEM_OPERATIONAL_FLOWCHART.md) | [`system_flow/system_operational_flowchart.html`](file:///d:/LAB-system/system_flow/system_operational_flowchart.html), [`system_operational_flowchart.docx`](file:///d:/LAB-system/system_flow/system_operational_flowchart.docx) |
| **ผังงานมาตรฐานแนวตั้ง (Standard Vertical Flowchart)** | [`system_flow/standard_vertical_flowchart.html`](file:///d:/LAB-system/system_flow/standard_vertical_flowchart.html) | [`system_flow/standard_vertical_flowchart.docx`](file:///d:/LAB-system/system_flow/standard_vertical_flowchart.docx), [`standard_vertical_flowchart_doc.pdf`](file:///d:/LAB-system/system_flow/standard_vertical_flowchart_doc.pdf) |
| **สถาปัตยกรรมความเชื่อมโยง 6 มิติ (System Architecture Overview)** | [`system_flow/SYSTEM_ARCHITECTURE_OVERVIEW.md`](file:///d:/LAB-system/system_flow/SYSTEM_ARCHITECTURE_OVERVIEW.md) | [`system_flow/SYSTEM_ARCHITECTURE_OVERVIEW.html`](file:///d:/LAB-system/system_flow/SYSTEM_ARCHITECTURE_OVERVIEW.html), [`SYSTEM_ARCHITECTURE_OVERVIEW.pdf`](file:///d:/LAB-system/system_flow/SYSTEM_ARCHITECTURE_OVERVIEW.pdf) |
| **ผังความสัมพันธ์ระบบ (Relationship Architecture)** | [`system_flow/SYSTEM_RELATIONSHIP_ARCHITECTURE.md`](file:///d:/LAB-system/system_flow/SYSTEM_RELATIONSHIP_ARCHITECTURE.md) | [`system_flow/SYSTEM_RELATIONSHIP_ARCHITECTURE.html`](file:///d:/LAB-system/system_flow/SYSTEM_RELATIONSHIP_ARCHITECTURE.html) |
| **ผังระบบจุดจ่ายพัสดุด่วน (POS Flowchart)** | [`system_flow/lab_store_pos_flowchart.html`](file:///d:/LAB-system/system_flow/lab_store_pos_flowchart.html) | เปิดดูแบบ Interactive ในเบราว์เซอร์ |
| **สไลด์นำเสนอโครงการ (Presentation)** | [`presentation/PRESENTATION_SPEAKER_SCRIPT.md`](file:///d:/LAB-system/presentation/PRESENTATION_SPEAKER_SCRIPT.md) | [`presentation/index.html`](file:///d:/LAB-system/presentation/index.html), [`Nursing_Lab_System_Presentation.pptx`](file:///d:/LAB-system/presentation/Nursing_Lab_System_Presentation.pptx) |

---

## 🧩 หมวดที่ 3: สารบัญโมดูล หน้าจอ API และฐานข้อมูล (System Modules Map)

| โมดูล (Module) | หน้าจอ UI (`src/app/`) | จุดเชื่อมต่อ API (`src/app/api/`) | คอมโพเนนต์และไลบรารีหลัก (`src/components/`, `src/lib/`) | ตารางฐานข้อมูล (`prisma/schema.prisma`) |
| :--- | :--- | :--- | :--- | :--- |
| **1. แดชบอร์ดและภาพรวมผู้บริหาร (Dashboard & Executive)** | `/` (`page.tsx`), `/executive` | `/api/dashboard`, `/api/executive/stats` | `DashboardCharts.tsx`, `StudentDashboard.tsx`, `CourseBudgetDonut.tsx`, `SubAppBreadcrumbBar.tsx`, `module-theme.ts`, `executive-category-groups.ts`, `ChartMotionCard.tsx` | `ActivityLog`, `AcademicTerm`, `Course` |
| **2. คลังพัสดุ ครุภัณฑ์ และล็อตเวชภัณฑ์ (Inventory & Stock-In)** | `/inventory`, `/stock-in`, `/asset/[code]`, `/consumable/[...code]` | `/api/items/*`, `/api/categories/*`, `/api/stock/in`, `/api/inventory/reconcile`, `/api/consumables/public/[...code]` | `ConsumableDetailModal.tsx`, `AssetQrModal.tsx`, `ConsumableQrModal.tsx`, `BatchAssetStickerModal.tsx` | `Category`, `Item`, `EquipmentAsset`, `StockLot`, `StockTransaction`, `StockLotBox` |
| **3. ตู้เก็บพัสดุและสถานที่จัดเก็บ (Storage & Cabinets)** | `/storage/[code]`, `/storage/room/[code]` | `/api/storage/locations/*`, `/api/storage/public/[code]`, `/api/storage/rooms/[code]` | `StorageManagementTab.tsx`, `CabinetFormModal.tsx`, `MobileCabinetAuditModal.tsx`, `AssignItemsModal.tsx` | `StorageLocation` |
| **4. การแบ่งบรรจุและชุดสเตอร์ไรด์ (Repack & Sterile Packs)** | `/repack` | `/api/repack` | `BatchRepackStickerModal.tsx`, `BoxStickerModal.tsx` | `RepackRecord`, `RepackPackItem` |
| **5. ชุดอุปกรณ์ฝึกปฏิบัติตามรายวิชา (Procedure Kits & Courses)** | `/kits`, `/courses` | `/api/kits/*`, `/api/courses/*` (incl. `/[id]/enrollments`, `/[id]/subgroups`, `/[id]/breakdown`, `/[id]/reclassify`) | `CourseBudgetDonut.tsx`, `CourseEnrollmentModal.tsx`, `CourseBreakdownModal.tsx`, `CourseSubGroupSelector.tsx`, `StudentCourseNotice.tsx`, `course-enrollment.ts`, `course-subgroup-utils.ts` | `Course`, `CourseSubGroup`, `CourseEnrollment`, `PracticeKit`, `PracticeKitItem` |
| **6. การยืม-คืน การเบิก และศูนย์จ่ายพัสดุ (Borrow, Requisitions & Dispense Center)** | `/borrow`, `/borrow/request` (รองรับสลับโหมด Visual Catalog / ตารางรายการ), `/requisitions`, `/approvals`, `/dispense`, `/verify/[code]`, `/verify/borrow/[code]` | `/api/borrow/*` (incl. `/availability`), `/api/requisitions/*` (incl. `/return`), `/api/dispense/*`, `/api/requests/unified`, `/api/requests/edit`, `/api/cron/reminders` | `BorrowCatalogBrowser.tsx` (Visual Storefront, Direct Qty Input, OSCE/Location Filters, Load-More & Anti-Spam Debounce/Abort), `BorrowCheckoutDrawer.tsx` (Slide-Over Cart & Direct Qty Input), `AddOnSiteItemsSection.tsx`, `dispense-helpers.ts`, `BorrowSlipModal.tsx`, `RequisitionSlipModal.tsx`, `ConsumableReturnModal.tsx`, `UnifiedRequestModal.tsx`, `EditRequestModal.tsx`, `NewAllocationModal.tsx`, `BulkAllocationReturnModal.tsx`, `approval-scope.ts` | `BorrowRequest`, `BorrowItem`, `RequisitionRequest`, `RequisitionItem` |
| **7. จุดจ่าย-รับคืนด่วนด้วยสแกนเนอร์ (Lab Store POS)** | `/pos` | `/api/pos/scan`, `/api/pos/checkout`, `/api/pos/return` | `PosReceiptModal.tsx`, `QrScannerModal.tsx`, `scanner-utils.ts` | `BorrowRequest`, `RequisitionRequest`, `EquipmentAsset`, `StockTransaction` |
| **8. จองห้องฝึกปฏิบัติการของนิสิตและตารางการใช้ห้อง (Practice & Room Schedule)** | `/practice`, `/practice/book` (หน้าเต็มจอใหม่), `/rooms`, `/schedule` | `/api/practice/*` (incl. `/bookings/walk-in`, `MANUAL_TIME_LOG`), `/api/rooms/*`, `/api/room-bookings/*`, `/api/external/room-schedules`, `/api/holidays` | `MasterRoomCalendar.tsx`, `CalendarHoverCard.tsx`, `PracticeHoursSummary.tsx`, `date-time-utils.ts` | `PracticeRoom`, `PracticeSlot`, `PracticeBooking`, `PracticeConfig`, `RoomBooking`, `AcOperationLog`, `CustomHoliday` |
| **9. ซ่อมบำรุงและตรวจเช็กสภาพครุภัณฑ์ (Maintenance & Inspection)** | `/maintenance` (incl. `?tab=repairs` ทะเบียนรายการซ่อมแซม Service Record), `/maintenance/report` (หน้าเต็มจอใหม่) | `/api/maintenance/*` (`[id]`, `assets`, `inspections`, `issues`, `plans`, `attachments`, `attachments/file`, `parse-service-record`) | `ServiceRecordFormModal.tsx`, `ServiceRecordDetailModal.tsx`, `AssetRepairHistoryModal.tsx`, `MaintenanceAttachmentUploader.tsx`, `MaintenanceAttachmentViewerModal.tsx`, `GoogleDriveSetupModal.tsx`, `maintenance-records.ts`, `ku-drive.ts`, `google-drive.ts`, `maintenance-attachments.ts`, `scripts/google-drive-apps-script.gs` | `MaintenanceLog` (Service Record fields + `attachments`), `InspectionLog`, `EquipmentIssueReport` (incl. `attachments`), `InspectionPlan`, `InspectionPlanItem` |
| **10. ผู้ใช้งาน สิทธิ์การเข้าถึง และความปลอดภัย (Users, Auth, Help & Sandbox Hub)** | `/login`, `/help` (In-App Student Help Center - Public/Auth), `/admin` (incl. `admin/error.tsx`), `/admin/feedback` (ระบบประเมินความพึงพอใจ - Admin Only), `/admin/sandbox` (Innovation Hub), `/admin/sandbox/catalog` (Visual Catalog Playground), `/admin/chatbot` (AI Copilot Sandbox), `/users` (รองรับบทบาท `VIEWER`), `/audit-logs`, `/settings/terms`, `error.tsx` (Global) | `/api/auth/*` (`login`, `logout`, `me`, `heartbeat`, `portal-handoff`, `google`), `/api/users/*` (`active-sessions`, `analytics`, `/force-logout`), `/api/feedback/*` (`config`, `[id]`), `/api/academic-terms/*` (Auto-Sync & Manual Override), `/api/backup` | `src/middleware.ts` (API Session, Server `VIEWER` Guard & Runtime Integrity Gate), `session.ts`, `platform-integrity.ts`, `PlatformCopyrightFooter.tsx`, `PlatformIntegrityGuard.tsx`, `html-escape.ts`, `auth-context.tsx`, `auth-security.ts`, `viewer-guard.ts` (`requireActiveActor` & Layer-3 `VIEWER` Guard), `ViewerModeGuard.tsx` (Layer-2 Read-Only Banner & Fetch Interceptor), `fetch-interceptor.ts` (Centralized Fetch Interceptor Registry), `student-manual-data.ts`, `academicTerm.ts`, `academicTermSync.ts`, `google-auth.ts`, `user-presence.ts`, `DailyUsageCharts.tsx`, `PostActionFeedbackModal.tsx`, `feedback-constants.ts`, `feedback-utils.ts`, `user-utils.ts`, `SessionActivityWatcher.tsx`, `ProfileModal.tsx` | `User` (incl. `VIEWER` role), `ActivityLog`, `AcademicTerm`, `SystemFeedback`, `SystemFeedbackConfig` |
| **11. ระบบแจ้งเตือนและ Web Push (Notifications & Auto Return Reminder)** | `/settings/notifications` | `/api/notifications/*`, `/api/cron/reminders`, `/api/settings/notifications/*` | `NotificationBell.tsx`, `PushNotificationManager.tsx`, `notifications.ts`, `notification-templates.ts`, `email.ts`, `webpush.ts` | `Notification`, `PushSubscription`, `NotificationTemplate` |
| **12. รายงานและส่งออกข้อมูล (Reports & Exports)** | `/reports`, `/air-conditioning` | `/api/reports`, `/api/ac-logs/*` (incl. `/memo-config`) | `AcMemoModal.tsx`, `ac-memo-docx.ts`, `exportStickerDocx.ts`, `exportStickerPdf.ts` | ทุกตารางหลัก, `AcOperationLog`, `ActivityLog` |
| **13. ผู้ช่วยอัจฉริยะในแชท (KUNurse+ Lab AI Copilot)** | เข้าถึงได้ทุกหน้าผ่านปุ่มลอยน้องพยาบาล (`/images/nurse-mascot.png`) ที่ย่อเป็นแท็บชิดขอบขวาและลากขึ้น-ลงหลบปุ่มได้ (จำค่าใน `localStorage`) และหน้าเต็ม `/admin/chatbot` (เปิด-ปิดรายบทบาทได้ด้วย `AiCopilotConfig` + Diagnostics Panel) | `/api/chatbot`, `/api/chatbot/stream`, `/api/chatbot/config`, `/api/chatbot/diagnostics` | `LabCopilotWidget.tsx`, `ChatMarkdown.tsx`, `DailyBriefingCard.tsx`, `PendingActionCard.tsx`, `QueryInspectorDrawer.tsx`, `chatbot-stream-client.ts`, `chatbot-sql-engine.ts` (4-Tier RBAC Read-Only Analytics SQL), `chatbot-engine.ts`, `chatbot-admin-actions.ts`, `chatbot-briefing.ts`, `chatbot-tools.ts`, `chatbot-gemini.ts`, `chatbot-knowledge.ts`, `chatbot-context-aggregator.ts`, `chatbot-nlu.ts` | `AiCopilotConfig`, `RoomBooking`, `PracticeBooking`, `BorrowRequest`, `RequisitionRequest`, `AcOperationLog`, `CustomHoliday`, `BroadcastMessage`, `EquipmentIssueReport`, `Course`, `CourseEnrollment`, `StockLot`, `Item`, `PracticeKit` |

---

## 🤖 หมวดที่ 4: ทะเบียน AI Sub-agents และ Skills ประจำโปรเจกต์ (`.agents/`)

### Sub-agents (`.agents/agents/`)
- **[`librarian`](file:///d:/LAB-system/.agents/agents/librarian.md)**: AI Sub-agent บรรณารักษ์ประจำโปรเจกต์ ดูแลดัชนีคลังความรู้ ชี้เป้าพิกัดไฟล์ก่อนแก้ไขงาน (Pre-Work Briefing) และตรวจสอบคำศัพท์ ("นิสิต") พร้อมบันทึกงานหลังแก้ไขเสร็จ (Post-Work Archiving)

### Workspace Skills (`.agents/skills/`)
1. **[`librarian`](file:///d:/LAB-system/.agents/skills/librarian/SKILL.md)**: คู่มือปฏิบัติการของบรรณารักษ์และขั้นตอน Pre-Work / Post-Work
2. **[`prevent-encoding-and-duplicate-declarations`](file:///d:/LAB-system/.agents/skills/prevent-encoding-and-duplicate-declarations/SKILL.md)**: ป้องกันปัญหาภาษาไทยเพี้ยน (UTF-8 Mojibake) และการประกาศตัวแปรซ้ำ
3. **[`frontend-ui-engineering`](file:///d:/LAB-system/.agents/skills/frontend-ui-engineering/SKILL.md)**: แนวทางการออกแบบและพัฒนา UI ระดับ Production
4. **[`dark-mode-design-expert`](file:///d:/LAB-system/.agents/skills/dark-mode-design-expert/SKILL.md)**: มาตรฐานสีและคอนทราสต์สำหรับ Dark Mode
5. **[`data-visualization-expert`](file:///d:/LAB-system/.agents/skills/data-visualization-expert/SKILL.md)**: แนวทางสร้างกราฟ Recharts และ KPI Cards
6. **[`executive-intelligence-and-analytics`](file:///d:/LAB-system/.agents/skills/executive-intelligence-and-analytics/SKILL.md)**: การออกแบบแดชบอร์ดผู้บริหาร 3 ระดับ
7. **[`diagram-design`](file:///d:/LAB-system/.agents/skills/diagram-design/SKILL.md)**: การสร้างแผนภาพสถาปัตยกรรมและ Flowchart คุณภาพสูง
8. **[`code-review-and-quality`](file:///d:/LAB-system/.agents/skills/code-review-and-quality/SKILL.md)**: การตรวจสอบคุณภาพโค้ดหลายมิติก่อนรวมโค้ด
9. **[`scrutinize`](file:///d:/LAB-system/.agents/skills/scrutinize/SKILL.md)**: การทบทวนแผนงานและการเปลี่ยนแปลงโค้ดตั้งแต่ต้นจนจบ
10. **[`debug-mantra`](file:///d:/LAB-system/.agents/skills/debug-mantra/SKILL.md)** & **[`debugging-and-error-recovery`](file:///d:/LAB-system/.agents/skills/debugging-and-error-recovery/SKILL.md)**: กระบวนการวิเคราะห์และแก้ไขบั๊กจากต้นตอ
11. **[`security-and-hardening`](file:///d:/LAB-system/.agents/skills/security-and-hardening/SKILL.md)**: มาตรฐานความปลอดภัยของการรับข้อมูลและสิทธิ์ผู้ใช้
12. **[`post-mortem`](file:///d:/LAB-system/.agents/skills/post-mortem/SKILL.md)** & **[`management-talk`](file:///d:/LAB-system/.agents/skills/management-talk/SKILL.md)**: การเขียนบันทึกสรุปสาเหตุบั๊กและรายงานสำหรับผู้บริหาร
13. **[`qwen-agent`](file:///d:/LAB-system/.agents/skills/qwen-agent/SKILL.md)** & **[`qwenchance`](file:///d:/LAB-system/.agents/skills/qwenchance/SKILL.md)**: การกระจายงานย่อยและการจัดการ Context
14. **[`graphify`](file:///d:/LAB-system/.agents/skills/graphify/SKILL.md)** (พร้อมกฎ `.agents/rules/graphify.md` และเวิร์กโฟลว์ `.agents/workflows/graphify.md`): สร้างและสืบค้น Knowledge Graph เชิงโครงสร้างของโค้ดเบส (`graphify-out/graph.json`, `GRAPH_REPORT.md`, `graph.html`) ผ่านคำสั่ง `npm run graphify:*` หรือ `.\.venv\Scripts\graphify.exe`

---

## 🗂️ หมวดที่ 5: สถานะการจัดระเบียบไฟล์เอกสาร (Organized Documentation Status)

> **สถานะล่าสุดจากบรรณารักษ์**: ไฟล์เอกสาร คู่มือ และไฟล์พรีวิว HTML ที่เคยวางกระจัดกระจายอยู่หน้า Root (`d:\LAB-system\`) ได้ถูกย้ายจัดเก็บเข้าโฟลเดอร์มาตรฐานเรียบร้อยแล้ว 100% (หน้า Root คงเหลือเฉพาะไฟล์โครงสร้างโปรเจกต์ `AGENTS.md`, `LIBRARY_CATALOG.md`, `package.json`, `tsconfig.json` เท่านั้น)

- **โฟลเดอร์ [`manual/`](file:///d:/LAB-system/manual)**:
  - `manual/USER_MANUAL.md`
  - `manual/คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล_ฉบับสมบูรณ์.docx`
  - `manual/คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล_ฉบับสมบูรณ์_ชื่อจำลอง.docx`
  - `manual/คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล_ฉบับสมบูรณ์_ฟอนต์16_มีFlow.docx`
  - `manual/คู่มือการใช้งานระบบห้องปฏิบัติการพยาบาล_ฉบับสมบูรณ์_มีFlow.docx`
  - `manual/Nursing_Lab_System_User_Manual.docx` / `manual/Nursing_Lab_System_User_Manual_Deluxe.docx`
- **โฟลเดอร์ [`system_flow/`](file:///d:/LAB-system/system_flow)**:
  - `system_flow/NSS_Lab_System_Flow_Architecture.docx`
  - `system_flow/preview_executive_dashboard.html` / `system_flow/preview_new_features.html`

