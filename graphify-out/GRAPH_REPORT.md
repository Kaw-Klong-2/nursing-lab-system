# Graph Report - LAB-system  (2026-11-30)

## Corpus Check
- 342 files · ~908,766 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 1927 nodes · 5644 edges · 98 communities (80 shown, 18 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a456d92e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- formatUserName
- session.ts
- chatbot-engine.ts
- drawio_extract.py
- cache.ts
- chatbot-sql-engine.ts
- invalidateCache
- @prisma/client
- NotificationBell.tsx
- invalidateCache
- academicTerm.ts
- ac-memo-docx.ts
- chatbot-gemini.ts
- Diagram
- quick-action/route.ts
- analyze
- generate_student_manual_docx_pdf.py
- getSessionFromRequest
- librarian-audit.mjs
- formatImageUrl
- self_check.py
- capture_realistic_overview.js
- google-drive.ts
- useAuth
- package.json
- dependencies
- scripts
- ref_fs
- maintenance/page.tsx
- chatbot.ts
- app/page.tsx
- maintenance-attachments.ts
- render_system_flow.js
- ebooks/page.tsx
- compilerOptions
- courses/page.tsx
- requireActiveActor
- BorrowCatalogBrowser.tsx
- xlsx
- chatbot-tools.ts
- chatbot/route.ts
- react
- build_clean_system_flow.js
- build_student_manual_assets.js
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- capture_with_demo.js
- generate_sample_excel_reports.js
- simulate_full_system.js
- feedback/page.tsx
- update_riester_omron.js
- seed.js
- users/page.tsx
- sync_master_excel_images.js
- ku-drive.ts
- layout.tsx
- maintenance/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- restore-backup.mjs
- enrollments/route.ts
- items/bulk/route.ts
- test/route.ts
- feedback/route.ts
- tailwindcss
- ViewerModeGuard.tsx
- chatbot-admin-actions.ts
- reorder_sim_and_fms.js
- sync_master_excel_from_db.js
- check_drive_meta.js
- build_student_ui_mockups.js
- execute_brand_model_fix.js
- _decompress_limited
- update_equipment_suppliers.js
- xlsx
- ChatMarkdown.tsx
- GoogleDriveSetupModal.tsx
- version/route.ts
- repack/route.ts
- postcss.config.mjs
- resend
- vercel.json
- seed_demo_manual_data.js
- update_specific_images.js
- Sidebar.tsx
- exceljs
- auth-context.tsx
- @types/qrcode@^1.5.6
- bcryptjs
- clsx@^2.1.1
- google-auth-library
- prisma@^6.4.1
- react-dom
- engines

## God Nodes (most connected - your core abstractions)
1. `next` - 172 edges
2. `prisma` - 127 edges
3. `formatUserName()` - 105 edges
4. `react` - 105 edges
5. `useAuth()` - 103 edges
6. `invalidateCache()` - 103 edges
7. `lucide-react` - 101 edges
8. `logActivity()` - 71 edges
9. `formatTeacherName()` - 65 edges
10. `getSessionFromRequest()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `BorrowPage()` --calls--> `BulkAllocationReturnModal()`  [EXTRACTED]
  src/app/borrow/page.tsx → src/components/borrow/BulkAllocationReturnModal.tsx
- `DashboardPage()` --calls--> `CourseBudgetDonut()`  [EXTRACTED]
  src/app/page.tsx → src/components/dashboard/CourseBudgetDonut.tsx
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/items/route.ts → src/lib/cache.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (98 total, 18 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (13): next, GET(), dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES (+5 more)

### Community 1 - "escapeHtml"
Cohesion: 0.07
Nodes (49): html5-qrcode, qrcode, GET(), InventoryPage(), CartItem, PosPage(), PracticePage(), startCamera() (+41 more)

### Community 2 - "formatUserName"
Cohesion: 0.11
Nodes (38): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, DashboardPage(), RequisitionsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage() (+30 more)

### Community 3 - "session.ts"
Cohesion: 0.08
Nodes (40): POST(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+32 more)

### Community 4 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "cache.ts"
Cohesion: 0.16
Nodes (18): POST(), GET(), GET(), GET(), computeConsumableStock(), GET(), POST(), GET() (+10 more)

### Community 7 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 8 - "invalidateCache"
Cohesion: 0.08
Nodes (25): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), POST(), DELETE() (+17 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (23): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+15 more)

### Community 10 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 11 - "invalidateCache"
Cohesion: 0.11
Nodes (18): POST(), PUT(), POST(), DELETE(), PATCH(), PUT(), POST(), POST() (+10 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.17
Nodes (33): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey() (+25 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "chatbot-gemini.ts"
Cohesion: 0.18
Nodes (19): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+11 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "quick-action/route.ts"
Cohesion: 0.19
Nodes (18): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+10 more)

### Community 17 - "analyze"
Cohesion: 0.24
Nodes (9): analyze(), digest(), _escape_markdown(), _escape_table(), load_blocks(), main(), _read_bounded(), shape_family() (+1 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "getSessionFromRequest"
Cohesion: 0.05
Nodes (92): GET(), GET(), BorrowActionError, PUT(), POST(), GET(), POST(), processReminders() (+84 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.14
Nodes (24): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+16 more)

### Community 21 - "formatImageUrl"
Cohesion: 0.15
Nodes (15): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, PublicAssetPage(), ExecutiveDashboardPage(), ReportsPage() (+7 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "capture_realistic_overview.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser, fs, generateVisualSteps() (+9 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.14
Nodes (31): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+23 more)

### Community 25 - "useAuth"
Cohesion: 0.11
Nodes (24): AdminFeedbackPage(), AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, BorrowRequestContent() (+16 more)

### Community 26 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+14 more)

### Community 27 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, docx@^9.8.1, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, @prisma/adapter-pg@^6.19.3 (+15 more)

### Community 28 - "scripts"
Cohesion: 0.09
Nodes (23): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+15 more)

### Community 29 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, fs, IMAGES_DIR, path, puppeteer, studentUser, diecutBase64, shadowBase64 (+3 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 32 - "app/page.tsx"
Cohesion: 0.15
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 33 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (28): MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal() (+20 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "courses/page.tsx"
Cohesion: 0.25
Nodes (9): CoursesPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText(), SystemStudent (+1 more)

### Community 38 - "requireActiveActor"
Cohesion: 0.15
Nodes (20): POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), GET(), GET(), PUT(), extractUserFromRow() (+12 more)

### Community 39 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.18
Nodes (19): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+11 more)

### Community 40 - "xlsx"
Cohesion: 0.09
Nodes (18): xlsx, fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages() (+10 more)

### Community 41 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 42 - "chatbot/route.ts"
Cohesion: 0.21
Nodes (12): POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor() (+4 more)

### Community 43 - "react"
Cohesion: 0.07
Nodes (32): lucide-react, react, AdminErrorProps, PublicConsumablePage(), GlobalErrorProps, LoginPage(), CabinetStoragePage(), RoomStoragePage() (+24 more)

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

### Community 52 - "feedback/page.tsx"
Cohesion: 0.23
Nodes (11): FeedbackRecord, FeedbackSummary, DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext, PostActionFeedbackModal(), FEEDBACK_CATEGORY_LABELS (+3 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "users/page.tsx"
Cohesion: 0.19
Nodes (11): recharts, UsersPage(), CATEGORY_COLORS, DashboardCharts(), DashboardChartsProps, resolvePeriodFromInfo(), DailyUsageCharts(), DailyUsageChartsProps (+3 more)

### Community 56 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 57 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 58 - "layout.tsx"
Cohesion: 0.31
Nodes (6): metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister()

### Community 59 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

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

### Community 65 - "test/route.ts"
Cohesion: 0.33
Nodes (6): POST(), SYSTEM_INFO, PushNotificationAction, PushPayload, sendPushToMultipleUsers(), sendPushToUser()

### Community 66 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 67 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 68 - "ViewerModeGuard.tsx"
Cohesion: 0.24
Nodes (10): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), FetchAfterHook, FetchBeforeHook, FetchInterceptor, FetchRegistryState (+2 more)

### Community 69 - "chatbot-admin-actions.ts"
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 70 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 71 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 73 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

### Community 74 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 76 - "update_equipment_suppliers.js"
Cohesion: 0.33
Nodes (4): path, prisma, { PrismaClient }, xlsx

### Community 77 - "xlsx"
Cohesion: 0.12
Nodes (12): allFiles, getFiles(), results, fs, IMAGES_DIR, mockBorrowData, path, puppeteer (+4 more)

### Community 78 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 79 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 80 - "version/route.ts"
Cohesion: 0.47
Nodes (3): dynamic, APP_BUILD_DATE, APP_SUITE_NAME

### Community 88 - "Sidebar.tsx"
Cohesion: 0.17
Nodes (21): AppLauncherModal(), AppLauncherModalProps, AppLayoutContent(), Navbar(), NavbarProps, Sidebar(), SidebarProps, SubAppBreadcrumbBar() (+13 more)

### Community 90 - "auth-context.tsx"
Cohesion: 0.18
Nodes (13): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive() (+5 more)

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `formatUserName`, `session.ts`, `cache.ts`, `invalidateCache`, `NotificationBell.tsx`, `invalidateCache`, `academicTerm.ts`, `ac-memo-docx.ts`, `quick-action/route.ts`, `getSessionFromRequest`, `formatImageUrl`, `google-drive.ts`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`, `chatbot.ts`, `app/page.tsx`, `maintenance-attachments.ts`, `ebooks/page.tsx`, `courses/page.tsx`, `requireActiveActor`, `BorrowCatalogBrowser.tsx`, `xlsx`, `chatbot/route.ts`, `react`, `feedback/page.tsx`, `users/page.tsx`, `ku-drive.ts`, `layout.tsx`, `maintenance/[id]/route.ts`, `upload/route.ts`, `enrollments/route.ts`, `items/bulk/route.ts`, `test/route.ts`, `feedback/route.ts`, `ChatMarkdown.tsx`, `version/route.ts`, `repack/route.ts`, `Sidebar.tsx`, `auth-context.tsx`?**
  _High betweenness centrality (0.255) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04219409282700422 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `getSessionFromRequest`, `package.json`, `dependencies`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `sync_master_excel_images.js`, `restore-backup.mjs`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `execute_brand_model_fix.js`, `update_equipment_suppliers.js`, `seed_demo_manual_data.js`, `update_specific_images.js`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07387387387387387 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `escapeHtml`, `formatUserName`, `NotificationBell.tsx`, `academicTerm.ts`, `ac-memo-docx.ts`, `formatImageUrl`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`, `chatbot.ts`, `app/page.tsx`, `maintenance-attachments.ts`, `ebooks/page.tsx`, `courses/page.tsx`, `BorrowCatalogBrowser.tsx`, `xlsx`, `feedback/page.tsx`, `users/page.tsx`, `layout.tsx`, `ViewerModeGuard.tsx`, `ChatMarkdown.tsx`, `GoogleDriveSetupModal.tsx`, `Sidebar.tsx`, `auth-context.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `formatUserName` be split into smaller, more focused modules?**
  _Cohesion score 0.1119177253478524 - nodes in this community are weakly interconnected._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07676767676767676 - nodes in this community are weakly interconnected._