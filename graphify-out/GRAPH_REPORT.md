# Graph Report - LAB-system  (2026-12-09)

## Corpus Check
- 361 files · ~981,912 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2159 nodes · 6266 edges · 101 communities (89 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e41ffbb`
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
- formatImageUrl
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- academicTerm.ts
- ac-memo-docx.ts
- session.ts
- Diagram
- broadcast/route.ts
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
- practice/page.tsx
- executive/page.tsx
- build-student-manual-v214.mjs
- maintenance/page.tsx
- maintenance-attachments.ts
- cache.ts
- system-info.ts
- render_system_flow.js
- generate-dip-copyright-pdf.mjs
- compilerOptions
- notifications.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- package.json
- react
- ku-drive.ts
- quick-action/route.ts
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
- verify-integrity.mjs
- build_student_manual_assets.js
- date-time-utils.ts
- capture_with_demo.js
- capture_student_main_dashboard.js
- NotificationBell.tsx
- getSessionFromRequest
- ref_fs
- capture_real_system_steps.js
- check_drive_meta.js
- render_vertical_flowchart.js
- ref_path
- sync_master_excel_images.js
- room-schedules/route.ts
- capture_realistic_overview.js
- parse-service-record/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- feedback/route.ts
- postcss.config.mjs
- layout.tsx
- vercel.json
- test/route.ts
- _logical_statements
- tailwindcss
- cleanup_demo_data.js
- list_consumables.js
- seed_august_ac_logs.js
- seed_september_ac_logs.js
- @types/qrcode@^1.5.6
- ChatMarkdown.tsx
- resend
- capture-student-manual-v214.mjs
- generate-student-flowcharts-v214.mjs
- help/page.tsx
- reorder_sim_and_fms.js
- sync_master_excel_from_db.js

## God Nodes (most connected - your core abstractions)
1. `next` - 176 edges
2. `prisma` - 130 edges
3. `react` - 111 edges
4. `invalidateCache()` - 109 edges
5. `useAuth()` - 107 edges
6. `formatUserName()` - 107 edges
7. `lucide-react` - 105 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 73 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `parseBangkokDateTime()`  [EXTRACTED]
  src/app/api/borrow/availability/route.ts → src/lib/date-time-utils.ts
- `PATCH()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/courses/[id]/route.ts → src/lib/cache.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/courses/[id]/route.ts → src/lib/cache.ts
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/items/route.ts → src/lib/cache.ts
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/storage/locations/[id]/assign/route.ts → src/lib/cache.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (101 total, 12 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (19): next, GET(), POST(), GET(), GET(), POST(), dynamic, dynamic (+11 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.12
Nodes (32): qrcode, InventoryPage(), RepackPage(), TableLoadingRow(), PosReceiptModalProps, AssetQrModal(), AssetQrModalProps, BatchAssetStickerModal() (+24 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "platform-integrity.ts"
Cohesion: 0.13
Nodes (21): checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps, computeIntegrityDigest(), DIGEST_REGISTRY, INTEGRITY_ERROR_CODE, IntegrityCheckResult (+13 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "useAuth"
Cohesion: 0.09
Nodes (35): AdminFeedbackPage(), AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+27 more)

### Community 7 - "invalidateCache"
Cohesion: 0.06
Nodes (47): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), PUT(), POST() (+39 more)

### Community 8 - "formatImageUrl"
Cohesion: 0.16
Nodes (14): PublicAssetPage(), PublicConsumablePage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, ConsumableDetailModal(), ConsumableDetailModalProps (+6 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (23): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+15 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.14
Nodes (16): GET(), DELETE(), PATCH(), PUT(), DELETE(), POST(), PUT(), requireStaff() (+8 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.17
Nodes (31): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey(), PracticeHoursSummary() (+23 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "session.ts"
Cohesion: 0.10
Nodes (29): POST(), POST(), POST(), POST(), decodePortalTokenPayload(), POST(), getAttemptTracker(), POST() (+21 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "broadcast/route.ts"
Cohesion: 0.36
Nodes (6): GET(), POST(), PUT(), GET(), dispatchBroadcastMessage(), processScheduledBroadcasts()

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (21): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_callout(), add_chapter_banner(), add_figure() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.19
Nodes (19): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+11 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "borrow/page.tsx"
Cohesion: 0.11
Nodes (37): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, BorrowSlipVerificationPage(), UniversalVerificationPage(), BulkAllocationReturnModal(), BulkAllocationReturnModalProps (+29 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.17
Nodes (27): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, base64UrlEncode(), buildSafeDriveFileName() (+19 more)

### Community 25 - "lucide-react"
Cohesion: 0.18
Nodes (17): lucide-react, BorrowRequestContent(), BorrowRequestPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupOption, CourseSubGroupSelector() (+9 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+16 more)

### Community 27 - "practice/page.tsx"
Cohesion: 0.18
Nodes (17): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), QrScannerModal() (+9 more)

### Community 28 - "executive/page.tsx"
Cohesion: 0.10
Nodes (30): recharts@^3.10.1, recharts, xlsx, CoursesPage(), ExecutiveDashboardPage(), DashboardPage(), ReportsPage(), CourseBreakdownModal() (+22 more)

### Community 29 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (25): BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy, completePdfThai (+17 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.26
Nodes (17): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+9 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (24): compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, GoogleDriveUploadInput (+16 more)

### Community 32 - "cache.ts"
Cohesion: 0.18
Nodes (14): GET(), GET(), GET(), computeConsumableStock(), GET(), POST(), GET(), GET() (+6 more)

### Community 33 - "system-info.ts"
Cohesion: 0.27
Nodes (6): dynamic, LoginPage(), SYSTEM_INFO, APP_BUILD_DATE, APP_SUITE_NAME, APP_VERSION

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "notifications.ts"
Cohesion: 0.11
Nodes (49): BorrowActionError, PUT(), POST(), POST(), dynamic, POST(), POST(), POST() (+41 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 39 - "scripts"
Cohesion: 0.08
Nodes (24): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+16 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 42 - "package.json"
Cohesion: 0.11
Nodes (18): author, bcryptjs@^3.0.3, jspdf@^4.2.1, @prisma/adapter-pg@^6.19.3, web-push@^3.6.7, wrangler@^4.151.1, description, engines (+10 more)

### Community 43 - "react"
Cohesion: 0.15
Nodes (12): react, AdminErrorProps, GlobalErrorProps, AssignItemsModal(), AssignItemsModalProps, CabinetFormModal(), CabinetFormModalProps, CabinetQrPrintModal() (+4 more)

### Community 44 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 45 - "quick-action/route.ts"
Cohesion: 0.16
Nodes (20): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), POST(), POST() (+12 more)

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
Cohesion: 0.11
Nodes (19): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+11 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "chatbot/route.ts"
Cohesion: 0.19
Nodes (13): POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor() (+5 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.18
Nodes (21): dynamic, PUT(), dynamic, GET(), POST(), ServiceRecordFormModal(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+13 more)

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
Cohesion: 0.33
Nodes (10): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+2 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "date-time-utils.ts"
Cohesion: 0.11
Nodes (30): GET(), GET(), PUT(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth() (+22 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.05
Nodes (78): FeedbackRecord, FeedbackSummary, SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl() (+70 more)

### Community 69 - "getSessionFromRequest"
Cohesion: 0.12
Nodes (24): POST(), POST(), dynamic, GET(), DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey() (+16 more)

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, fs, path, prisma, { PrismaClient }, xlsx, diecutBase64, shadowBase64 (+3 more)

### Community 71 - "capture_real_system_steps.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, path, puppeteer, studentUser

### Community 73 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 74 - "ref_path"
Cohesion: 0.14
Nodes (10): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+2 more)

### Community 75 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 76 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, mockBorrowData (+9 more)

### Community 78 - "parse-service-record/route.ts"
Cohesion: 0.38
Nodes (6): ALLOWED_PARSE_MIMES, dynamic, normalizeDateToIso(), PARSE_MODELS, POST(), scoreAssetMatch()

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.33
Nodes (3): nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 83 - "layout.tsx"
Cohesion: 0.31
Nodes (6): metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister()

### Community 86 - "test/route.ts"
Cohesion: 0.43
Nodes (5): POST(), PushNotificationAction, PushPayload, sendPushToMultipleUsers(), sendPushToUser()

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 94 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 1171 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (23): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+15 more)

### Community 1286 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 1911 - "help/page.tsx"
Cohesion: 0.19
Nodes (14): FAQ_CATEGORIES, FaqCategory, StudentHelpCenterPage(), PlatformCopyrightFooter(), MANUAL_CHAPTERS, MANUAL_DOWNLOADS, MANUAL_FAQS, MANUAL_UPDATED_TH (+6 more)

### Community 2536 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 2537 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `platform-integrity.ts`, `chatbot.ts`, `useAuth`, `invalidateCache`, `formatImageUrl`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `broadcast/route.ts`, `app/page.tsx`, `borrow/page.tsx`, `google-drive.ts`, `lucide-react`, `dependencies`, `practice/page.tsx`, `executive/page.tsx`, `maintenance/page.tsx`, `cache.ts`, `system-info.ts`, `notifications.ts`, `package.json`, `react`, `ku-drive.ts`, `quick-action/route.ts`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `ebooks/page.tsx`, `items/bulk/route.ts`, `date-time-utils.ts`, `NotificationBell.tsx`, `getSessionFromRequest`, `room-schedules/route.ts`, `parse-service-record/route.ts`, `upload/route.ts`, `feedback/route.ts`, `layout.tsx`, `test/route.ts`, `ChatMarkdown.tsx`, `help/page.tsx`?**
  _High betweenness centrality (0.221) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.038492381716118684 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `course-subgroup-utils.ts`, `capture-student-manual-v214.mjs`, `dependencies`, `notifications.ts`, `xlsx`, `package.json`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `sync_master_excel_images.js`, `cleanup_demo_data.js`, `list_consumables.js`, `seed_august_ac_logs.js`, `seed_september_ac_logs.js`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11989795918367346 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `executive/stats/route.ts`, `invalidateCache`, `chatbot-engine.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `broadcast/route.ts`, `google-drive.ts`, `practice/page.tsx`, `cache.ts`, `notifications.ts`, `chatbot-sql-engine.ts`, `quick-action/route.ts`, `chatbot/route.ts`, `chatbot-tools.ts`, `maintenance/[id]/route.ts`, `items/bulk/route.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `room-schedules/route.ts`, `parse-service-record/route.ts`, `upload/route.ts`, `feedback/route.ts`, `test/route.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `platform-integrity.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13405797101449277 - nodes in this community are weakly interconnected._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12195121951219512 - nodes in this community are weakly interconnected._