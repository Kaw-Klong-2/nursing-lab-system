# Graph Report - LAB-system  (2026-12-14)

## Corpus Check
- 384 files · ~1,031,059 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2364 nodes · 6942 edges · 106 communities (91 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1bbb9274`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- maintenance-records.ts
- invalidateCache
- generate-dip-copyright-pdf.mjs
- @prisma/client
- chatbot-engine.ts
- build-student-manual-v214.mjs
- date-time-utils.ts
- ProcurementRoundWorkspace.tsx
- session.ts
- Diagram
- capture-student-manual-v214.mjs
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- react
- google-drive.ts
- ref_path
- dependencies
- chatbot-tools.ts
- react
- ThaiDatePicker.tsx
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- notifications.ts
- render_system_flow.js
- notifyRoles
- compilerOptions
- getSessionFromRequest
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- ac-memo-docx.ts
- formatUserName
- Sidebar.tsx
- capture-student-manual-v214.mjs
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- requireActiveActor
- update_riester_omron.js
- seed.js
- ebooks/page.tsx
- app/page.tsx
- generate-student-flowcharts-v214.mjs
- LoadingSpinner
- parse-service-record/route.ts
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- version-bump.mjs
- capture_with_demo.js
- reminders/route.ts
- NotificationBell.tsx
- _logical_statements
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- ebooks/page.tsx
- ChatMarkdown.tsx
- capture_realistic_overview.js
- borrow/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- auth-security.ts
- vercel.json
- capture_realistic_overview.js
- auth-context.tsx
- tailwindcss
- feedback/page.tsx
- update_ai_and_sti_items.js
- bcryptjs
- items/bulk/route.ts
- execute_brand_model_fix.js
- course-subgroup-utils.ts
- jspdf
- update_equipment_suppliers.js
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- capture_student_main_dashboard.js
- pos/page.tsx
- engines
- room-schedules/route.ts
- @prisma/adapter-pg
- update_specific_images.js
- @types/qrcode@^1.5.6

## God Nodes (most connected - your core abstractions)
1. `next` - 186 edges
2. `prisma` - 139 edges
3. `react` - 118 edges
4. `lucide-react` - 112 edges
5. `invalidateCache()` - 111 edges
6. `useAuth()` - 109 edges
7. `formatUserName()` - 109 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (106 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "escapeHtml"
Cohesion: 0.07
Nodes (54): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), TableLoadingRow() (+46 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (36): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+28 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "maintenance-records.ts"
Cohesion: 0.18
Nodes (21): dynamic, PUT(), dynamic, GET(), POST(), ServiceRecordFormModal(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+13 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (45): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+37 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (33): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+25 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (39): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+31 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.18
Nodes (32): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey() (+24 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.12
Nodes (39): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+31 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (51): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+43 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (14): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+6 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.12
Nodes (27): dynamic, MODELS, POST(), POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain() (+19 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "react"
Cohesion: 0.11
Nodes (20): lucide-react, react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, MaintenanceReportContent(), MaintenanceReportPage() (+12 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.17
Nodes (27): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, base64UrlEncode(), buildSafeDriveFileName() (+19 more)

### Community 25 - "ref_path"
Cohesion: 0.10
Nodes (15): allFiles, getFiles(), results, fs, path, wranglerPath, fs, path (+7 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+18 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.21
Nodes (13): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+5 more)

### Community 28 - "react"
Cohesion: 0.10
Nodes (29): exceljs, xlsx, AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, ActivityLogItem, AuditLogsPage() (+21 more)

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.26
Nodes (17): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+9 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (24): compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, GoogleDriveUploadInput (+16 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.14
Nodes (48): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), formatDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable() (+40 more)

### Community 33 - "notifications.ts"
Cohesion: 0.11
Nodes (26): GET(), POST(), PUT(), POST(), POST(), GET(), ALL_APPROVAL_SCOPES, ApprovalScopeType (+18 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifyRoles"
Cohesion: 0.30
Nodes (19): POST(), POST(), POST(), POST(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, MinimalUserRoleInfo (+11 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "getSessionFromRequest"
Cohesion: 0.15
Nodes (16): GET(), DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), PATCH(), GET() (+8 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 39 - "scripts"
Cohesion: 0.08
Nodes (25): scripts, build, build:cf, db:secure, dev, graphify, graphify:build, graphify:explain (+17 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (21): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+13 more)

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.09
Nodes (38): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+30 more)

### Community 43 - "formatUserName"
Cohesion: 0.11
Nodes (38): BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), BulkAllocationReturnModal(), NewAllocationModal() (+30 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.14
Nodes (23): AppLauncherModal(), AppLauncherModalProps, Navbar(), NavbarProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry (+15 more)

### Community 45 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (23): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+15 more)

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

### Community 52 - "requireActiveActor"
Cohesion: 0.07
Nodes (43): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+35 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 56 - "app/page.tsx"
Cohesion: 0.31
Nodes (7): DashboardPage(), CourseBudgetDonut(), CourseBudgetDonutProps, CATEGORY_COLORS, DashboardCharts(), DashboardChartsProps, resolvePeriodFromInfo()

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "LoadingSpinner"
Cohesion: 0.11
Nodes (21): recharts, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), ApprovalsPage(), BROADCAST_PRESETS (+13 more)

### Community 59 - "parse-service-record/route.ts"
Cohesion: 0.38
Nodes (6): ALLOWED_PARSE_MIMES, dynamic, normalizeDateToIso(), PARSE_MODELS, POST(), scoreAssetMatch()

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.24
Nodes (13): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeAcPurpose(), normalizeRoomToken(), proposeAdminAction() (+5 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.12
Nodes (26): GET(), GET(), dynamic, POST(), GET(), parseDateAsUtcMidnight(), POST(), BatchRoomBookingError (+18 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 70 - "ref_fs"
Cohesion: 0.07
Nodes (16): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+8 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

### Community 75 - "ebooks/page.tsx"
Cohesion: 0.17
Nodes (11): dynamic, metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister(), SYSTEM_INFO (+3 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.07
Nodes (21): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+13 more)

### Community 78 - "borrow/[id]/route.ts"
Cohesion: 0.26
Nodes (12): GET(), BorrowActionError, PUT(), PUT(), PUT(), canUserApprove(), parseBangkokDateTime(), allocateAndCheckoutEquipmentItem() (+4 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.08
Nodes (29): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DEFAULT_CONFIG, PUT() (+21 more)

### Community 83 - "auth-security.ts"
Cohesion: 0.16
Nodes (18): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+10 more)

### Community 86 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 87 - "auth-context.tsx"
Cohesion: 0.14
Nodes (21): LoginPage(), SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth() (+13 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "feedback/page.tsx"
Cohesion: 0.11
Nodes (24): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+16 more)

### Community 92 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 93 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.29
Nodes (8): GET(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL

### Community 96 - "update_equipment_suppliers.js"
Cohesion: 0.33
Nodes (4): path, prisma, { PrismaClient }, xlsx

### Community 99 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 100 - "pos/page.tsx"
Cohesion: 0.14
Nodes (14): BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), CartItem, PosPage(), PracticeBookingContent(), PracticeBookingPage(), CourseSubGroupSelector() (+6 more)

### Community 102 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `maintenance-records.ts`, `invalidateCache`, `@prisma/client`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `app/page.tsx`, `chatbot-gemini.ts`, `react`, `google-drive.ts`, `dependencies`, `react`, `maintenance/page.tsx`, `notifications.ts`, `notifyRoles`, `getSessionFromRequest`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `ebooks/page.tsx`, `app/page.tsx`, `LoadingSpinner`, `parse-service-record/route.ts`, `date-time-utils.ts`, `reminders/route.ts`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `ebooks/page.tsx`, `ChatMarkdown.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `auth-context.tsx`, `feedback/page.tsx`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `pos/page.tsx`, `room-schedules/route.ts`?**
  _High betweenness centrality (0.240) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.043403964456596035 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `ref_path`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `borrow/[id]/route.ts`, `update_ai_and_sti_items.js`, `execute_brand_model_fix.js`, `course-subgroup-utils.ts`, `update_equipment_suppliers.js`, `update_specific_images.js`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.06893106893106893 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `maintenance-records.ts`, `invalidateCache`, `@prisma/client`, `chatbot-engine.ts`, `date-time-utils.ts`, `session.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `chatbot-tools.ts`, `notifications.ts`, `notifyRoles`, `getSessionFromRequest`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `parse-service-record/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `reminders/route.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `room-schedules/route.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11960132890365449 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07811447811447811 - nodes in this community are weakly interconnected._