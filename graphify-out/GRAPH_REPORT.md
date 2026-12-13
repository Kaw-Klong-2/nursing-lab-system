# Graph Report - LAB-system  (2026-12-13)

## Corpus Check
- 363 files · ~990,594 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2201 nodes · 6338 edges · 103 communities (85 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `66b1f1fc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- ebooks/page.tsx
- chatbot.ts
- drawio_extract.py
- LoadingSpinner
- logActivity
- ku-drive.ts
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- academicTerm.ts
- ac-memo-docx.ts
- session.ts
- Diagram
- notifications.ts
- analyze
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- requisitions/page.tsx
- google-drive.ts
- auth-context.tsx
- dependencies
- react
- formatUserName
- build-student-manual-v214.mjs
- maintenance/page.tsx
- maintenance-attachments.ts
- invalidateCache
- AppLayout.tsx
- render_system_flow.js
- generate-dip-copyright-pdf.mjs
- compilerOptions
- notifications.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- executive/page.tsx
- version-bump.mjs
- Sidebar.tsx
- capture_student_main_dashboard.js
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- chatbot/route.ts
- update_riester_omron.js
- seed.js
- generate-student-summary-flow-v214.mjs
- maintenance/[id]/route.ts
- layout.tsx
- quick-action/route.ts
- capture_real_system_steps.js
- build_clean_system_flow.js
- render_vertical_flowchart.js
- restore-backup.mjs
- verify-integrity.mjs
- build_student_manual_assets.js
- date-time-utils.ts
- capture_with_demo.js
- reorder_sim_and_fms.js
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- borrow/[id]/route.ts
- check_drive_meta.js
- _decompress_limited
- ref_path
- PostActionFeedbackModal.tsx
- Cdp
- capture_realistic_overview.js
- cleanup_demo_data.js
- @opennextjs/cloudflare
- jspdf
- GoogleDriveSetupModal.tsx
- postcss.config.mjs
- @prisma/adapter-pg
- vercel.json
- list_consumables.js
- seed_august_ac_logs.js
- tailwindcss
- engines
- practice/page.tsx
- sync_master_excel_from_db.js
- upload/route.ts
- bcryptjs
- seed_september_ac_logs.js
- tailwind-merge@^3.0.1
- sync_master_excel_images.js
- @types/qrcode@^1.5.6
- items/bulk/route.ts
- wrangler@^4.151.1
- capture-student-manual-v214.mjs
- generate-student-flowcharts-v214.mjs
- help/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 176 edges
2. `prisma` - 130 edges
3. `react` - 111 edges
4. `invalidateCache()` - 109 edges
5. `useAuth()` - 107 edges
6. `formatUserName()` - 107 edges
7. `lucide-react` - 105 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 73 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/auth-context.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (103 total, 18 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (22): next, GET(), DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST() (+14 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.11
Nodes (35): qrcode, InventoryPage(), RepackPage(), ReportsPage(), TableLoadingRow(), PosReceiptModal(), PosReceiptModalProps, AssetQrModal() (+27 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.13
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow() (+27 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "LoadingSpinner"
Cohesion: 0.11
Nodes (21): xlsx, AdminFeedbackPage(), AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+13 more)

### Community 7 - "logActivity"
Cohesion: 0.07
Nodes (29): calculateHours(), DELETE(), POST(), DELETE(), PUT(), GET(), POST(), DELETE() (+21 more)

### Community 8 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (23): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+15 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.10
Nodes (44): appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow(), handleApprovalFlow() (+36 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.11
Nodes (45): exceljs, DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage() (+37 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (59): POST(), POST(), POST(), POST(), POST(), POST(), dynamic, GET() (+51 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "notifications.ts"
Cohesion: 0.15
Nodes (21): GET(), POST(), PUT(), POST(), GET(), getRenderedNotification(), createMultipleNotifications(), CreateNotificationParams (+13 more)

### Community 17 - "analyze"
Cohesion: 0.24
Nodes (9): analyze(), digest(), _escape_markdown(), _escape_table(), load_blocks(), main(), _read_bounded(), shape_family() (+1 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.13
Nodes (20): DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage() (+12 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.13
Nodes (29): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), isAdminWriteTool(), makeActionId(), normalizeRoomToken(), proposeAdminAction() (+21 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "requisitions/page.tsx"
Cohesion: 0.18
Nodes (18): BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupSelector(), CourseSubGroupSelectorProps (+10 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.14
Nodes (31): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+23 more)

### Community 25 - "auth-context.tsx"
Cohesion: 0.25
Nodes (14): AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive(), isDefaultAdminUser(), safeLocalGet(), safeLocalRemove() (+6 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+18 more)

### Community 27 - "react"
Cohesion: 0.10
Nodes (24): lucide-react, react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, CabinetStoragePage(), RoomStoragePage() (+16 more)

### Community 28 - "formatUserName"
Cohesion: 0.08
Nodes (38): POST(), ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, LoginPage(), BorrowSlipVerificationPage(), UniversalVerificationPage() (+30 more)

### Community 29 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (28): MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal() (+20 more)

### Community 32 - "invalidateCache"
Cohesion: 0.06
Nodes (46): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+38 more)

### Community 33 - "AppLayout.tsx"
Cohesion: 0.17
Nodes (13): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AppLayout(), AppLayoutContent(), Navbar(), NavbarProps, IDLE_TIMEOUT_MS (+5 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "notifications.ts"
Cohesion: 0.14
Nodes (36): POST(), POST(), POST(), dynamic, POST(), POST(), POST(), PUT() (+28 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.07
Nodes (37): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER (+29 more)

### Community 39 - "scripts"
Cohesion: 0.08
Nodes (25): scripts, build, build:cf, db:secure, dev, graphify, graphify:build, graphify:explain (+17 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (21): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+13 more)

### Community 42 - "executive/page.tsx"
Cohesion: 0.19
Nodes (11): recharts, CoursesPage(), ExecutiveDashboardPage(), CourseBreakdownModal(), CourseBreakdownModalProps, ChartMotionCard(), ChartMotionCardProps, CabinetQrPrintModalProps (+3 more)

### Community 43 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

### Community 45 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 46 - "generate_consumables_excel.js"
Cohesion: 0.27
Nodes (9): formatISODate(), formatThaiDate(), fs, generateExcel(), path, prisma, { PrismaClient }, setWorksheetColumnWidths() (+1 more)

### Community 47 - "import_consumables.js"
Cohesion: 0.27
Nodes (9): extractItemFromRow(), fs, main(), normalizeItemType(), parseSafeDate(), path, prisma, { PrismaClient } (+1 more)

### Community 48 - "graphify.mjs"
Cohesion: 0.22
Nodes (4): args, __dirname, result, rootDir

### Community 49 - "devDependencies"
Cohesion: 0.10
Nodes (25): author, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1 (+17 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "chatbot/route.ts"
Cohesion: 0.19
Nodes (16): GET(), PUT(), POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing() (+8 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "generate-student-summary-flow-v214.mjs"
Cohesion: 0.16
Nodes (12): BROWSER_PATH, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath, PUBLIC_IMG_DIR (+4 more)

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 57 - "layout.tsx"
Cohesion: 0.20
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 58 - "quick-action/route.ts"
Cohesion: 0.19
Nodes (18): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+10 more)

### Community 59 - "capture_real_system_steps.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, path, puppeteer, studentUser

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "date-time-utils.ts"
Cohesion: 0.11
Nodes (28): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), CORS_HEADERS (+20 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+17 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, fs, path, prisma, { PrismaClient }, xlsx, diecutBase64, shadowBase64 (+3 more)

### Community 71 - "borrow/[id]/route.ts"
Cohesion: 0.13
Nodes (19): GET(), BorrowActionError, PUT(), GET(), PUT(), PUT(), POST(), PUT() (+11 more)

### Community 74 - "ref_path"
Cohesion: 0.14
Nodes (10): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+2 more)

### Community 75 - "PostActionFeedbackModal.tsx"
Cohesion: 0.12
Nodes (21): FeedbackRecord, FeedbackSummary, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction() (+13 more)

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, mockBorrowData (+9 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 90 - "practice/page.tsx"
Cohesion: 0.21
Nodes (16): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), QrScannerModal(), startScanner() (+8 more)

### Community 91 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 96 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 98 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 1171 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (23): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+15 more)

### Community 1286 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 1911 - "help/page.tsx"
Cohesion: 0.14
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ebooks/page.tsx`, `chatbot.ts`, `LoadingSpinner`, `logActivity`, `ku-drive.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `notifications.ts`, `app/page.tsx`, `requisitions/page.tsx`, `google-drive.ts`, `auth-context.tsx`, `dependencies`, `react`, `formatUserName`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `invalidateCache`, `AppLayout.tsx`, `notifications.ts`, `BorrowCatalogBrowser.tsx`, `executive/page.tsx`, `Sidebar.tsx`, `devDependencies`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `layout.tsx`, `quick-action/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `PostActionFeedbackModal.tsx`, `practice/page.tsx`, `upload/route.ts`, `items/bulk/route.ts`, `help/page.tsx`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03956043956043956 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `course-subgroup-utils.ts`, `capture-student-manual-v214.mjs`, `dependencies`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `reorder_sim_and_fms.js`, `ref_fs`, `borrow/[id]/route.ts`, `cleanup_demo_data.js`, `list_consumables.js`, `seed_august_ac_logs.js`, `sync_master_excel_from_db.js`, `seed_september_ac_logs.js`, `sync_master_excel_images.js`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10885341074020319 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `executive/stats/route.ts`, `logActivity`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `notifications.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `invalidateCache`, `notifications.ts`, `chatbot-sql-engine.ts`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `quick-action/route.ts`, `date-time-utils.ts`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `practice/page.tsx`, `upload/route.ts`, `items/bulk/route.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1273532668881506 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._