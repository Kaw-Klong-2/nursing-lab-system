# Graph Report - LAB-system  (2026-11-30)

## Corpus Check
- 328 files · ~888,192 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 1801 nodes · 5239 edges · 91 communities (75 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0590c9d1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- formatUserName
- session.ts
- chatbot-engine.ts
- drawio_extract.py
- next
- chatbot-sql-engine.ts
- logActivity
- @prisma/client
- NotificationBell.tsx
- practice/page.tsx
- academicTerm.ts
- ac-memo-docx.ts
- chatbot-gemini.ts
- Diagram
- lucide-react
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- notifications.ts
- librarian-audit.mjs
- date-time-utils.ts
- self_check.py
- capture_student_main_dashboard.js
- pos/page.tsx
- LoadingSpinner
- package.json
- dependencies
- scripts
- ref_fs
- broadcast/route.ts
- chatbot.ts
- app/page.tsx
- quick-action/route.ts
- render_system_flow.js
- ebooks/page.tsx
- compilerOptions
- chatbot-tools.ts
- borrow/page.tsx
- BorrowCatalogBrowser.tsx
- xlsx
- feedback/route.ts
- requireActiveActor
- react
- build_clean_system_flow.js
- build_student_manual_assets.js
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- capture_with_demo.js
- generate_sample_excel_reports.js
- simulate_full_system.js
- generate_step_by_step_visual_guide.js
- update_riester_omron.js
- seed.js
- render_vertical_flowchart.js
- sync_master_excel_images.js
- jspdf
- ref_path
- version-bump.mjs
- @opennextjs/cloudflare
- upload/route.ts
- restore-backup.mjs
- enrollments/route.ts
- items/bulk/route.ts
- getSessionFromRequest
- _logical_statements
- tailwindcss
- tailwind-merge@^3.0.1
- chatbot-admin-actions.ts
- web-push
- feedback/page.tsx
- check_drive_meta.js
- list_consumables.js
- capture_realistic_overview.js
- wrangler@^4.151.1
- reorder_sim_and_fms.js
- xlsx
- ChatMarkdown.tsx
- exceljs
- react-dom
- postcss.config.mjs
- resend
- vercel.json
- engines
- Sidebar.tsx
- executive/stats/route.ts
- layout.tsx
- AppLayout.tsx
- prisma@^6.4.1

## God Nodes (most connected - your core abstractions)
1. `next` - 168 edges
2. `prisma` - 124 edges
3. `formatUserName()` - 105 edges
4. `useAuth()` - 103 edges
5. `invalidateCache()` - 100 edges
6. `react` - 99 edges
7. `lucide-react` - 95 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 68 edges
10. `formatTeacherName()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `formatUserName()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/user-utils.ts
- `AdminCatalogSandboxPage()` --calls--> `BorrowCatalogBrowser()`  [EXTRACTED]
  src/app/admin/sandbox/catalog/page.tsx → src/components/borrow/BorrowCatalogBrowser.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (91 total, 16 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (17): dynamic, dynamic, dynamic, dynamic, dynamic, POST(), DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+9 more)

### Community 1 - "escapeHtml"
Cohesion: 0.12
Nodes (31): qrcode, InventoryPage(), RepackPage(), PosReceiptModalProps, AssetQrModal(), AssetQrModalProps, BatchAssetStickerModal(), BatchAssetStickerModalProps (+23 more)

### Community 2 - "formatUserName"
Cohesion: 0.13
Nodes (31): ApprovalsPage(), CoursesPage(), DashboardPage(), RequisitionsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), CourseBudgetDonut(), CourseBudgetDonutProps (+23 more)

### Community 3 - "session.ts"
Cohesion: 0.08
Nodes (39): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+31 more)

### Community 4 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "next"
Cohesion: 0.08
Nodes (39): next, POST(), POST(), PUT(), GET(), GET(), POST(), DELETE() (+31 more)

### Community 7 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 8 - "logActivity"
Cohesion: 0.08
Nodes (23): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DELETE(), PUT() (+15 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+17 more)

### Community 10 - "NotificationBell.tsx"
Cohesion: 0.20
Nodes (26): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+18 more)

### Community 11 - "practice/page.tsx"
Cohesion: 0.25
Nodes (14): html5-qrcode, GET(), PracticePage(), startCamera(), QrScannerModal(), startScanner(), QrScannerModalProps, createScanThrottle() (+6 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.11
Nodes (44): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CourseEnrollmentModal() (+36 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "chatbot-gemini.ts"
Cohesion: 0.15
Nodes (25): POST(), GET(), isAdminWriteTool(), buildDailyBriefing(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain() (+17 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "lucide-react"
Cohesion: 0.23
Nodes (9): lucide-react, BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), StudentCourseNotice(), StudentCourseNoticeProps (+1 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "notifications.ts"
Cohesion: 0.14
Nodes (37): GET(), POST(), POST(), POST(), POST(), POST(), POST(), PUT() (+29 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "date-time-utils.ts"
Cohesion: 0.09
Nodes (36): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), CORS_HEADERS (+28 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "capture_student_main_dashboard.js"
Cohesion: 0.09
Nodes (16): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+8 more)

### Community 24 - "pos/page.tsx"
Cohesion: 0.40
Nodes (3): CartItem, PosPage(), PosReceiptModal()

### Community 25 - "LoadingSpinner"
Cohesion: 0.08
Nodes (40): AdminFeedbackPage(), AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+32 more)

### Community 26 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+14 more)

### Community 27 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, bcryptjs@^3.0.3, clsx@^2.1.1, docx@^9.8.1, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+16 more)

### Community 28 - "scripts"
Cohesion: 0.09
Nodes (23): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+15 more)

### Community 29 - "ref_fs"
Cohesion: 0.15
Nodes (6): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64

### Community 30 - "broadcast/route.ts"
Cohesion: 0.36
Nodes (6): GET(), POST(), PUT(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 31 - "chatbot.ts"
Cohesion: 0.11
Nodes (39): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+31 more)

### Community 32 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 33 - "quick-action/route.ts"
Cohesion: 0.19
Nodes (18): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+10 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "chatbot-tools.ts"
Cohesion: 0.22
Nodes (12): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission(), executeChatbotTool() (+4 more)

### Community 38 - "borrow/page.tsx"
Cohesion: 0.18
Nodes (14): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+6 more)

### Community 39 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 42 - "requireActiveActor"
Cohesion: 0.10
Nodes (25): POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), GET(), GET(), PUT() (+17 more)

### Community 43 - "react"
Cohesion: 0.12
Nodes (18): react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, CabinetStoragePage(), RoomStoragePage(), ThemeToggle() (+10 more)

### Community 44 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 45 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 46 - "generate_consumables_excel.js"
Cohesion: 0.27
Nodes (9): formatISODate(), formatThaiDate(), fs, generateExcel(), path, prisma, { PrismaClient }, setWorksheetColumnWidths() (+1 more)

### Community 47 - "import_consumables.js"
Cohesion: 0.27
Nodes (9): extractItemFromRow(), fs, main(), normalizeItemType(), parseSafeDate(), path, prisma, { PrismaClient } (+1 more)

### Community 48 - "graphify.mjs"
Cohesion: 0.22
Nodes (4): args, __dirname, result, rootDir

### Community 49 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 56 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 58 - "ref_path"
Cohesion: 0.12
Nodes (11): allFiles, getFiles(), results, fs, path, prisma, { PrismaClient }, xlsx (+3 more)

### Community 59 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 60 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 64 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 65 - "getSessionFromRequest"
Cohesion: 0.15
Nodes (16): GET(), BorrowActionError, PUT(), GET(), PUT(), PUT(), PUT(), ALL_APPROVAL_SCOPES (+8 more)

### Community 67 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 69 - "chatbot-admin-actions.ts"
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 71 - "feedback/page.tsx"
Cohesion: 0.12
Nodes (21): FeedbackRecord, FeedbackSummary, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction() (+13 more)

### Community 74 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 76 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 77 - "xlsx"
Cohesion: 0.10
Nodes (15): xlsx, fs, masterFiles, path, XLSX, fs, path, prisma (+7 more)

### Community 78 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 88 - "Sidebar.tsx"
Cohesion: 0.20
Nodes (17): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, SubAppBreadcrumbBar(), UserRole, getModuleTheme(), MODULE_THEMES (+9 more)

### Community 89 - "executive/stats/route.ts"
Cohesion: 0.14
Nodes (15): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, AssignItemsModal(), AssignItemsModalProps, CabinetFormModal() (+7 more)

### Community 90 - "layout.tsx"
Cohesion: 0.19
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 91 - "AppLayout.tsx"
Cohesion: 0.20
Nodes (12): AppLayout(), AppLayoutContent(), Navbar(), NavbarProps, AuthProvider(), initializeAuth(), checkSessionActive(), isDefaultAdminUser() (+4 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `next`, `escapeHtml`, `formatUserName`, `session.ts`, `logActivity`, `NotificationBell.tsx`, `practice/page.tsx`, `academicTerm.ts`, `ac-memo-docx.ts`, `chatbot-gemini.ts`, `lucide-react`, `notifications.ts`, `date-time-utils.ts`, `pos/page.tsx`, `LoadingSpinner`, `package.json`, `dependencies`, `broadcast/route.ts`, `chatbot.ts`, `app/page.tsx`, `quick-action/route.ts`, `ebooks/page.tsx`, `borrow/page.tsx`, `feedback/route.ts`, `requireActiveActor`, `react`, `upload/route.ts`, `enrollments/route.ts`, `items/bulk/route.ts`, `getSessionFromRequest`, `feedback/page.tsx`, `ChatMarkdown.tsx`, `Sidebar.tsx`, `executive/stats/route.ts`, `layout.tsx`, `AppLayout.tsx`?**
  _High betweenness centrality (0.225) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03696303696303696 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `getSessionFromRequest`, `ref_path`, `xlsx`, `list_consumables.js`, `reorder_sim_and_fms.js`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `sync_master_excel_images.js`, `package.json`, `dependencies`, `restore-backup.mjs`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.12145390070921985 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `session.ts`, `chatbot-engine.ts`, `next`, `chatbot-sql-engine.ts`, `logActivity`, `practice/page.tsx`, `academicTerm.ts`, `ac-memo-docx.ts`, `chatbot-gemini.ts`, `notifications.ts`, `date-time-utils.ts`, `broadcast/route.ts`, `chatbot.ts`, `quick-action/route.ts`, `chatbot-tools.ts`, `feedback/route.ts`, `requireActiveActor`, `upload/route.ts`, `enrollments/route.ts`, `items/bulk/route.ts`, `getSessionFromRequest`, `chatbot-admin-actions.ts`, `executive/stats/route.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `formatUserName` be split into smaller, more focused modules?**
  _Cohesion score 0.1322849213691027 - nodes in this community are weakly interconnected._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0784313725490196 - nodes in this community are weakly interconnected._