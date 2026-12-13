# Graph Report - admin_only_menu  (2026-12-13)

## Corpus Check
- 384 files · ~1,030,327 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2358 nodes · 6933 edges · 102 communities (87 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d95fdc0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- procurement-server.ts
- invalidateCache
- generate-dip-copyright-pdf.mjs
- @prisma/client
- chatbot-engine.ts
- build-student-manual-v214.mjs
- date-time-utils.ts
- ProcurementRoundWorkspace.tsx
- session.ts
- Diagram
- capture-student-manual-v214.mjs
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
- user-utils.ts
- ThaiDatePicker.tsx
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- broadcast/route.ts
- render_system_flow.js
- notifications.ts
- compilerOptions
- enrollments/route.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- ac-memo-docx.ts
- lucide-react
- Sidebar.tsx
- generate_step_by_step_visual_guide.js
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
- generate-student-flowcharts-v214.mjs
- rounds/[id]/route.ts
- render_vertical_flowchart.js
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- google-auth-library
- capture_with_demo.js
- reorder_sim_and_fms.js
- NotificationBell.tsx
- sync_master_excel_from_db.js
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- ebooks/page.tsx
- ChatMarkdown.tsx
- capture_student_main_dashboard.js
- borrow/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- sync_master_excel_images.js
- vercel.json
- react
- capture_realistic_overview.js
- tailwindcss
- useAuth
- _decompress_limited
- ProcurementPreviewModal.tsx
- items/bulk/route.ts
- audit_all_missing_images.js
- course-subgroup-utils.ts
- GoogleDriveSetupModal.tsx
- engines
- jspdf
- @prisma/adapter-pg
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- prisma@^6.4.1

## God Nodes (most connected - your core abstractions)
1. `next` - 186 edges
2. `prisma` - 139 edges
3. `react` - 118 edges
4. `lucide-react` - 112 edges
5. `invalidateCache()` - 111 edges
6. `useAuth()` - 109 edges
7. `formatUserName()` - 109 edges
8. `logActivity()` - 85 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/inventory-items/route.ts → src/lib/viewer-guard.ts
- `PATCH()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/profiles/route.ts → src/lib/viewer-guard.ts
- `DELETE()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/profiles/route.ts → src/lib/viewer-guard.ts
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (102 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (20): next, dynamic, GET(), dynamic, dynamic, dynamic, dynamic, dynamic (+12 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.07
Nodes (56): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), TableLoadingRow() (+48 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (37): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+29 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.09
Nodes (30): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), digest(), Edge, _escape_inline() (+22 more)

### Community 6 - "procurement-server.ts"
Cohesion: 0.16
Nodes (19): DELETE(), dynamic, GET(), PATCH(), POST(), dynamic, GET(), POST() (+11 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (43): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+35 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+17 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.17
Nodes (33): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey() (+25 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.13
Nodes (36): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+28 more)

### Community 14 - "session.ts"
Cohesion: 0.05
Nodes (63): POST(), POST(), POST(), POST(), POST(), POST(), dynamic, GET() (+55 more)

### Community 15 - "Diagram"
Cohesion: 0.10
Nodes (32): classify_shape(), clean_label(), _configure_stdout_utf8(), Diagram, _discard_nonsemantic(), Edge, _edge_operators(), _endpoint_group() (+24 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.05
Nodes (46): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+38 more)

### Community 17 - "analyze"
Cohesion: 0.24
Nodes (9): analyze(), digest(), _escape_markdown(), _escape_table(), load_blocks(), main(), _read_bounded(), shape_family() (+1 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.11
Nodes (23): DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), CalendarHoverCard() (+15 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.13
Nodes (26): dynamic, MODELS, POST(), POST(), isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain() (+18 more)

### Community 22 - "self_check.py"
Cohesion: 0.15
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "formatUserName"
Cohesion: 0.10
Nodes (48): AdminFeedbackPage(), ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), SchedulePage(), BROADCAST_PRESETS (+40 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+17 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.18
Nodes (15): runFallbackKnowledge(), KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS (+7 more)

### Community 28 - "user-utils.ts"
Cohesion: 0.08
Nodes (31): recharts, xlsx, ActivityLogItem, AuditLogsPage(), CoursesPage(), ExecutiveDashboardPage(), ReportsPage(), UsersPage() (+23 more)

### Community 29 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.16
Nodes (26): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal() (+18 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.15
Nodes (44): formatDigits(), toArabicDigits(), toThaiDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks() (+36 more)

### Community 33 - "broadcast/route.ts"
Cohesion: 0.36
Nodes (6): GET(), POST(), PUT(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifications.ts"
Cohesion: 0.15
Nodes (36): POST(), POST(), dynamic, POST(), POST(), POST(), POST(), PUT() (+28 more)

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
Cohesion: 0.08
Nodes (25): scripts, build, build:cf, db:secure, dev, graphify, graphify:build, graphify:explain (+17 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (21): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+13 more)

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.11
Nodes (32): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+24 more)

### Community 43 - "lucide-react"
Cohesion: 0.14
Nodes (15): BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), CartItem, PosPage(), PracticeBookingContent(), PracticeBookingPage(), CourseSubGroupSelector() (+7 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.15
Nodes (22): AppLauncherModal(), AppLauncherModalProps, NavbarProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory() (+14 more)

### Community 45 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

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
Cohesion: 0.10
Nodes (25): author, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1 (+17 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "requireActiveActor"
Cohesion: 0.09
Nodes (33): dynamic, POST(), StockInEntryInput, DELETE(), dynamic, PATCH(), dynamic, GET() (+25 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.30
Nodes (12): dynamic, PUT(), dynamic, GET(), POST(), isSafeAttachmentUrl(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+4 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "rounds/[id]/route.ts"
Cohesion: 0.39
Nodes (7): dynamic, GET(), parseOptionalDate(), PATCH(), generateNextTorCode(), computeRoundItemTotals(), mergeParentAndSingleSubName()

### Community 59 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.33
Nodes (10): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+2 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.11
Nodes (30): GET(), GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET() (+22 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 69 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, fs, path, prisma, { PrismaClient }, xlsx, diecutBase64, shadowBase64 (+3 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.16
Nodes (20): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+12 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.14
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

### Community 75 - "ebooks/page.tsx"
Cohesion: 0.10
Nodes (23): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+15 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_student_main_dashboard.js"
Cohesion: 0.09
Nodes (16): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+8 more)

### Community 78 - "borrow/[id]/route.ts"
Cohesion: 0.14
Nodes (17): GET(), BorrowActionError, PUT(), GET(), PUT(), POST(), DELETE(), PUT() (+9 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.06
Nodes (35): calculateHours(), DELETE(), POST(), DELETE(), DELETE(), PUT(), POST(), PATCH() (+27 more)

### Community 83 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 86 - "react"
Cohesion: 0.11
Nodes (18): lucide-react, react, AdminErrorProps, PublicConsumablePage(), GlobalErrorProps, CabinetStoragePage(), RoomStoragePage(), BulkAllocationReturnModalProps (+10 more)

### Community 87 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "useAuth"
Cohesion: 0.06
Nodes (51): FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+43 more)

### Community 91 - "ProcurementPreviewModal.tsx"
Cohesion: 0.47
Nodes (5): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), escapeXmlText(), generateStep2Kong006DocxBlob()

### Community 92 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.33
Nodes (6): GET(), formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL

### Community 100 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `procurement-server.ts`, `invalidateCache`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `app/page.tsx`, `chatbot-gemini.ts`, `formatUserName`, `google-drive.ts`, `dependencies`, `user-utils.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `broadcast/route.ts`, `notifications.ts`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `lucide-react`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `maintenance/[id]/route.ts`, `rounds/[id]/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `ebooks/page.tsx`, `ChatMarkdown.tsx`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `react`, `useAuth`, `items/bulk/route.ts`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.255) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.038850889192886456 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `procurement-server.ts`, `capture-student-manual-v214.mjs`, `ref_path`, `dependencies`, `notifications.ts`, `xlsx`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `rounds/[id]/route.ts`, `restore-backup.mjs`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `ref_fs`, `borrow/[id]/route.ts`, `sync_master_excel_images.js`, `audit_all_missing_images.js`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06523655598001764 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `procurement-server.ts`, `invalidateCache`, `chatbot-engine.ts`, `date-time-utils.ts`, `session.ts`, `google-drive.ts`, `chatbot-tools.ts`, `broadcast/route.ts`, `notifications.ts`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `maintenance/[id]/route.ts`, `rounds/[id]/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `quick-action/route.ts`, `borrow/[id]/route.ts`, `upload/route.ts`, `logActivity`, `items/bulk/route.ts`, `course-subgroup-utils.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11522198731501057 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.08784313725490196 - nodes in this community are weakly interconnected._