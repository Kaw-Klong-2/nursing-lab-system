# Graph Report - admin_only_menu  (2026-12-12)

## Corpus Check
- 371 files · ~963,584 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2125 nodes · 6449 edges · 109 communities (92 shown, 17 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e0b6e35`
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
- ProcurementRoundWorkspace.tsx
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
- procurement-docx.ts
- procurement-server.ts
- render_system_flow.js
- generate_step_by_step_visual_guide.js
- compilerOptions
- createNotification
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- ac-memo-docx.ts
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
- date-time-utils.ts
- build_student_manual_assets.js
- notifications.ts
- capture_with_demo.js
- ref_path
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- quick-action/route.ts
- check_drive_meta.js
- borrow/page.tsx
- borrow/[id]/route.ts
- AppLayout.tsx
- ChatMarkdown.tsx
- build_student_ui_mockups.js
- chatbot-tools.ts
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- version/route.ts
- vercel.json
- room-bookings/route.ts
- capture_realistic_overview.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- GoogleDriveSetupModal.tsx
- _logical_statements
- capture_student_main_dashboard.js
- feedback/page.tsx
- resend
- clsx@^2.1.1
- execute_brand_model_fix.js
- google-auth-library
- reorder_sim_and_fms.js
- react-dom
- engines
- reminders/route.ts
- cleanup_demo_data.js
- update_ng_images.js
- update_specific_images.js
- jspdf
- @prisma/adapter-pg
- web-push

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
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `normalizeItemForDocument()` --calls--> `mergeParentAndSingleSubName()`  [EXTRACTED]
  src/lib/procurement-docx.ts → src/lib/procurement-types.ts
- `renderProcurementPreviewHtml()` --indirect_call--> `normalizeItemForDocument()`  [INFERRED]
  src/lib/procurement-preview-html.ts → src/lib/procurement-docx.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (109 total, 17 thin omitted)

### Community 0 - "next"
Cohesion: 0.05
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (51): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), PosReceiptModalProps, AssetQrModal() (+43 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "platform-integrity.ts"
Cohesion: 0.16
Nodes (14): POST(), computeIntegrityDigest(), DIGEST_REGISTRY, getPlatformWatermarkSignature(), INTEGRITY_ERROR_CODE, IntegrityCheckResult, PLATFORM_SIGNATURE_HEADER, verifyOwnerToken() (+6 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.13
Nodes (34): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+26 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "useAuth"
Cohesion: 0.14
Nodes (22): AdminFeedbackPage(), AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS, RepackPage() (+14 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (42): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+34 more)

### Community 8 - "requireActiveActor"
Cohesion: 0.09
Nodes (34): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), PATCH() (+26 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+17 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.13
Nodes (38): recharts@^3.10.1, recharts, DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage() (+30 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.11
Nodes (43): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+35 more)

### Community 14 - "session.ts"
Cohesion: 0.07
Nodes (43): GET(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+35 more)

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
Cohesion: 0.13
Nodes (20): DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage() (+12 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.12
Nodes (26): dynamic, MODELS, POST(), POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain() (+18 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.18
Nodes (22): POST(), ApprovalsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), StudentDashboard(), StudentDashboardProps, BorrowSlipModal(), BorrowSlipModalProps (+14 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.08
Nodes (52): dynamic, GET(), checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap (+44 more)

### Community 25 - "lucide-react"
Cohesion: 0.17
Nodes (19): react, BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption (+11 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, bcryptjs@^3.0.3, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+16 more)

### Community 27 - "pos/page.tsx"
Cohesion: 0.40
Nodes (3): CartItem, PosPage(), PosReceiptModal()

### Community 28 - "executive/page.tsx"
Cohesion: 0.12
Nodes (22): xlsx, CoursesPage(), ExecutiveDashboardPage(), ReportsPage(), CourseBreakdownModal(), CourseBreakdownModalProps, CourseEnrollmentModal(), CourseEnrollmentModalProps (+14 more)

### Community 29 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.23
Nodes (23): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal(), ServiceRecordFormModalProps (+15 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (28): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps (+20 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.17
Nodes (39): formatDigits(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable(), CELL_BORDERS (+31 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.31
Nodes (10): dynamic, POST(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedVendor, buildBorrowerSnapshotFromProfile(), generateNextRoundCode(), getActiveSignersConfig() (+2 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "createNotification"
Cohesion: 0.30
Nodes (21): GET(), POST(), POST(), POST(), PUT(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE (+13 more)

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
Cohesion: 0.15
Nodes (23): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+15 more)

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (34): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+26 more)

### Community 43 - "react"
Cohesion: 0.13
Nodes (14): lucide-react, AdminErrorProps, PublicConsumablePage(), GlobalErrorProps, LoginPage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle() (+6 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.17
Nodes (20): AppLauncherModal(), AppLauncherModalProps, SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar(), writeNavHistory() (+12 more)

### Community 45 - "auth-security.ts"
Cohesion: 0.15
Nodes (16): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+8 more)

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
Cohesion: 0.22
Nodes (11): GET(), PUT(), GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG (+3 more)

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
Cohesion: 0.26
Nodes (12): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+4 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.17
Nodes (18): GET(), GET(), GET(), dynamic, POST(), GET(), parseDateAsUtcMidnight(), POST() (+10 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "notifications.ts"
Cohesion: 0.17
Nodes (18): GET(), POST(), PUT(), POST(), GET(), getRenderedNotification(), interpolateVariables(), createMultipleNotifications() (+10 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+17 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 71 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 73 - "borrow/page.tsx"
Cohesion: 0.19
Nodes (13): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+5 more)

### Community 74 - "borrow/[id]/route.ts"
Cohesion: 0.24
Nodes (11): BorrowActionError, PUT(), PUT(), ALL_APPROVAL_SCOPES, ApprovalScopeType, canUserApprove(), SCOPE_LABELS, allocateAndCheckoutEquipmentItem() (+3 more)

### Community 75 - "AppLayout.tsx"
Cohesion: 0.18
Nodes (13): AppLayout(), AppLayoutContent(), Navbar(), NavbarProps, Sidebar(), AuthProvider(), initializeAuth(), checkSessionActive() (+5 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "build_student_ui_mockups.js"
Cohesion: 0.09
Nodes (15): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+7 more)

### Community 78 - "chatbot-tools.ts"
Cohesion: 0.21
Nodes (13): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+5 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.08
Nodes (26): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), POST(), DELETE() (+18 more)

### Community 83 - "version/route.ts"
Cohesion: 0.19
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 86 - "room-bookings/route.ts"
Cohesion: 0.25
Nodes (9): BatchRoomBookingError, BatchSlotItem, ConflictedSlotItem, POST(), POST(), RoomBookingError, DATE_YYYY_MM_DD_REGEX, isTimeRangeOverlapping() (+1 more)

### Community 87 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.16
Nodes (15): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+7 more)

### Community 90 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 91 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 93 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 94 - "feedback/page.tsx"
Cohesion: 0.39
Nodes (6): FeedbackRecord, FeedbackSummary, FEEDBACK_CATEGORY_LABELS, FEEDBACK_QUICK_TAGS, FEEDBACK_ROLE_LABELS, RATING_LABELS

### Community 97 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 99 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 102 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `requireActiveActor`, `@prisma/client`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `auth-context.tsx`, `app/page.tsx`, `chatbot-gemini.ts`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `pos/page.tsx`, `executive/page.tsx`, `feedback/route.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `procurement-server.ts`, `createNotification`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `react`, `Sidebar.tsx`, `auth-security.ts`, `devDependencies`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `ebooks/page.tsx`, `items/bulk/route.ts`, `date-time-utils.ts`, `notifications.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `quick-action/route.ts`, `borrow/page.tsx`, `borrow/[id]/route.ts`, `AppLayout.tsx`, `ChatMarkdown.tsx`, `upload/route.ts`, `logActivity`, `version/route.ts`, `room-bookings/route.ts`, `ViewerModeGuard.tsx`, `feedback/page.tsx`, `reminders/route.ts`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.045774647887323945 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `requireActiveActor`, `course-subgroup-utils.ts`, `dependencies`, `procurement-server.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_path`, `ref_fs`, `borrow/[id]/route.ts`, `sync_master_excel_from_db.js`, `execute_brand_model_fix.js`, `reorder_sim_and_fms.js`, `cleanup_demo_data.js`, `update_ng_images.js`, `update_specific_images.js`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `invalidateCache`, `requireActiveActor`, `@prisma/client`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `session.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `feedback/route.ts`, `procurement-server.ts`, `createNotification`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `auth-security.ts`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `notifications.ts`, `enrollments/route.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `chatbot-tools.ts`, `upload/route.ts`, `logActivity`, `room-bookings/route.ts`, `reminders/route.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12682926829268293 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07811447811447811 - nodes in this community are weakly interconnected._