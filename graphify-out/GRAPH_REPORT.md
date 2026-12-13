# Graph Report - admin_only_menu  (2026-12-13)

## Corpus Check
- 372 files · ~966,911 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2137 nodes · 6487 edges · 95 communities (80 shown, 15 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4526e3c6`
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
- practice/page.tsx
- @prisma/client
- chatbot-engine.ts
- borrow/page.tsx
- date-time-utils.ts
- ProcurementRoundWorkspace.tsx
- getSessionFromRequest
- Diagram
- sync_master_excel_images.js
- analyze
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- formatUserName
- google-drive.ts
- ref_path
- dependencies
- chatbot-tools.ts
- CourseEnrollmentModal.tsx
- ThaiDatePicker.tsx
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- procurement-server.ts
- render_system_flow.js
- generate_step_by_step_visual_guide.js
- compilerOptions
- enrollments/route.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- ac-memo-docx.ts
- ProcurementPreviewModal.tsx
- lucide-react
- auth-security.ts
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- requireActiveActor
- update_riester_omron.js
- seed.js
- bcryptjs
- maintenance/[id]/route.ts
- clsx@^2.1.1
- items/bulk/route.ts
- version-bump.mjs
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- google-auth-library
- capture_with_demo.js
- @types/qrcode@^1.5.6
- NotificationBell.tsx
- ref_fs
- check_drive_meta.js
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
- capture_realistic_overview.js
- tailwindcss
- ViewerModeGuard.tsx
- sync_master_excel_from_db.js
- auth-context.tsx
- capture_student_main_dashboard.js
- resend
- execute_brand_model_fix.js
- reorder_sim_and_fms.js
- react-dom
- engines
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
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `AdminProcurementPage()` --calls--> `ProcurementRoundWorkspace()`  [EXTRACTED]
  src/app/admin/procurement/page.tsx → src/components/procurement/ProcurementRoundWorkspace.tsx
- `ProcurementRoundWorkspace()` --calls--> `ThaiDatePicker()`  [EXTRACTED]
  src/components/procurement/ProcurementRoundWorkspace.tsx → src/components/common/ThaiDatePicker.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (95 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (14): next, GET(), dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES (+6 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.09
Nodes (44): qrcode, executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), InventoryPage() (+36 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.10
Nodes (23): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, AssignItemsModal(), AssignItemsModalProps, CabinetFormModal() (+15 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "useAuth"
Cohesion: 0.08
Nodes (38): recharts, xlsx, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+30 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (44): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+36 more)

### Community 8 - "practice/page.tsx"
Cohesion: 0.13
Nodes (23): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), PosReceiptModalProps (+15 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (28): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+20 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (39): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+31 more)

### Community 11 - "borrow/page.tsx"
Cohesion: 0.18
Nodes (14): BorrowPage(), DispenseCenterPage(), QueueItem, BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal(), NewAllocationModalProps, AddOnSiteItemsSection() (+6 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.17
Nodes (32): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS (+24 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.12
Nodes (35): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+27 more)

### Community 14 - "getSessionFromRequest"
Cohesion: 0.07
Nodes (47): GET(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+39 more)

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
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.14
Nodes (24): dynamic, MODELS, POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain() (+16 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "formatUserName"
Cohesion: 0.11
Nodes (38): ApprovalsPage(), BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), BorrowSlipVerificationPage() (+30 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (35): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+27 more)

### Community 25 - "ref_path"
Cohesion: 0.13
Nodes (10): allFiles, getFiles(), results, fs, path, wranglerPath, path, prisma (+2 more)

### Community 26 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, docx@^9.8.1, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, @prisma/adapter-pg@^6.19.3 (+15 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.21
Nodes (13): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+5 more)

### Community 28 - "CourseEnrollmentModal.tsx"
Cohesion: 0.32
Nodes (7): CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText(), SystemStudent

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.17
Nodes (28): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), MaintenanceAttachmentUploaderProps (+20 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (28): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModal(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce() (+20 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.16
Nodes (42): formatDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable() (+34 more)

### Community 33 - "procurement-server.ts"
Cohesion: 0.18
Nodes (15): dynamic, parseOptionalDate(), PATCH(), POST(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor (+7 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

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

### Community 43 - "ProcurementPreviewModal.tsx"
Cohesion: 0.33
Nodes (8): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), ProcurementPreviewModalProps, ProcurementRoundWorkspace(), escapeXmlText(), generateStep2Kong006DocxBlob(), ProcurementPreviewType

### Community 44 - "lucide-react"
Cohesion: 0.09
Nodes (39): lucide-react, PublicConsumablePage(), CabinetStoragePage(), RoomStoragePage(), SessionActivityWatcher(), ThemeToggle(), ThemeToggleProps, AppLauncherModal() (+31 more)

### Community 45 - "auth-security.ts"
Cohesion: 0.13
Nodes (19): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+11 more)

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

### Community 52 - "requireActiveActor"
Cohesion: 0.07
Nodes (41): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE() (+33 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.30
Nodes (12): dynamic, PUT(), PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+4 more)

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

### Community 63 - "date-time-utils.ts"
Cohesion: 0.05
Nodes (94): GET(), BorrowActionError, PUT(), POST(), GET(), GET(), POST(), processReminders() (+86 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.11
Nodes (39): POST(), getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager() (+31 more)

### Community 70 - "ref_fs"
Cohesion: 0.11
Nodes (10): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, masterFiles (+2 more)

### Community 75 - "ebooks/page.tsx"
Cohesion: 0.15
Nodes (17): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+9 more)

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
Cohesion: 0.07
Nodes (32): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DEFAULT_CONFIG, PUT() (+24 more)

### Community 83 - "layout.tsx"
Cohesion: 0.16
Nodes (9): react, AdminErrorProps, GlobalErrorProps, metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt() (+1 more)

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

### Community 91 - "auth-context.tsx"
Cohesion: 0.19
Nodes (12): SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive(), IDLE_TIMEOUT_MS (+4 more)

### Community 92 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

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

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `practice/page.tsx`, `@prisma/client`, `borrow/page.tsx`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `getSessionFromRequest`, `app/page.tsx`, `chatbot-gemini.ts`, `formatUserName`, `google-drive.ts`, `dependencies`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `procurement-server.ts`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `lucide-react`, `auth-security.ts`, `devDependencies`, `requireActiveActor`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `ebooks/page.tsx`, `ChatMarkdown.tsx`, `upload/route.ts`, `logActivity`, `layout.tsx`, `ViewerModeGuard.tsx`, `auth-context.tsx`?**
  _High betweenness centrality (0.245) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.043963963963963966 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `sync_master_excel_images.js`, `ref_path`, `dependencies`, `procurement-server.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `date-time-utils.ts`, `sync_master_excel_from_db.js`, `execute_brand_model_fix.js`, `reorder_sim_and_fms.js`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09011776753712238 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `invalidateCache`, `practice/page.tsx`, `@prisma/client`, `chatbot-engine.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `chatbot-gemini.ts`, `google-drive.ts`, `chatbot-tools.ts`, `procurement-server.ts`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `auth-security.ts`, `requireActiveActor`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `upload/route.ts`, `logActivity`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `executive/stats/route.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09655172413793103 - nodes in this community are weakly interconnected._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12311265969802555 - nodes in this community are weakly interconnected._