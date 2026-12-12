# Graph Report - admin_only_menu  (2026-12-12)

## Corpus Check
- 371 files · ~960,639 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2105 nodes · 6367 edges · 102 communities (86 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a184ac52`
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
- academicTerm.ts
- procurement-docx.ts
- session.ts
- Diagram
- notifications.ts
- analyze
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
- useAuth
- auth-security.ts
- maintenance/page.tsx
- maintenance-attachments.ts
- ku-drive.ts
- procurement-server.ts
- render_system_flow.js
- user-utils.ts
- compilerOptions
- createNotification
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- bcryptjs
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
- room-bookings/route.ts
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
- app/page.tsx
- capture_realistic_overview.js
- build_student_ui_mockups.js
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- layout.tsx
- vercel.json
- render_vertical_flowchart.js
- reorder_sim_and_fms.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- room-schedules/route.ts
- _decompress_limited
- @types/qrcode@^1.5.6
- cleanup_demo_data.js
- resend
- clsx@^2.1.1
- exceljs
- google-auth-library
- prisma@^6.4.1
- react-dom
- engines

## God Nodes (most connected - your core abstractions)
1. `next` - 185 edges
2. `prisma` - 139 edges
3. `react` - 114 edges
4. `invalidateCache()` - 111 edges
5. `lucide-react` - 109 edges
6. `useAuth()` - 107 edges
7. `formatUserName()` - 107 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminFeedbackPage()` --calls--> `formatUserName()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/user-utils.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (102 total, 16 thin omitted)

### Community 0 - "next"
Cohesion: 0.05
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (55): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), TableLoadingRow() (+47 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "platform-integrity.ts"
Cohesion: 0.18
Nodes (13): POST(), computeIntegrityDigest(), DIGEST_REGISTRY, getPlatformWatermarkSignature(), INTEGRITY_ERROR_CODE, IntegrityCheckResult, PLATFORM_SIGNATURE_HEADER, verifyOwnerToken() (+5 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.10
Nodes (42): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow() (+34 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "useAuth"
Cohesion: 0.12
Nodes (18): recharts, AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), BorrowRequestContent(), BorrowRequestPage(), BROADCAST_PRESETS, CATEGORIES (+10 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (45): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+37 more)

### Community 8 - "requireActiveActor"
Cohesion: 0.08
Nodes (33): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+25 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+17 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.13
Nodes (37): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+29 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.36
Nodes (7): GET(), DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL

### Community 12 - "academicTerm.ts"
Cohesion: 0.17
Nodes (32): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey(), PracticeHoursSummary() (+24 more)

### Community 13 - "procurement-docx.ts"
Cohesion: 0.06
Nodes (97): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, ALLOWED_URGENCY, cleanStr(), GET(), PUT() (+89 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (51): GET(), POST(), POST(), POST(), POST(), POST(), dynamic, GET() (+43 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "notifications.ts"
Cohesion: 0.13
Nodes (22): GET(), POST(), PUT(), POST(), GET(), ALL_APPROVAL_SCOPES, ApprovalScopeType, SCOPE_LABELS (+14 more)

### Community 17 - "analyze"
Cohesion: 0.24
Nodes (9): analyze(), digest(), _escape_markdown(), _escape_table(), load_blocks(), main(), _read_bounded(), shape_family() (+1 more)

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
Cohesion: 0.12
Nodes (27): dynamic, MODELS, POST(), POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain() (+19 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.20
Nodes (20): ApprovalsPage(), BorrowPage(), SchedulePage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), StudentDashboard(), StudentDashboardProps, BorrowSlipModal() (+12 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "lucide-react"
Cohesion: 0.18
Nodes (16): PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption, CourseSubGroupSelector(), CourseSubGroupSelectorProps, CourseWithSubGroups (+8 more)

### Community 26 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, docx@^9.8.1, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, @prisma/adapter-pg@^6.19.3 (+15 more)

### Community 27 - "pos/page.tsx"
Cohesion: 0.32
Nodes (4): CartItem, PosPage(), PosReceiptModal(), PosReceiptModalProps

### Community 28 - "useAuth"
Cohesion: 0.10
Nodes (29): xlsx, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+21 more)

### Community 29 - "auth-security.ts"
Cohesion: 0.14
Nodes (17): POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow(), normalizeRole() (+9 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.18
Nodes (27): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+19 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (30): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModal(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce() (+22 more)

### Community 32 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.23
Nodes (13): dynamic, GET(), POST(), GET(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor (+5 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "user-utils.ts"
Cohesion: 0.19
Nodes (13): CoursesPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText(), SystemStudent (+5 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "createNotification"
Cohesion: 0.28
Nodes (19): POST(), POST(), POST(), POST(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, MinimalUserRoleInfo (+11 more)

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
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 43 - "react"
Cohesion: 0.13
Nodes (16): lucide-react, react, AdminErrorProps, PublicConsumablePage(), GlobalErrorProps, CabinetStoragePage(), RoomStoragePage(), LoadingSpinnerProps (+8 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.15
Nodes (16): dynamic, AppLauncherModalProps, SidebarProps, UserRole, getModuleTheme(), MODULE_THEMES, ModuleTheme, SubsystemKey (+8 more)

### Community 45 - "token.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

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
Cohesion: 0.27
Nodes (8): GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor(), AiCopilotConfigData

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot-tools.ts"
Cohesion: 0.21
Nodes (13): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+5 more)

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

### Community 63 - "room-bookings/route.ts"
Cohesion: 0.25
Nodes (9): BatchRoomBookingError, BatchSlotItem, ConflictedSlotItem, POST(), POST(), RoomBookingError, DATE_YYYY_MM_DD_REGEX, isTimeRangeOverlapping() (+1 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "date-time-utils.ts"
Cohesion: 0.15
Nodes (21): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), GET() (+13 more)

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
Cohesion: 0.08
Nodes (14): allFiles, getFiles(), results, shadowBase64, fs, path, prisma, { PrismaClient } (+6 more)

### Community 71 - "borrow/[id]/route.ts"
Cohesion: 0.27
Nodes (12): GET(), BorrowActionError, PUT(), PUT(), PUT(), canUserApprove(), parseBangkokDateTime(), allocateAndCheckoutEquipmentItem() (+4 more)

### Community 73 - "borrow/page.tsx"
Cohesion: 0.18
Nodes (12): DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection(), AddOnSiteItemsSectionProps (+4 more)

### Community 74 - "ref_path"
Cohesion: 0.09
Nodes (16): fs, path, wranglerPath, fs, masterFiles, path, XLSX, fs (+8 more)

### Community 75 - "AppLayout.tsx"
Cohesion: 0.20
Nodes (14): AppLauncherModal(), AppLayoutContent(), Sidebar(), getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar(), writeNavHistory() (+6 more)

### Community 76 - "app/page.tsx"
Cohesion: 0.31
Nodes (7): DashboardPage(), CourseBudgetDonut(), CourseBudgetDonutProps, CATEGORY_COLORS, DashboardCharts(), DashboardChartsProps, resolvePeriodFromInfo()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+9 more)

### Community 78 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.07
Nodes (30): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DEFAULT_CONFIG, PUT() (+22 more)

### Community 83 - "layout.tsx"
Cohesion: 0.21
Nodes (10): metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister(), AuthProvider(), initializeAuth() (+2 more)

### Community 86 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 87 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.13
Nodes (19): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+11 more)

### Community 90 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 91 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `requireActiveActor`, `course-subgroup-utils.ts`, `academicTerm.ts`, `procurement-docx.ts`, `session.ts`, `notifications.ts`, `app/page.tsx`, `chatbot-gemini.ts`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `pos/page.tsx`, `useAuth`, `auth-security.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `ku-drive.ts`, `procurement-server.ts`, `user-utils.ts`, `createNotification`, `react`, `Sidebar.tsx`, `token.ts`, `devDependencies`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `ebooks/page.tsx`, `items/bulk/route.ts`, `room-bookings/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `borrow/page.tsx`, `AppLayout.tsx`, `app/page.tsx`, `upload/route.ts`, `logActivity`, `layout.tsx`, `ViewerModeGuard.tsx`, `room-schedules/route.ts`?**
  _High betweenness centrality (0.244) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.045774647887323945 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `requireActiveActor`, `course-subgroup-utils.ts`, `dependencies`, `procurement-server.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `borrow/[id]/route.ts`, `ref_path`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `cleanup_demo_data.js`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0653417645287564 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `invalidateCache`, `requireActiveActor`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `procurement-docx.ts`, `session.ts`, `notifications.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `auth-security.ts`, `procurement-server.ts`, `createNotification`, `chatbot-sql-engine.ts`, `token.ts`, `chatbot/route.ts`, `chatbot-tools.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `room-bookings/route.ts`, `date-time-utils.ts`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `room-schedules/route.ts`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09959183673469388 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._