# Graph Report - admin_only_menu  (2026-12-12)

## Corpus Check
- 371 files · ~964,110 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2119 nodes · 6438 edges · 99 communities (83 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `71f947eb`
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
- requireActiveActor
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- date-time-utils.ts
- procurement-docx.ts
- session.ts
- Diagram
- auth-context.tsx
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
- pos/page.tsx
- executive/page.tsx
- feedback/route.ts
- maintenance/page.tsx
- maintenance-attachments.ts
- ku-drive.ts
- procurement-server.ts
- render_system_flow.js
- generate_step_by_step_visual_guide.js
- compilerOptions
- date-time-utils.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- bcryptjs
- react
- Sidebar.tsx
- auth-security.ts
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- chatbot/route.ts
- update_riester_omron.js
- seed.js
- room-schedules/route.ts
- maintenance/[id]/route.ts
- ebooks/page.tsx
- items/bulk/route.ts
- version-bump.mjs
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- build_student_manual_assets.js
- capture_real_system_steps.js
- capture_with_demo.js
- ref_path
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- canUserApprove
- check_drive_meta.js
- borrow/page.tsx
- sync_master_excel_images.js
- AppLayout.tsx
- ChatMarkdown.tsx
- capture_student_main_dashboard.js
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- version/route.ts
- vercel.json
- render_vertical_flowchart.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- GoogleDriveSetupModal.tsx
- _logical_statements
- @types/qrcode@^1.5.6
- resend
- clsx@^2.1.1
- exceljs
- google-auth-library
- prisma@^6.4.1
- react-dom
- engines
- seed_august_ac_logs.js

## God Nodes (most connected - your core abstractions)
1. `next` - 185 edges
2. `prisma` - 139 edges
3. `react` - 114 edges
4. `invalidateCache()` - 111 edges
5. `formatUserName()` - 109 edges
6. `lucide-react` - 109 edges
7. `useAuth()` - 107 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 77 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/storage/locations/[id]/assign/route.ts → src/lib/cache.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (99 total, 16 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (15): next, GET(), dynamic, dynamic, dynamic, dynamic, dynamic, POST() (+7 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (58): html5-qrcode, qrcode, executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml() (+50 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "platform-integrity.ts"
Cohesion: 0.18
Nodes (13): POST(), computeIntegrityDigest(), DIGEST_REGISTRY, getPlatformWatermarkSignature(), INTEGRITY_ERROR_CODE, IntegrityCheckResult, PLATFORM_SIGNATURE_HEADER, verifyOwnerToken() (+5 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.17
Nodes (27): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+19 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "useAuth"
Cohesion: 0.11
Nodes (27): recharts, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote() (+19 more)

### Community 7 - "invalidateCache"
Cohesion: 0.08
Nodes (40): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+32 more)

### Community 8 - "requireActiveActor"
Cohesion: 0.09
Nodes (34): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+26 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+17 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.09
Nodes (44): appendHistory(), checkIntentPermission(), detectIntent(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow(), handleApprovalFlow(), handleFaqRules() (+36 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.14
Nodes (37): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS (+29 more)

### Community 13 - "procurement-docx.ts"
Cohesion: 0.05
Nodes (113): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, ALLOWED_URGENCY, cleanStr(), GET(), PUT() (+105 more)

### Community 14 - "session.ts"
Cohesion: 0.07
Nodes (43): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+35 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "auth-context.tsx"
Cohesion: 0.17
Nodes (11): ActivityLogItem, AuditLogsPage(), SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, IDLE_TIMEOUT_MS (+3 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.17
Nodes (16): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), CalendarHoverCard(), CalendarHoverCardProps (+8 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.11
Nodes (33): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+25 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.15
Nodes (25): ApprovalsPage(), DashboardPage(), SchedulePage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), CourseBudgetDonut(), CourseBudgetDonutProps, StudentDashboard() (+17 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "lucide-react"
Cohesion: 0.19
Nodes (16): BorrowRequestContent(), BorrowRequestPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption, CourseSubGroupSelector(), CourseSubGroupSelectorProps (+8 more)

### Community 26 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, docx@^9.8.1, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, @prisma/adapter-pg@^6.19.3 (+15 more)

### Community 27 - "pos/page.tsx"
Cohesion: 0.32
Nodes (4): CartItem, PosPage(), PosReceiptModal(), PosReceiptModalProps

### Community 28 - "executive/page.tsx"
Cohesion: 0.14
Nodes (20): xlsx, CoursesPage(), ExecutiveDashboardPage(), ReportsPage(), CourseBreakdownModal(), CourseBreakdownModalProps, CourseEnrollmentModal(), CourseEnrollmentModalProps (+12 more)

### Community 29 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.16
Nodes (26): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal() (+18 more)

### Community 32 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.29
Nodes (10): dynamic, POST(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor, buildBorrowerSnapshotFromProfile(), generateNextRoundCode() (+2 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "date-time-utils.ts"
Cohesion: 0.06
Nodes (81): GET(), GET(), BorrowActionError, PUT(), POST(), GET(), POST(), processReminders() (+73 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 39 - "scripts"
Cohesion: 0.09
Nodes (23): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+15 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (20): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+12 more)

### Community 43 - "react"
Cohesion: 0.10
Nodes (24): lucide-react, react, AdminErrorProps, PublicConsumablePage(), GlobalErrorProps, LoginPage(), CabinetStoragePage(), RoomStoragePage() (+16 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

### Community 45 - "auth-security.ts"
Cohesion: 0.18
Nodes (17): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+9 more)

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
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+14 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "chatbot/route.ts"
Cohesion: 0.16
Nodes (15): dynamic, MODELS, POST(), POST(), GET(), POST(), dynamic, POST() (+7 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.30
Nodes (12): dynamic, PUT(), dynamic, GET(), POST(), isSafeAttachmentUrl(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+4 more)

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
Nodes (10): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases(), WRITE_TOOL_NAMES (+2 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "capture_real_system_steps.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, path, puppeteer, studentUser

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "ref_path"
Cohesion: 0.09
Nodes (16): fs, path, prisma, { PrismaClient }, xlsx, fs, path, wranglerPath (+8 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): NavbarProps, getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager() (+17 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.08
Nodes (14): allFiles, getFiles(), results, shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64 (+6 more)

### Community 71 - "canUserApprove"
Cohesion: 0.22
Nodes (8): PUT(), POST(), DELETE(), PUT(), ALL_APPROVAL_SCOPES, canUserApprove(), SCOPE_LABELS, combineSlotDateAndBangkokTime()

### Community 73 - "borrow/page.tsx"
Cohesion: 0.19
Nodes (13): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+5 more)

### Community 74 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 75 - "AppLayout.tsx"
Cohesion: 0.16
Nodes (14): metadata, RootLayout(), viewport, AppLayout(), AppLayoutContent(), Navbar(), AuthProvider(), initializeAuth() (+6 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_student_main_dashboard.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, mockBorrowData (+9 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.07
Nodes (28): calculateHours(), DELETE(), POST(), DELETE(), dynamic, PATCH(), DELETE(), PUT() (+20 more)

### Community 83 - "version/route.ts"
Cohesion: 0.29
Nodes (6): dynamic, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME, APP_VERSION

### Community 86 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.13
Nodes (19): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+11 more)

### Community 90 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 91 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `requireActiveActor`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `procurement-docx.ts`, `session.ts`, `auth-context.tsx`, `app/page.tsx`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `pos/page.tsx`, `executive/page.tsx`, `feedback/route.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `ku-drive.ts`, `procurement-server.ts`, `date-time-utils.ts`, `BorrowCatalogBrowser.tsx`, `react`, `Sidebar.tsx`, `auth-security.ts`, `devDependencies`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `ebooks/page.tsx`, `items/bulk/route.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `canUserApprove`, `borrow/page.tsx`, `AppLayout.tsx`, `ChatMarkdown.tsx`, `upload/route.ts`, `logActivity`, `version/route.ts`, `ViewerModeGuard.tsx`?**
  _High betweenness centrality (0.224) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0431578947368421 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `requireActiveActor`, `course-subgroup-utils.ts`, `dependencies`, `procurement-server.ts`, `date-time-utils.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_path`, `ref_fs`, `sync_master_excel_images.js`, `logActivity`, `sync_master_excel_from_db.js`, `seed_august_ac_logs.js`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0671484492622704 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `inventory/page.tsx`, `chatbot.ts`, `useAuth`, `date-time-utils.ts`, `procurement-docx.ts`, `auth-context.tsx`, `app/page.tsx`, `borrow/page.tsx`, `lucide-react`, `dependencies`, `pos/page.tsx`, `executive/page.tsx`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `BorrowCatalogBrowser.tsx`, `Sidebar.tsx`, `devDependencies`, `ebooks/page.tsx`, `NotificationBell.tsx`, `borrow/page.tsx`, `AppLayout.tsx`, `ChatMarkdown.tsx`, `version/route.ts`, `ViewerModeGuard.tsx`, `GoogleDriveSetupModal.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07811447811447811 - nodes in this community are weakly interconnected._
- **Should `useAuth` be split into smaller, more focused modules?**
  _Cohesion score 0.11025641025641025 - nodes in this community are weakly interconnected._