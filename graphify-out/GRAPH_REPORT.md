# Graph Report - admin_only_menu  (2026-12-14)

## Corpus Check
- 387 files · ~1,040,712 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2401 nodes · 7088 edges · 107 communities (93 shown, 14 thin omitted)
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
- react
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- app/page.tsx
- google-drive.ts
- reorder_sim_and_fms.js
- dependencies
- chatbot-tools.ts
- react
- ebooks/page.tsx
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
- chatbot/route.ts
- AppLayout.tsx
- generate-student-flowcharts-v214.mjs
- LoadingSpinner
- ViewerModeGuard.tsx
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- ThemeToggle
- capture_with_demo.js
- consumable-memo-config/route.ts
- NotificationBell.tsx
- memo-config/route.ts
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
- generate_step_by_step_visual_guide.js
- vercel.json
- capture_realistic_overview.js
- auth-context.tsx
- tailwindcss
- feedback/page.tsx
- platform-integrity.ts
- storage/[code]/page.tsx
- items/bulk/route.ts
- ref_path
- course-subgroup-utils.ts
- _decompress_limited
- PracticeHoursSummary.tsx
- GoogleDriveSetupModal.tsx
- bcryptjs
- google-auth-library
- practice/page.tsx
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
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminFeedbackPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/auth-context.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (107 total, 14 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (11): dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig, getConnectionString() (+3 more)

### Community 1 - "escapeHtml"
Cohesion: 0.09
Nodes (42): qrcode, InventoryPage(), RepackPage(), TableLoadingRow(), ConsumableDetailModal(), AssetQrModal(), AssetQrModalProps, BatchAssetStickerModal() (+34 more)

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
Nodes (31): CourseConsumableMemoModal(), CourseConsumableMemoModalProps, EditorTab, formatStaffParenName(), makeTermKey(), StaffOption, TermKeyOption, cleanAcSingleSpace() (+23 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (44): next, POST(), POST(), PUT(), GET(), GET(), POST(), DELETE() (+36 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (37): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+29 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.23
Nodes (26): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), ACADEMIC_TERM_OPTIONS, AcademicTermOption (+18 more)

### Community 13 - "getSessionFromRequest"
Cohesion: 0.18
Nodes (17): GET(), GET(), DELETE(), dynamic, PUT(), dynamic, PUT(), dynamic (+9 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (54): POST(), POST(), POST(), POST(), POST(), POST(), POST(), dynamic (+46 more)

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

### Community 19 - "react"
Cohesion: 0.12
Nodes (23): lucide-react, react, AdminErrorProps, GlobalErrorProps, PracticeKitsPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory() (+15 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.16
Nodes (23): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+15 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "app/page.tsx"
Cohesion: 0.17
Nodes (14): recharts, DashboardPage(), CalendarActivity, classifyActivityType(), getRoomCategory(), MasterRoomCalendar(), MasterRoomCalendarProps, RoomCategory (+6 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+17 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.18
Nodes (16): handleGeneralInquiry(), runFallbackKnowledge(), answerDateTimeAndGeneralQuery(), KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides() (+8 more)

### Community 28 - "react"
Cohesion: 0.10
Nodes (28): xlsx, AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, ActivityLogItem, AuditLogsPage() (+20 more)

### Community 29 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (28): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader() (+20 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.06
Nodes (105): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, dynamic, GET(), POST(), parseIsoYmd() (+97 more)

### Community 33 - "notifications.ts"
Cohesion: 0.13
Nodes (23): GET(), POST(), PUT(), POST(), GET(), ApprovalScopeType, getRenderedNotification(), interpolateVariables() (+15 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifyRoles"
Cohesion: 0.15
Nodes (33): GET(), POST(), POST(), POST(), POST(), PUT(), POST(), POST() (+25 more)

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
Cohesion: 0.11
Nodes (29): AcMemoModal(), AcMemoModalProps, EditorTab, PeriodMode, QUARTERS, AcMemoHtmlOptions, AcMemoRenderParams, acThaiVisualLen() (+21 more)

### Community 43 - "formatUserName"
Cohesion: 0.11
Nodes (41): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), SchedulePage(), BorrowSlipVerificationPage(), UniversalVerificationPage() (+33 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.22
Nodes (17): AppLauncherModal(), AppLauncherModalProps, NavbarProps, SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+9 more)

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
Cohesion: 0.08
Nodes (34): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+26 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot/route.ts"
Cohesion: 0.31
Nodes (7): GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor()

### Community 56 - "AppLayout.tsx"
Cohesion: 0.22
Nodes (10): AppLayout(), AppLayoutContent(), Navbar(), PlatformCopyrightFooter(), Sidebar(), getModuleTheme(), MODULE_THEMES, ModuleTheme (+2 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "LoadingSpinner"
Cohesion: 0.12
Nodes (17): AdminConsolePage(), BorrowRequestContent(), BorrowRequestPage(), PracticeBookingContent(), PracticeBookingPage(), BROADCAST_PRESETS, CATEGORIES, NotificationSettingsPage() (+9 more)

### Community 59 - "ViewerModeGuard.tsx"
Cohesion: 0.24
Nodes (10): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), FetchAfterHook, FetchBeforeHook, FetchInterceptor, FetchRegistryState (+2 more)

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
Cohesion: 0.10
Nodes (28): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), CORS_HEADERS (+20 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "ThemeToggle"
Cohesion: 0.25
Nodes (7): PublicConsumablePage(), ThemeToggle(), ThemeToggleProps, Theme, ThemeContext, ThemeContextType, useTheme()

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "consumable-memo-config/route.ts"
Cohesion: 0.33
Nodes (9): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), requireAdminActor(), sanitizeConfig(), MemoUrgencyLevel, CourseConsumableMemoConfig (+1 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "memo-config/route.ts"
Cohesion: 0.43
Nodes (6): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoConfig

### Community 70 - "ref_fs"
Cohesion: 0.07
Nodes (18): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+10 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (18): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), MANUAL_DOWNLOADS (+10 more)

### Community 75 - "ebooks/page.tsx"
Cohesion: 0.15
Nodes (12): POST(), dynamic, metadata, RootLayout(), viewport, LoginPage(), PwaInstallPrompt(), PwaRegister() (+4 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.07
Nodes (21): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+13 more)

### Community 78 - "borrow/[id]/route.ts"
Cohesion: 0.19
Nodes (12): BorrowActionError, PUT(), PUT(), POST(), PUT(), ALL_APPROVAL_SCOPES, canUserApprove(), SCOPE_LABELS (+4 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.06
Nodes (40): calculateHours(), DELETE(), POST(), dynamic, POST(), StockInEntryInput, DELETE(), dynamic (+32 more)

### Community 83 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 86 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 87 - "auth-context.tsx"
Cohesion: 0.16
Nodes (19): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive() (+11 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "feedback/page.tsx"
Cohesion: 0.21
Nodes (12): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext, PostActionFeedbackModal() (+4 more)

### Community 90 - "platform-integrity.ts"
Cohesion: 0.33
Nodes (9): checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps, computeIntegrityDigest(), DIGEST_REGISTRY, IntegrityCheckResult, verifyOwnerToken() (+1 more)

### Community 91 - "storage/[code]/page.tsx"
Cohesion: 0.47
Nodes (4): CabinetStoragePage(), MobileCabinetAuditModal(), MobileCabinetAuditModalProps, REASON_OPTIONS

### Community 92 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 93 - "ref_path"
Cohesion: 0.08
Nodes (17): allFiles, getFiles(), results, fs, path, prisma, { PrismaClient }, xlsx (+9 more)

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 96 - "PracticeHoursSummary.tsx"
Cohesion: 0.47
Nodes (5): normalizeInstructorKey(), PracticeHoursSummary(), PracticeHoursSummaryProps, renderAttendanceOriginBadges(), AcademicTermInfo

### Community 97 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 100 - "practice/page.tsx"
Cohesion: 0.17
Nodes (18): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), PosReceiptModalProps (+10 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `invalidateCache` to `next`, `escapeHtml`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `react`, `app/page.tsx`, `google-drive.ts`, `dependencies`, `react`, `ebooks/page.tsx`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `procurement-docx.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `chatbot/route.ts`, `AppLayout.tsx`, `LoadingSpinner`, `date-time-utils.ts`, `ThemeToggle`, `consumable-memo-config/route.ts`, `NotificationBell.tsx`, `memo-config/route.ts`, `quick-action/route.ts`, `help/page.tsx`, `ebooks/page.tsx`, `ChatMarkdown.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `auth-context.tsx`, `feedback/page.tsx`, `storage/[code]/page.tsx`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `practice/page.tsx`?**
  _High betweenness centrality (0.263) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03943661971830986 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `reorder_sim_and_fms.js`, `dependencies`, `procurement-docx.ts`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `borrow/[id]/route.ts`, `logActivity`, `ref_path`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.08725542041248018 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `executive/stats/route.ts`, `invalidateCache`, `chatbot-engine.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `google-drive.ts`, `chatbot-tools.ts`, `procurement-docx.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `requireActiveActor`, `chatbot/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `consumable-memo-config/route.ts`, `memo-config/route.ts`, `quick-action/route.ts`, `ebooks/page.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `practice/page.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12427409988385599 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._