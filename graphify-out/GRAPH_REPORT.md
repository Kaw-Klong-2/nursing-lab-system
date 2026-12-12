# Graph Report - admin_only_menu  (2026-12-12)

## Corpus Check
- 372 files · ~964,746 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2131 nodes · 6465 edges · 111 communities (87 shown, 24 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f4aff5e4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- ku-drive.ts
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
- xlsx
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
- CourseEnrollmentModal.tsx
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
- build_student_ui_mockups.js
- items/bulk/route.ts
- version-bump.mjs
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- broadcast/route.ts
- capture_with_demo.js
- ref_path
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- quick-action/route.ts
- check_drive_meta.js
- borrow/page.tsx
- borrow/[id]/route.ts
- ProcurementSubItem
- ChatMarkdown.tsx
- build_student_ui_mockups.js
- _decompress_limited
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- ebooks/page.tsx
- vercel.json
- ProcurementPreviewModal.tsx
- capture_realistic_overview.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- audit_all_missing_images.js
- fix_fms_reorder.js
- list_consumables.js
- seed_august_ac_logs.js
- resend
- clsx@^2.1.1
- execute_brand_model_fix.js
- google-auth-library
- reorder_sim_and_fms.js
- react-dom
- engines
- seed_demo_manual_data.js
- seed_september_ac_logs.js
- update_ng_images.js
- update_specific_images.js
- update_sam_images.js
- bcryptjs
- exceljs
- prisma@^6.4.1
- @types/qrcode@^1.5.6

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
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `BatchStockInModal()` --calls--> `ThaiDatePicker()`  [EXTRACTED]
  src/components/procurement/BatchStockInModal.tsx → src/components/common/ThaiDatePicker.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (111 total, 24 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (24): next, dynamic, GET(), GET(), DEFAULT_CONFIG, PUT(), DELETE(), PUT() (+16 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (51): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), PosReceiptModalProps, AssetQrModal() (+43 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.13
Nodes (34): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+26 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "useAuth"
Cohesion: 0.08
Nodes (37): recharts, AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), ActivityLogItem, AuditLogsPage(), CoursesPage(), ExecutiveDashboardPage() (+29 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (40): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+32 more)

### Community 8 - "requireActiveActor"
Cohesion: 0.22
Nodes (15): GET(), DELETE(), dynamic, GET(), PATCH(), POST(), GET(), GET() (+7 more)

### Community 9 - "@prisma/client"
Cohesion: 0.11
Nodes (9): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+1 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (37): appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow(), handleApprovalFlow() (+29 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.14
Nodes (37): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS (+29 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.12
Nodes (36): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+28 more)

### Community 14 - "session.ts"
Cohesion: 0.08
Nodes (39): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+31 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "xlsx"
Cohesion: 0.12
Nodes (14): xlsx, fs, masterFiles, path, XLSX, fs, path, prisma (+6 more)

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
Cohesion: 0.11
Nodes (32): isAdminWriteTool(), AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema(), DEEP_MODELS (+24 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.16
Nodes (26): ApprovalsPage(), BorrowPage(), DashboardPage(), SchedulePage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), CourseBudgetDonut(), CourseBudgetDonutProps (+18 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "lucide-react"
Cohesion: 0.13
Nodes (22): react, BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), CartItem, PosPage(), PracticeBookingContent(), PracticeBookingPage() (+14 more)

### Community 26 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, docx@^9.8.1, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, @prisma/adapter-pg@^6.19.3 (+15 more)

### Community 27 - "rounds/[id]/route.ts"
Cohesion: 0.27
Nodes (8): DELETE(), dynamic, GET(), parseOptionalDate(), PATCH(), dynamic, POST(), generateNextTorCode()

### Community 28 - "CourseEnrollmentModal.tsx"
Cohesion: 0.32
Nodes (7): CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText(), SystemStudent

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.18
Nodes (27): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+19 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (30): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModal(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce() (+22 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.18
Nodes (37): formatDigits(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable(), CELL_BORDERS (+29 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.50
Nodes (7): dynamic, POST(), buildBorrowerSnapshotFromProfile(), generateNextRoundCode(), getActiveSignersConfig(), DEFAULT_BORROWER_PROFILE, getCurrentThaiFiscalYear()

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
Cohesion: 0.14
Nodes (38): POST(), POST(), dynamic, POST(), POST(), POST(), POST(), PUT() (+30 more)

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

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (33): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+25 more)

### Community 43 - "react"
Cohesion: 0.16
Nodes (12): PublicConsumablePage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, MobileCabinetAuditModal(), MobileCabinetAuditModalProps, REASON_OPTIONS (+4 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.09
Nodes (37): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AppLauncherModal(), AppLauncherModalProps, AppLayoutContent(), Navbar(), NavbarProps (+29 more)

### Community 45 - "auth-security.ts"
Cohesion: 0.17
Nodes (14): POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow(), normalizeRole(), POST() (+6 more)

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
Cohesion: 0.14
Nodes (17): dynamic, MODELS, POST(), GET(), POST(), GET(), POST(), dynamic (+9 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "room-schedules/route.ts"
Cohesion: 0.25
Nodes (8): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch(), assembleUserScopedContext(), UserScopedSystemContext, getBangkokParts()

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 57 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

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
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.13
Nodes (25): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), GET() (+17 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "broadcast/route.ts"
Cohesion: 0.36
Nodes (6): GET(), POST(), PUT(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "ref_path"
Cohesion: 0.13
Nodes (10): allFiles, getFiles(), results, fs, path, wranglerPath, path, prisma (+2 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.11
Nodes (38): POST(), getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager() (+30 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.15
Nodes (6): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64

### Community 71 - "quick-action/route.ts"
Cohesion: 0.16
Nodes (20): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+12 more)

### Community 73 - "borrow/page.tsx"
Cohesion: 0.13
Nodes (15): lucide-react, AdminErrorProps, DispenseCenterPage(), QueueItem, GlobalErrorProps, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal() (+7 more)

### Community 74 - "borrow/[id]/route.ts"
Cohesion: 0.11
Nodes (21): GET(), POST(), BorrowActionError, PUT(), GET(), DELETE(), PUT(), POST() (+13 more)

### Community 75 - "ProcurementSubItem"
Cohesion: 0.33
Nodes (6): TorPickedResult, SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor, ProcurementSubItem

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "build_student_ui_mockups.js"
Cohesion: 0.09
Nodes (16): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+8 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.06
Nodes (33): calculateHours(), DELETE(), POST(), dynamic, POST(), StockInEntryInput, DELETE(), dynamic (+25 more)

### Community 83 - "ebooks/page.tsx"
Cohesion: 0.10
Nodes (24): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+16 more)

### Community 86 - "ProcurementPreviewModal.tsx"
Cohesion: 0.47
Nodes (5): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), escapeXmlText(), generateStep2Kong006DocxBlob()

### Community 87 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "ViewerModeGuard.tsx"
Cohesion: 0.12
Nodes (22): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG (+14 more)

### Community 90 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 97 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 99 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `requireActiveActor`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `xlsx`, `app/page.tsx`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `rounds/[id]/route.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `procurement-server.ts`, `createNotification`, `ac-memo-docx.ts`, `react`, `Sidebar.tsx`, `auth-security.ts`, `devDependencies`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `date-time-utils.ts`, `broadcast/route.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `quick-action/route.ts`, `borrow/page.tsx`, `borrow/[id]/route.ts`, `ChatMarkdown.tsx`, `upload/route.ts`, `logActivity`, `ebooks/page.tsx`, `ViewerModeGuard.tsx`?**
  _High betweenness centrality (0.222) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.03956043956043956 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `requireActiveActor`, `course-subgroup-utils.ts`, `xlsx`, `dependencies`, `rounds/[id]/route.ts`, `procurement-server.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_path`, `borrow/[id]/route.ts`, `logActivity`, `sync_master_excel_from_db.js`, `audit_all_missing_images.js`, `fix_fms_reorder.js`, `list_consumables.js`, `seed_august_ac_logs.js`, `execute_brand_model_fix.js`, `reorder_sim_and_fms.js`, `seed_demo_manual_data.js`, `seed_september_ac_logs.js`, `update_ng_images.js`, `update_specific_images.js`, `update_sam_images.js`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `invalidateCache`, `requireActiveActor`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `date-time-utils.ts`, `session.ts`, `chatbot-gemini.ts`, `google-drive.ts`, `rounds/[id]/route.ts`, `procurement-server.ts`, `createNotification`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `auth-security.ts`, `chatbot/route.ts`, `room-schedules/route.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `broadcast/route.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12682926829268293 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._