# Graph Report - admin_only_menu  (2026-12-17)

## Corpus Check
- 387 files · ~1,040,974 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2401 nodes · 7089 edges · 103 communities (89 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `90c60fb9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- course-consumable-memo-docx.ts
- invalidateCache
- generate-dip-copyright-pdf.mjs
- @prisma/client
- chatbot-engine.ts
- build-student-manual-v214.mjs
- date-time-utils.ts
- getSessionFromRequest
- session.ts
- Diagram
- capture-student-manual-v214.mjs
- analyze
- generate_student_manual_docx_pdf.py
- lucide-react
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- app/page.tsx
- google-drive.ts
- ProcurementRoundWorkspace.tsx
- dependencies
- chatbot-tools.ts
- react
- ebooks/page.tsx
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- broadcast/route.ts
- render_system_flow.js
- notifyRoles
- compilerOptions
- enrollments/route.ts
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
- chatbot/route.ts
- auth-security.ts
- generate-student-flowcharts-v214.mjs
- rooms/page.tsx
- procurement-server.ts
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- react
- capture_with_demo.js
- consumable-memo-config/route.ts
- NotificationBell.tsx
- build_student_ui_mockups.js
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- execute_brand_model_fix.js
- ChatMarkdown.tsx
- capture_realistic_overview.js
- borrow/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- generate_step_by_step_visual_guide.js
- vercel.json
- sync_master_excel_from_db.js
- auth-context.tsx
- tailwindcss
- feedback/page.tsx
- sync_master_excel_images.js
- ThaiDatePicker.tsx
- ref_path
- course-subgroup-utils.ts
- _decompress_limited
- bcryptjs
- google-auth-library
- engines
- jspdf
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- @prisma/adapter-pg
- prisma@^6.4.1

## God Nodes (most connected - your core abstractions)
1. `next` - 187 edges
2. `prisma` - 140 edges
3. `react` - 119 edges
4. `lucide-react` - 113 edges
5. `formatUserName()` - 112 edges
6. `invalidateCache()` - 111 edges
7. `useAuth()` - 109 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/storage/locations/[id]/assign/route.ts → src/lib/cache.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (103 total, 14 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (21): next, GET(), POST(), GET(), extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST() (+13 more)

### Community 1 - "escapeHtml"
Cohesion: 0.06
Nodes (56): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), ConsumableDetailModal() (+48 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+27 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "course-consumable-memo-docx.ts"
Cohesion: 0.14
Nodes (34): CourseConsumableMemoModal(), CourseConsumableMemoModalProps, EditorTab, formatStaffParenName(), makeTermKey(), StaffOption, TermKeyOption, MemoUrgencyLevel (+26 more)

### Community 7 - "invalidateCache"
Cohesion: 0.08
Nodes (39): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+31 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.22
Nodes (25): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), ACADEMIC_TERM_OPTIONS, AcademicTermOption (+17 more)

### Community 13 - "getSessionFromRequest"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (50): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+42 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (23): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+15 more)

### Community 17 - "analyze"
Cohesion: 0.24
Nodes (9): analyze(), digest(), _escape_markdown(), _escape_table(), load_blocks(), main(), _read_bounded(), shape_family() (+1 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "lucide-react"
Cohesion: 0.10
Nodes (29): lucide-react, AdminConsolePage(), AdminSandboxHubPage(), BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), CartItem, PosPage() (+21 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.14
Nodes (26): dynamic, MODELS, POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain() (+18 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "app/page.tsx"
Cohesion: 0.27
Nodes (7): recharts, CourseBudgetDonut(), CourseBudgetDonutProps, CATEGORY_COLORS, DashboardCharts(), DashboardChartsProps, resolvePeriodFromInfo()

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.13
Nodes (36): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+28 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+17 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 28 - "react"
Cohesion: 0.11
Nodes (27): xlsx, AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, ActivityLogItem, AuditLogsPage(), CoursesPage() (+19 more)

### Community 29 - "ebooks/page.tsx"
Cohesion: 0.15
Nodes (17): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+9 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.18
Nodes (27): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+19 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.15
Nodes (26): MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps (+18 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.13
Nodes (50): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), ProcurementPreviewModalProps, formatDigits(), toArabicDigits(), toThaiDigits(), analyzeVendorInvoiceDates() (+42 more)

### Community 33 - "broadcast/route.ts"
Cohesion: 0.36
Nodes (6): GET(), POST(), PUT(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifyRoles"
Cohesion: 0.11
Nodes (47): POST(), POST(), POST(), POST(), POST(), PUT(), POST(), POST() (+39 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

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
Nodes (36): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+28 more)

### Community 43 - "formatUserName"
Cohesion: 0.09
Nodes (47): POST(), ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, DashboardPage(), RequisitionsPage(), BorrowSlipVerificationPage() (+39 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.11
Nodes (30): metadata, RootLayout(), viewport, AppLauncherModal(), AppLauncherModalProps, AppLayout(), AppLayoutContent(), Navbar() (+22 more)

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
Cohesion: 0.11
Nodes (27): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+19 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot/route.ts"
Cohesion: 0.27
Nodes (8): GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor(), AiCopilotConfigData

### Community 56 - "auth-security.ts"
Cohesion: 0.17
Nodes (14): POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow(), normalizeRole(), POST() (+6 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "rooms/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 59 - "procurement-server.ts"
Cohesion: 0.25
Nodes (12): dynamic, GET(), POST(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor, buildBorrowerSnapshotFromProfile() (+4 more)

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.10
Nodes (29): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), GET() (+21 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "react"
Cohesion: 0.09
Nodes (20): react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, LoginPage(), CabinetStoragePage(), RoomStoragePage() (+12 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "consumable-memo-config/route.ts"
Cohesion: 0.43
Nodes (7): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), requireAdminActor(), sanitizeConfig(), DEFAULT_COURSE_CONSUMABLE_MEMO_CONFIG

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.16
Nodes (20): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+12 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (18): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), MANUAL_DOWNLOADS (+10 more)

### Community 75 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.06
Nodes (22): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+14 more)

### Community 78 - "borrow/[id]/route.ts"
Cohesion: 0.13
Nodes (19): BorrowActionError, PUT(), GET(), DELETE(), PUT(), POST(), ReturnValidationError, POST() (+11 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.06
Nodes (38): calculateHours(), DELETE(), POST(), dynamic, POST(), StockInEntryInput, DELETE(), dynamic (+30 more)

### Community 83 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 86 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 87 - "auth-context.tsx"
Cohesion: 0.12
Nodes (23): BROADCAST_PRESETS, CATEGORIES, NotificationSettingsPage(), NotificationTemplateItem, SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext (+15 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "feedback/page.tsx"
Cohesion: 0.12
Nodes (22): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG (+14 more)

### Community 90 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 91 - "ThaiDatePicker.tsx"
Cohesion: 0.38
Nodes (6): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS

### Community 93 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `invalidateCache`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `lucide-react`, `chatbot-gemini.ts`, `app/page.tsx`, `google-drive.ts`, `ProcurementRoundWorkspace.tsx`, `dependencies`, `react`, `ebooks/page.tsx`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `broadcast/route.ts`, `notifyRoles`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `chatbot/route.ts`, `auth-security.ts`, `rooms/page.tsx`, `procurement-server.ts`, `date-time-utils.ts`, `react`, `consumable-memo-config/route.ts`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `ChatMarkdown.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-context.tsx`, `feedback/page.tsx`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.263) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03949579831932773 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `procurement-server.ts`, `restore-backup.mjs`, `ref_fs`, `execute_brand_model_fix.js`, `borrow/[id]/route.ts`, `logActivity`, `sync_master_excel_from_db.js`, `sync_master_excel_images.js`, `ref_path`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.06494269761974727 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `invalidateCache`, `chatbot-engine.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `google-drive.ts`, `chatbot-tools.ts`, `broadcast/route.ts`, `notifyRoles`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `formatUserName`, `requireActiveActor`, `chatbot/route.ts`, `auth-security.ts`, `procurement-server.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `consumable-memo-config/route.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12311265969802555 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._