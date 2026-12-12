# Graph Report - admin_only_menu  (2026-12-13)

## Corpus Check
- 372 files · ~966,018 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2134 nodes · 6474 edges · 106 communities (91 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32301f33`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- LoadingSpinner
- invalidateCache
- practice/page.tsx
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- date-time-utils.ts
- ProcurementRoundWorkspace.tsx
- user-presence.ts
- Diagram
- sync_master_excel_images.js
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
- rounds/[id]/route.ts
- executive/page.tsx
- ThaiDatePicker.tsx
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
- platform-integrity.ts
- items/bulk/route.ts
- version-bump.mjs
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- notifications.ts
- capture_with_demo.js
- session.ts
- NotificationBell.tsx
- google-auth.ts
- ref_fs
- quick-action/route.ts
- check_drive_meta.js
- AppLayout.tsx
- borrow/[id]/route.ts
- ebooks/page.tsx
- ChatMarkdown.tsx
- build_student_ui_mockups.js
- _decompress_limited
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- layout.tsx
- vercel.json
- feedback/route.ts
- capture_realistic_overview.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- auth-context.tsx
- capture_student_main_dashboard.js
- request-email-change/route.ts
- parse-service-record/route.ts
- resend
- jspdf
- execute_brand_model_fix.js
- tailwind-merge@^3.0.1
- reorder_sim_and_fms.js
- react-dom
- engines
- web-push
- wrangler@^4.151.1
- exceljs
- prisma@^6.4.1

## God Nodes (most connected - your core abstractions)
1. `next` - 185 edges
2. `prisma` - 139 edges
3. `react` - 115 edges
4. `invalidateCache()` - 111 edges
5. `lucide-react` - 110 edges
6. `formatUserName()` - 109 edges
7. `useAuth()` - 107 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 77 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `DELETE()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/profiles/route.ts → src/lib/viewer-guard.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (106 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.12
Nodes (33): qrcode, InventoryPage(), RepackPage(), ConsumableDetailModal(), ConsumableDetailModalProps, AssetQrModal(), AssetQrModalProps, BatchAssetStickerModal() (+25 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.14
Nodes (32): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+24 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "LoadingSpinner"
Cohesion: 0.11
Nodes (23): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES (+15 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (48): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+40 more)

### Community 8 - "practice/page.tsx"
Cohesion: 0.25
Nodes (14): html5-qrcode, GET(), PracticePage(), startCamera(), QrScannerModal(), startScanner(), QrScannerModalProps, createScanThrottle() (+6 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (39): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+31 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.15
Nodes (35): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS, DashboardCharts() (+27 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.13
Nodes (37): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+29 more)

### Community 14 - "user-presence.ts"
Cohesion: 0.20
Nodes (13): POST(), POST(), dynamic, GET(), clearSessionCookie(), isHttpsRequest(), ActiveSessionInfo, detectBrowserName() (+5 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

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
Cohesion: 0.10
Nodes (36): ADMIN_ACTION_TOOL_DECLARATIONS, isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt() (+28 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.10
Nodes (39): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, CartItem, PosPage(), SchedulePage(), BorrowSlipVerificationPage() (+31 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.17
Nodes (27): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, base64UrlEncode(), buildSafeDriveFileName() (+19 more)

### Community 25 - "lucide-react"
Cohesion: 0.16
Nodes (20): BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), LoginPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption (+12 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, bcryptjs@^3.0.3, clsx@^2.1.1, docx@^9.8.1, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+16 more)

### Community 27 - "rounds/[id]/route.ts"
Cohesion: 0.43
Nodes (6): dynamic, GET(), parseOptionalDate(), PATCH(), generateNextTorCode(), computeRoundItemTotals()

### Community 28 - "executive/page.tsx"
Cohesion: 0.10
Nodes (25): xlsx, ActivityLogItem, AuditLogsPage(), CoursesPage(), ExecutiveDashboardPage(), DashboardPage(), ReportsPage(), CourseBreakdownModal() (+17 more)

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.26
Nodes (17): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+9 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (24): compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, GoogleDriveUploadInput (+16 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.14
Nodes (45): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), ProcurementPreviewModalProps, formatDigits(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable() (+37 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.17
Nodes (18): DELETE(), dynamic, GET(), PATCH(), POST(), dynamic, GET(), POST() (+10 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.07
Nodes (20): allFiles, getFiles(), results, fs, path, puppeteer, fs, path (+12 more)

### Community 35 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "createNotification"
Cohesion: 0.19
Nodes (29): GET(), POST(), DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), POST() (+21 more)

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

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (33): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+25 more)

### Community 43 - "react"
Cohesion: 0.09
Nodes (26): lucide-react, react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, MaintenanceReportContent(), MaintenanceReportPage() (+18 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

### Community 45 - "auth-security.ts"
Cohesion: 0.41
Nodes (8): POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), hashPassword(), validatePasswordStrength(), verifyPassword()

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
Cohesion: 0.15
Nodes (16): dynamic, MODELS, POST(), POST(), GET(), POST(), dynamic, POST() (+8 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "room-schedules/route.ts"
Cohesion: 0.22
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.18
Nodes (21): dynamic, PUT(), dynamic, GET(), POST(), ServiceRecordFormModal(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+13 more)

### Community 57 - "platform-integrity.ts"
Cohesion: 0.16
Nodes (14): POST(), computeIntegrityDigest(), DIGEST_REGISTRY, getPlatformWatermarkSignature(), INTEGRITY_ERROR_CODE, IntegrityCheckResult, PLATFORM_SIGNATURE_HEADER, verifyOwnerToken() (+6 more)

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
Cohesion: 0.36
Nodes (9): assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases(), WRITE_TOOL_NAMES (+1 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.10
Nodes (32): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), dynamic (+24 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "notifications.ts"
Cohesion: 0.14
Nodes (22): POST(), GET(), POST(), PUT(), POST(), GET(), POST(), POST() (+14 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "session.ts"
Cohesion: 0.17
Nodes (16): base64UrlToBytes(), getSessionSecret(), importHmacKey(), readEnvVar(), readStaticProcessEnv(), SESSION_COOKIE_NAME, SessionPayload, textDecoder (+8 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "google-auth.ts"
Cohesion: 0.24
Nodes (10): POST(), POST(), decodePortalTokenPayload(), POST(), client, handleGoogleAuthRequest(), attachSessionCookie(), bytesToBase64Url() (+2 more)

### Community 70 - "ref_fs"
Cohesion: 0.09
Nodes (13): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+5 more)

### Community 71 - "quick-action/route.ts"
Cohesion: 0.28
Nodes (13): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), generateQrCodeDataUrl(), sendApprovalNotificationWithQrEmail() (+5 more)

### Community 73 - "AppLayout.tsx"
Cohesion: 0.20
Nodes (12): AppLayout(), AppLayoutContent(), Navbar(), NavbarProps, AuthProvider(), initializeAuth(), checkSessionActive(), isDefaultAdminUser() (+4 more)

### Community 74 - "borrow/[id]/route.ts"
Cohesion: 0.15
Nodes (16): GET(), BorrowActionError, PUT(), GET(), PUT(), PUT(), PUT(), ALL_APPROVAL_SCOPES (+8 more)

### Community 75 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "build_student_ui_mockups.js"
Cohesion: 0.09
Nodes (15): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+7 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.05
Nodes (50): calculateHours(), DELETE(), POST(), dynamic, GET(), DELETE(), dynamic, POST() (+42 more)

### Community 83 - "layout.tsx"
Cohesion: 0.19
Nodes (9): dynamic, metadata, RootLayout(), viewport, PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE, APP_SUITE_NAME (+1 more)

### Community 86 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 87 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.13
Nodes (19): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+11 more)

### Community 90 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 91 - "auth-context.tsx"
Cohesion: 0.23
Nodes (9): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, IDLE_TIMEOUT_MS, SESSION_LIFETIME_NORMAL_MS, SESSION_LIFETIME_REMEMBER_MS (+1 more)

### Community 92 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 93 - "request-email-change/route.ts"
Cohesion: 0.48
Nodes (5): POST(), POST(), generateOtp(), sendEmailChangeOtpEmail(), sendPasswordResetEmail()

### Community 94 - "parse-service-record/route.ts"
Cohesion: 0.38
Nodes (6): ALLOWED_PARSE_MIMES, dynamic, normalizeDateToIso(), PARSE_MODELS, POST(), scoreAssetMatch()

### Community 97 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 99 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `LoadingSpinner`, `invalidateCache`, `practice/page.tsx`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `user-presence.ts`, `app/page.tsx`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `rounds/[id]/route.ts`, `executive/page.tsx`, `maintenance/page.tsx`, `procurement-server.ts`, `createNotification`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `react`, `Sidebar.tsx`, `auth-security.ts`, `devDependencies`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `platform-integrity.ts`, `items/bulk/route.ts`, `date-time-utils.ts`, `notifications.ts`, `session.ts`, `NotificationBell.tsx`, `google-auth.ts`, `quick-action/route.ts`, `AppLayout.tsx`, `borrow/[id]/route.ts`, `ebooks/page.tsx`, `ChatMarkdown.tsx`, `upload/route.ts`, `logActivity`, `layout.tsx`, `feedback/route.ts`, `ViewerModeGuard.tsx`, `auth-context.tsx`, `request-email-change/route.ts`, `parse-service-record/route.ts`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03702213279678068 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `course-subgroup-utils.ts`, `sync_master_excel_images.js`, `dependencies`, `rounds/[id]/route.ts`, `procurement-server.ts`, `render_system_flow.js`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `borrow/[id]/route.ts`, `logActivity`, `sync_master_excel_from_db.js`, `execute_brand_model_fix.js`, `reorder_sim_and_fms.js`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11755102040816326 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `invalidateCache` to `next`, `executive/stats/route.ts`, `practice/page.tsx`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `user-presence.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `rounds/[id]/route.ts`, `procurement-server.ts`, `createNotification`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `auth-security.ts`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `platform-integrity.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `notifications.ts`, `google-auth.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `feedback/route.ts`, `request-email-change/route.ts`, `parse-service-record/route.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13630229419703105 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._