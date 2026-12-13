# Graph Report - admin_only_menu  (2026-12-13)

## Corpus Check
- 384 files · ~1,030,653 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2360 nodes · 6932 edges · 110 communities (95 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d91dd545`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- procurement-server.ts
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
- lucide-react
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
- bcryptjs
- maintenance/[id]/route.ts
- generate-student-flowcharts-v214.mjs
- LoadingSpinner
- render_vertical_flowchart.js
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- google-auth-library
- capture_with_demo.js
- reorder_sim_and_fms.js
- NotificationBell.tsx
- sync_master_excel_from_db.js
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- layout.tsx
- ChatMarkdown.tsx
- capture_realistic_overview.js
- borrow/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- auth-security.ts
- vercel.json
- AppLayout.tsx
- auth-context.tsx
- tailwindcss
- feedback/page.tsx
- platform-integrity.ts
- ProcurementPreviewModal.tsx
- items/bulk/route.ts
- audit_all_missing_images.js
- course-subgroup-utils.ts
- user-utils.ts
- ebooks/page.tsx
- room-bookings/route.ts
- feedback/route.ts
- capture_student_main_dashboard.js
- pos/page.tsx
- engines
- room-schedules/route.ts
- storage/[code]/page.tsx
- _logical_statements
- @prisma/adapter-pg
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- react-dom
- prisma@^6.4.1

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
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (110 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (54): html5-qrcode, qrcode, AirConditioningPage(), GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage() (+46 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.13
Nodes (33): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+25 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "procurement-server.ts"
Cohesion: 0.29
Nodes (10): dynamic, POST(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor, buildBorrowerSnapshotFromProfile(), generateNextRoundCode() (+2 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (43): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+35 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.03
Nodes (30): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, fs (+22 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.10
Nodes (42): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+34 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.15
Nodes (36): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS, DashboardCharts() (+28 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.13
Nodes (36): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+28 more)

### Community 14 - "session.ts"
Cohesion: 0.09
Nodes (37): GET(), POST(), POST(), POST(), POST(), POST(), dynamic, GET() (+29 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (23): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+15 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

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
Cohesion: 0.11
Nodes (31): dynamic, MODELS, POST(), POST(), GET(), isAdminWriteTool(), buildDailyBriefing(), UserScopedSystemContext (+23 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "lucide-react"
Cohesion: 0.10
Nodes (23): lucide-react, AdminErrorProps, BorrowPage(), DispenseCenterPage(), QueueItem, GlobalErrorProps, LoginPage(), BorrowSlipVerificationPage() (+15 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0 (+17 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.22
Nodes (12): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission(), executeChatbotTool() (+4 more)

### Community 28 - "react"
Cohesion: 0.15
Nodes (18): react, xlsx, formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, ActivityLogItem, AuditLogsPage(), ExecutiveDashboardPage() (+10 more)

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.38
Nodes (6): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.17
Nodes (28): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), MaintenanceAttachmentViewerModalProps (+20 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (29): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModal(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce() (+21 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.16
Nodes (43): formatDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable() (+35 more)

### Community 33 - "notifications.ts"
Cohesion: 0.13
Nodes (25): GET(), POST(), PUT(), POST(), POST(), GET(), POST(), getRenderedNotification() (+17 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifyRoles"
Cohesion: 0.28
Nodes (21): POST(), POST(), POST(), PUT(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, MinimalUserRoleInfo (+13 more)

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
Nodes (37): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+29 more)

### Community 43 - "formatUserName"
Cohesion: 0.14
Nodes (29): BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), UniversalVerificationPage(), CourseSubGroupSelector() (+21 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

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

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "LoadingSpinner"
Cohesion: 0.13
Nodes (19): AdminConsolePage(), AdminSandboxHubPage(), ApprovalsPage(), BROADCAST_PRESETS, CATEGORIES, NotificationSettingsPage(), NotificationTemplateItem, StockInPage() (+11 more)

### Community 59 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.27
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.14
Nodes (21): GET(), GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET() (+13 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.28
Nodes (13): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), generateQrCodeDataUrl(), sendApprovalNotificationWithQrEmail() (+5 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (18): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), MANUAL_DOWNLOADS (+10 more)

### Community 75 - "layout.tsx"
Cohesion: 0.20
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.06
Nodes (22): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+14 more)

### Community 78 - "borrow/[id]/route.ts"
Cohesion: 0.34
Nodes (7): BorrowActionError, PUT(), PUT(), allocateAndCheckoutEquipmentItem(), DispenseActionError, dispenseConsumableItemFifo(), generateUniqueRequestNumber()

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.07
Nodes (30): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), POST(), DELETE() (+22 more)

### Community 83 - "auth-security.ts"
Cohesion: 0.18
Nodes (16): POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow(), normalizeRole() (+8 more)

### Community 86 - "AppLayout.tsx"
Cohesion: 0.17
Nodes (14): PublicConsumablePage(), SessionActivityWatcher(), ThemeToggle(), ThemeToggleProps, AppLayout(), AppLayoutContent(), Navbar(), NavbarProps (+6 more)

### Community 87 - "auth-context.tsx"
Cohesion: 0.17
Nodes (18): SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive(), IDLE_TIMEOUT_MS (+10 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "feedback/page.tsx"
Cohesion: 0.12
Nodes (22): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG (+14 more)

### Community 90 - "platform-integrity.ts"
Cohesion: 0.15
Nodes (18): checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps, computeIntegrityDigest(), DIGEST_REGISTRY, INTEGRITY_ERROR_CODE, IntegrityCheckResult (+10 more)

### Community 91 - "ProcurementPreviewModal.tsx"
Cohesion: 0.33
Nodes (8): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), ProcurementPreviewModalProps, escapeXmlText(), generateStep2Kong006DocxBlob(), ProcurementPreviewType, ProcurementRoundDTO

### Community 92 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 95 - "user-utils.ts"
Cohesion: 0.17
Nodes (16): exceljs, CoursesPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText() (+8 more)

### Community 96 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 97 - "room-bookings/route.ts"
Cohesion: 0.25
Nodes (9): BatchRoomBookingError, BatchSlotItem, ConflictedSlotItem, POST(), POST(), RoomBookingError, DATE_YYYY_MM_DD_REGEX, isTimeRangeOverlapping() (+1 more)

### Community 98 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 99 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 100 - "pos/page.tsx"
Cohesion: 0.32
Nodes (4): CartItem, PosPage(), PosReceiptModal(), PosReceiptModalProps

### Community 102 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 103 - "storage/[code]/page.tsx"
Cohesion: 0.47
Nodes (4): CabinetStoragePage(), MobileCabinetAuditModal(), MobileCabinetAuditModalProps, REASON_OPTIONS

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `procurement-server.ts`, `invalidateCache`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `app/page.tsx`, `chatbot-gemini.ts`, `lucide-react`, `google-drive.ts`, `dependencies`, `react`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `maintenance/[id]/route.ts`, `LoadingSpinner`, `date-time-utils.ts`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `layout.tsx`, `ChatMarkdown.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `AppLayout.tsx`, `auth-context.tsx`, `feedback/page.tsx`, `platform-integrity.ts`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `user-utils.ts`, `ebooks/page.tsx`, `room-bookings/route.ts`, `feedback/route.ts`, `pos/page.tsx`, `room-schedules/route.ts`, `storage/[code]/page.tsx`?**
  _High betweenness centrality (0.250) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04350877192982456 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `procurement-server.ts`, `ref_path`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `ref_fs`, `borrow/[id]/route.ts`, `audit_all_missing_images.js`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0694579681921454 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `chatbot.ts`, `procurement-server.ts`, `invalidateCache`, `chatbot-engine.ts`, `date-time-utils.ts`, `session.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `chatbot-tools.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `maintenance/[id]/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `room-bookings/route.ts`, `feedback/route.ts`, `room-schedules/route.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1329268292682927 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07811447811447811 - nodes in this community are weakly interconnected._