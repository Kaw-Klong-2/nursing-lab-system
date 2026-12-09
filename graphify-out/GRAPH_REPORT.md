# Graph Report - LAB-system  (2026-12-09)

## Corpus Check
- 361 files · ~981,965 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2159 nodes · 6265 edges · 98 communities (90 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0c4c8126`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- platform-integrity.ts
- chatbot.ts
- drawio_extract.py
- useAuth
- invalidateCache
- inventory/page.tsx
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- academicTerm.ts
- ac-memo-docx.ts
- session.ts
- Diagram
- broadcast/route.ts
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- borrow/page.tsx
- google-drive.ts
- lucide-react
- dependencies
- practice/page.tsx
- executive/page.tsx
- build-student-manual-v214.mjs
- maintenance/page.tsx
- maintenance-attachments.ts
- cache.ts
- system-info.ts
- render_system_flow.js
- generate-dip-copyright-pdf.mjs
- compilerOptions
- notifications.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- package.json
- react
- Sidebar.tsx
- token.ts
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- chatbot/route.ts
- update_riester_omron.js
- seed.js
- chatbot-tools.ts
- maintenance/[id]/route.ts
- ebooks/page.tsx
- items/bulk/route.ts
- version-bump.mjs
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- verify-integrity.mjs
- build_student_manual_assets.js
- date-time-utils.ts
- capture_with_demo.js
- capture_student_main_dashboard.js
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- borrow/[id]/route.ts
- check_drive_meta.js
- borrow/page.tsx
- ref_path
- AppLayout.tsx
- feedback/page.tsx
- capture_realistic_overview.js
- auth-context.tsx
- @opennextjs/cloudflare
- upload/route.ts
- feedback/route.ts
- postcss.config.mjs
- layout.tsx
- vercel.json
- test/route.ts
- _logical_statements
- tailwindcss
- ViewerModeGuard.tsx
- generate_step_by_step_visual_guide.js
- execute_brand_model_fix.js
- @types/qrcode@^1.5.6
- ChatMarkdown.tsx
- resend
- capture-student-manual-v214.mjs
- generate-student-flowcharts-v214.mjs
- help/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 176 edges
2. `prisma` - 130 edges
3. `react` - 111 edges
4. `invalidateCache()` - 109 edges
5. `formatUserName()` - 107 edges
6. `useAuth()` - 107 edges
7. `lucide-react` - 105 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 73 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `AppLayoutContent()` --calls--> `SubAppBreadcrumbBar()`  [EXTRACTED]
  src/components/layout/AppLayout.tsx → src/components/layout/SubAppBreadcrumbBar.tsx
- `SubAppBreadcrumbBar()` --calls--> `useAuth()`  [EXTRACTED]
  src/components/layout/SubAppBreadcrumbBar.tsx → src/lib/auth-context.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (98 total, 8 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (13): GET(), dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+5 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.12
Nodes (29): qrcode, RepackPage(), PosReceiptModalProps, AssetQrModalProps, BatchAssetStickerModal(), BatchAssetStickerModalProps, BatchEquipmentAssetUnit, EquipmentItemForBatch (+21 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "platform-integrity.ts"
Cohesion: 0.13
Nodes (21): checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps, computeIntegrityDigest(), DIGEST_REGISTRY, INTEGRITY_ERROR_CODE, IntegrityCheckResult (+13 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.11
Nodes (37): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+29 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "useAuth"
Cohesion: 0.13
Nodes (21): AdminFeedbackPage(), AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+13 more)

### Community 7 - "invalidateCache"
Cohesion: 0.05
Nodes (57): next, calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), GET() (+49 more)

### Community 8 - "inventory/page.tsx"
Cohesion: 0.31
Nodes (7): PublicConsumablePage(), InventoryPage(), TableLoadingRow(), ConsumableDetailModal(), ConsumableDetailModalProps, AssetQrModal(), formatImageUrl()

### Community 9 - "@prisma/client"
Cohesion: 0.03
Nodes (31): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+23 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.13
Nodes (37): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+29 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.17
Nodes (31): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey(), PracticeHoursSummary() (+23 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (50): GET(), POST(), POST(), POST(), POST(), POST(), POST(), POST() (+42 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "broadcast/route.ts"
Cohesion: 0.29
Nodes (7): GET(), POST(), PUT(), POST(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (21): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_callout(), add_chapter_banner(), add_figure() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.16
Nodes (23): POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt() (+15 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.17
Nodes (24): ApprovalsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), StudentDashboard(), StudentDashboardProps, BorrowSlipModal(), BorrowSlipModalProps, RequisitionSlipModal() (+16 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.08
Nodes (52): dynamic, GET(), checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap (+44 more)

### Community 25 - "lucide-react"
Cohesion: 0.17
Nodes (17): BorrowRequestContent(), BorrowRequestPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption, CourseSubGroupSelector(), CourseSubGroupSelectorProps (+9 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+16 more)

### Community 27 - "practice/page.tsx"
Cohesion: 0.18
Nodes (17): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), QrScannerModal() (+9 more)

### Community 28 - "executive/page.tsx"
Cohesion: 0.10
Nodes (30): recharts@^3.10.1, recharts, xlsx, CoursesPage(), ExecutiveDashboardPage(), DashboardPage(), ReportsPage(), CourseBreakdownModal() (+22 more)

### Community 29 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (25): BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy, completePdfThai (+17 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.16
Nodes (29): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), MaintenanceAttachmentUploaderProps (+21 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (26): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal() (+18 more)

### Community 32 - "cache.ts"
Cohesion: 0.20
Nodes (14): GET(), GET(), GET(), GET(), computeConsumableStock(), GET(), GET(), GET() (+6 more)

### Community 33 - "system-info.ts"
Cohesion: 0.27
Nodes (6): dynamic, LoginPage(), SYSTEM_INFO, APP_BUILD_DATE, APP_SUITE_NAME, APP_VERSION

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
Cohesion: 0.13
Nodes (41): executeQuickAction(), POST(), POST(), dynamic, POST(), PUT(), POST(), POST() (+33 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 39 - "scripts"
Cohesion: 0.08
Nodes (24): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+16 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 42 - "package.json"
Cohesion: 0.11
Nodes (18): author, bcryptjs@^3.0.3, jspdf@^4.2.1, @prisma/adapter-pg@^6.19.3, web-push@^3.6.7, wrangler@^4.151.1, description, engines (+10 more)

### Community 43 - "react"
Cohesion: 0.11
Nodes (21): lucide-react, react, AdminErrorProps, GlobalErrorProps, CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps (+13 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

### Community 45 - "token.ts"
Cohesion: 0.29
Nodes (10): GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), generateSignedApprovalToken(), getApprovalSecret(), readEnvVar() (+2 more)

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
Cohesion: 0.11
Nodes (19): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+11 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "chatbot/route.ts"
Cohesion: 0.27
Nodes (11): GET(), PUT(), GET(), POST(), dynamic, POST(), PATCH(), buildDailyBriefing() (+3 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): runFallbackKnowledge(), KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS (+6 more)

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 57 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 58 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 59 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.27
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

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
Cohesion: 0.10
Nodes (33): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), CORS_HEADERS (+25 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 71 - "borrow/[id]/route.ts"
Cohesion: 0.17
Nodes (14): BorrowActionError, PUT(), PUT(), POST(), DELETE(), PUT(), ALL_APPROVAL_SCOPES, ApprovalScopeType (+6 more)

### Community 73 - "borrow/page.tsx"
Cohesion: 0.18
Nodes (14): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+6 more)

### Community 74 - "ref_path"
Cohesion: 0.07
Nodes (20): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+12 more)

### Community 75 - "AppLayout.tsx"
Cohesion: 0.15
Nodes (14): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, detectCompletedAction(), PostActionFeedbackModal(), AppLayoutContent(), Navbar(), NavbarProps (+6 more)

### Community 76 - "feedback/page.tsx"
Cohesion: 0.27
Nodes (9): FeedbackRecord, FeedbackSummary, DEFAULT_CFG, FeedbackConfigState, PendingPromptContext, FEEDBACK_CATEGORY_LABELS, FEEDBACK_QUICK_TAGS, FEEDBACK_ROLE_LABELS (+1 more)

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.07
Nodes (21): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+13 more)

### Community 78 - "auth-context.tsx"
Cohesion: 0.21
Nodes (10): ActivityLogItem, AuditLogsPage(), AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive(), isDefaultAdminUser() (+2 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 83 - "layout.tsx"
Cohesion: 0.31
Nodes (6): metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister()

### Community 86 - "test/route.ts"
Cohesion: 0.43
Nodes (5): POST(), PushNotificationAction, PushPayload, sendPushToMultipleUsers(), sendPushToUser()

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.24
Nodes (10): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), FetchAfterHook, FetchBeforeHook, FetchInterceptor, FetchRegistryState (+2 more)

### Community 90 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 91 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 94 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 1171 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (23): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+15 more)

### Community 1286 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 1911 - "help/page.tsx"
Cohesion: 0.19
Nodes (14): FAQ_CATEGORIES, FaqCategory, StudentHelpCenterPage(), PlatformCopyrightFooter(), MANUAL_CHAPTERS, MANUAL_DOWNLOADS, MANUAL_FAQS, MANUAL_UPDATED_TH (+6 more)

## Knowledge Gaps
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `invalidateCache` to `next`, `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `chatbot.ts`, `useAuth`, `inventory/page.tsx`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `broadcast/route.ts`, `app/page.tsx`, `chatbot-gemini.ts`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `practice/page.tsx`, `executive/page.tsx`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `cache.ts`, `system-info.ts`, `notifications.ts`, `package.json`, `react`, `Sidebar.tsx`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `ebooks/page.tsx`, `items/bulk/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `borrow/page.tsx`, `AppLayout.tsx`, `feedback/page.tsx`, `auth-context.tsx`, `upload/route.ts`, `feedback/route.ts`, `layout.tsx`, `test/route.ts`, `ChatMarkdown.tsx`, `help/page.tsx`?**
  _High betweenness centrality (0.227) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03943661971830986 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `ref_fs`, `borrow/[id]/route.ts`, `xlsx`, `package.json`, `ref_path`, `course-subgroup-utils.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `capture-student-manual-v214.mjs`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `dependencies`, `execute_brand_model_fix.js`, `restore-backup.mjs`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1226215644820296 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `executive/stats/route.ts`, `invalidateCache`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `broadcast/route.ts`, `google-drive.ts`, `practice/page.tsx`, `cache.ts`, `notifications.ts`, `chatbot-sql-engine.ts`, `chatbot/route.ts`, `chatbot-tools.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `feedback/route.ts`, `test/route.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `platform-integrity.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13405797101449277 - nodes in this community are weakly interconnected._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11416490486257928 - nodes in this community are weakly interconnected._