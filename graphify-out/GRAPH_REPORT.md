# Graph Report - LAB-system  (2026-12-07)

## Corpus Check
- 349 files · ~934,338 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2007 nodes · 5879 edges · 98 communities (88 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `82cd52c9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- NotificationBell.tsx
- session.ts
- chatbot-engine.ts
- drawio_extract.py
- invalidateCache
- chatbot-sql-engine.ts
- invalidateCache
- @prisma/client
- ebooks/page.tsx
- createNotification
- academicTerm.ts
- ac-memo-docx.ts
- chatbot-gemini.ts
- Diagram
- quick-action/route.ts
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- date-time-utils.ts
- librarian-audit.mjs
- executive/stats/route.ts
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
- generate-dip-copyright-pdf.mjs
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
- ref_path
- borrow/page.tsx
- ku-drive.ts
- items/bulk/route.ts
- maintenance/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- restore-backup.mjs
- verify-integrity.mjs
- borrow/[id]/route.ts
- notifications.ts
- auth-security.ts
- tailwindcss
- platform-integrity.ts
- chatbot-admin-actions.ts
- reorder_sim_and_fms.js
- sync_master_excel_from_db.js
- check_drive_meta.js
- borrow/page.tsx
- xlsx
- enrollments/route.ts
- auth-context.tsx
- capture_student_main_dashboard.js
- ChatMarkdown.tsx
- room-bookings/route.ts
- lucide-react
- _logical_statements
- postcss.config.mjs
- ebooks/page.tsx
- vercel.json
- AppLayout.tsx
- generate_step_by_step_visual_guide.js
- sync_master_excel_images.js
- executive/page.tsx
- Sidebar.tsx
- version-bump.mjs
- GoogleDriveSetupModal.tsx
- bcryptjs
- clsx@^2.1.1
- jspdf
- @types/qrcode@^1.5.6
- test/route.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 172 edges
2. `prisma` - 127 edges
3. `react` - 108 edges
4. `formatUserName()` - 105 edges
5. `useAuth()` - 103 edges
6. `invalidateCache()` - 103 edges
7. `lucide-react` - 102 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 71 edges
10. `formatTeacherName()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/auth-context.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (98 total, 10 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (13): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+5 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.06
Nodes (56): html5-qrcode, qrcode, GET(), InventoryPage(), CartItem, PosPage(), PracticePage(), startCamera() (+48 more)

### Community 2 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): NavbarProps, getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager() (+17 more)

### Community 3 - "session.ts"
Cohesion: 0.09
Nodes (36): GET(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+28 more)

### Community 4 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "invalidateCache"
Cohesion: 0.07
Nodes (41): DELETE(), PUT(), POST(), PUT(), GET(), GET(), POST(), DELETE() (+33 more)

### Community 7 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 8 - "invalidateCache"
Cohesion: 0.08
Nodes (26): calculateHours(), DELETE(), POST(), POST(), DEFAULT_CONFIG, PUT(), DELETE(), PUT() (+18 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "ebooks/page.tsx"
Cohesion: 0.20
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 11 - "createNotification"
Cohesion: 0.21
Nodes (24): GET(), POST(), POST(), dynamic, POST(), POST(), PUT(), POST() (+16 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.14
Nodes (37): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS (+29 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "chatbot-gemini.ts"
Cohesion: 0.18
Nodes (19): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+11 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "quick-action/route.ts"
Cohesion: 0.23
Nodes (14): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), generateQrCodeDataUrl() (+6 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "date-time-utils.ts"
Cohesion: 0.14
Nodes (23): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), CORS_HEADERS (+15 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 24 - "google-drive.ts"
Cohesion: 0.13
Nodes (32): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+24 more)

### Community 25 - "useAuth"
Cohesion: 0.09
Nodes (25): recharts, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), BorrowRequestContent() (+17 more)

### Community 26 - "package.json"
Cohesion: 0.10
Nodes (27): author, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1 (+19 more)

### Community 27 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+20 more)

### Community 28 - "scripts"
Cohesion: 0.08
Nodes (24): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+16 more)

### Community 29 - "ref_fs"
Cohesion: 0.15
Nodes (6): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.23
Nodes (23): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal(), ServiceRecordFormModalProps (+15 more)

### Community 31 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 32 - "app/page.tsx"
Cohesion: 0.12
Nodes (19): lucide-react, AdminErrorProps, GlobalErrorProps, DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory (+11 more)

### Community 33 - "maintenance-attachments.ts"
Cohesion: 0.12
Nodes (32): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader() (+24 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.09
Nodes (25): args, browserCandidates, browserPath, buildVisualLines(), __dirname, escapeHtml(), __filename, first10Pages (+17 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "courses/page.tsx"
Cohesion: 0.26
Nodes (10): exceljs, CoursesPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText() (+2 more)

### Community 38 - "requireActiveActor"
Cohesion: 0.18
Nodes (14): GET(), GET(), PUT(), GET(), POST(), DELETE(), PUT(), GET() (+6 more)

### Community 39 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 42 - "chatbot/route.ts"
Cohesion: 0.21
Nodes (12): POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor() (+4 more)

### Community 43 - "react"
Cohesion: 0.14
Nodes (16): react, PublicConsumablePage(), LoginPage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, MobileCabinetAuditModal() (+8 more)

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
Cohesion: 0.13
Nodes (19): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+11 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "ref_path"
Cohesion: 0.12
Nodes (11): allFiles, getFiles(), results, fs, IMAGES_DIR, mockups, path, puppeteer (+3 more)

### Community 56 - "borrow/page.tsx"
Cohesion: 0.15
Nodes (26): POST(), ApprovalsPage(), DashboardPage(), SchedulePage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), CourseBudgetDonut(), CourseBudgetDonutProps (+18 more)

### Community 57 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 58 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 59 - "maintenance/[id]/route.ts"
Cohesion: 0.22
Nodes (13): DELETE(), dynamic, PUT(), dynamic, PUT(), dynamic, GET(), POST() (+5 more)

### Community 60 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 64 - "borrow/[id]/route.ts"
Cohesion: 0.33
Nodes (8): BorrowActionError, PUT(), PUT(), canUserApprove(), allocateAndCheckoutEquipmentItem(), DispenseActionError, dispenseConsumableItemFifo(), generateUniqueRequestNumber()

### Community 65 - "notifications.ts"
Cohesion: 0.14
Nodes (20): GET(), POST(), PUT(), POST(), GET(), ALL_APPROVAL_SCOPES, ApprovalScopeType, SCOPE_LABELS (+12 more)

### Community 66 - "auth-security.ts"
Cohesion: 0.19
Nodes (16): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+8 more)

### Community 67 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 68 - "platform-integrity.ts"
Cohesion: 0.15
Nodes (18): checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps, computeIntegrityDigest(), DIGEST_REGISTRY, INTEGRITY_ERROR_CODE, IntegrityCheckResult (+10 more)

### Community 69 - "chatbot-admin-actions.ts"
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 70 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 71 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 73 - "borrow/page.tsx"
Cohesion: 0.19
Nodes (13): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+5 more)

### Community 74 - "xlsx"
Cohesion: 0.09
Nodes (17): xlsx, fs, path, prisma, { PrismaClient }, xlsx, fs, masterFiles (+9 more)

### Community 75 - "enrollments/route.ts"
Cohesion: 0.52
Nodes (6): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix()

### Community 76 - "auth-context.tsx"
Cohesion: 0.15
Nodes (13): AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext (+5 more)

### Community 77 - "capture_student_main_dashboard.js"
Cohesion: 0.09
Nodes (16): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+8 more)

### Community 78 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 79 - "room-bookings/route.ts"
Cohesion: 0.26
Nodes (10): BatchRoomBookingError, BatchSlotItem, ConflictedSlotItem, POST(), POST(), RoomBookingError, DATE_YYYY_MM_DD_REGEX, isTimeRangeOverlapping() (+2 more)

### Community 80 - "lucide-react"
Cohesion: 0.19
Nodes (15): ActivityLogItem, AuditLogsPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), StudentCourseNotice(), StudentCourseNoticeProps (+7 more)

### Community 83 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 86 - "AppLayout.tsx"
Cohesion: 0.31
Nodes (9): AppLayout(), AppLayoutContent(), Navbar(), PlatformCopyrightFooter(), AuthProvider(), initializeAuth(), checkSessionActive(), isDefaultAdminUser() (+1 more)

### Community 87 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 88 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 89 - "executive/page.tsx"
Cohesion: 0.43
Nodes (5): ExecutiveDashboardPage(), ChartMotionCard(), ChartMotionCardProps, formatUserPositionTitle(), getRoleLabel()

### Community 90 - "Sidebar.tsx"
Cohesion: 0.20
Nodes (17): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, SubAppBreadcrumbBar(), UserRole, getModuleTheme(), MODULE_THEMES (+9 more)

### Community 91 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 92 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 103 - "test/route.ts"
Cohesion: 0.31
Nodes (7): web-push@^3.6.7, web-push, POST(), PushNotificationAction, PushPayload, sendPushToMultipleUsers(), sendPushToUser()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `NotificationBell.tsx`, `session.ts`, `invalidateCache`, `invalidateCache`, `ebooks/page.tsx`, `createNotification`, `academicTerm.ts`, `ac-memo-docx.ts`, `quick-action/route.ts`, `date-time-utils.ts`, `executive/stats/route.ts`, `google-drive.ts`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`, `chatbot.ts`, `app/page.tsx`, `maintenance-attachments.ts`, `courses/page.tsx`, `requireActiveActor`, `chatbot/route.ts`, `react`, `feedback/page.tsx`, `borrow/page.tsx`, `ku-drive.ts`, `items/bulk/route.ts`, `maintenance/[id]/route.ts`, `upload/route.ts`, `borrow/[id]/route.ts`, `notifications.ts`, `auth-security.ts`, `platform-integrity.ts`, `borrow/page.tsx`, `enrollments/route.ts`, `auth-context.tsx`, `ChatMarkdown.tsx`, `room-bookings/route.ts`, `lucide-react`, `ebooks/page.tsx`, `AppLayout.tsx`, `executive/page.tsx`, `Sidebar.tsx`, `test/route.ts`?**
  _High betweenness centrality (0.211) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04177215189873418 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `borrow/[id]/route.ts`, `next`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `xlsx`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `sync_master_excel_images.js`, `package.json`, `dependencies`, `restore-backup.mjs`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06494269761974727 - nodes in this community are weakly interconnected._
- **Why does `xlsx` connect `xlsx` to `executive/page.tsx`, `inventory/page.tsx`, `courses/page.tsx`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `xlsx`, `auth-context.tsx`, `academicTerm.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `lucide-react`, `generate_sample_excel_reports.js`, `update_riester_omron.js`, `sync_master_excel_images.js`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08862745098039215 - nodes in this community are weakly interconnected._
- **Should `chatbot-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11794871794871795 - nodes in this community are weakly interconnected._