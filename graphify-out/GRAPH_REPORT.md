# Graph Report - LAB-system  (2026-12-12)

## Corpus Check
- 363 files · ~989,731 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2200 nodes · 6308 edges · 100 communities (85 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b2e3c79`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- executive/stats/route.ts
- auth-security.ts
- chatbot.ts
- drawio_extract.py
- user-utils.ts
- logActivity
- ku-drive.ts
- @prisma/client
- chatbot-engine.ts
- course-subgroup-utils.ts
- academicTerm.ts
- ac-memo-docx.ts
- session.ts
- Diagram
- notifications.ts
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- requisitions/page.tsx
- google-drive.ts
- capture_realistic_overview.js
- dependencies
- react
- formatUserName
- build-student-manual-v214.mjs
- maintenance/page.tsx
- maintenance-attachments.ts
- invalidateCache
- reorder_sim_and_fms.js
- render_system_flow.js
- generate-dip-copyright-pdf.mjs
- compilerOptions
- notifications.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- LoadingSpinner
- cache.ts
- Sidebar.tsx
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
- generate-student-summary-flow-v214.mjs
- maintenance/[id]/route.ts
- platform-integrity.ts
- getSessionFromRequest
- chatbot-tools.ts
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- verify-integrity.mjs
- build_student_manual_assets.js
- date-time-utils.ts
- capture_with_demo.js
- room-schedules/route.ts
- NotificationBell.tsx
- enrollments/route.ts
- ref_fs
- borrow/[id]/route.ts
- check_drive_meta.js
- reminders/route.ts
- ref_path
- auth-context.tsx
- repack/route.ts
- capture_realistic_overview.js
- _logical_statements
- @opennextjs/cloudflare
- jspdf
- GoogleDriveSetupModal.tsx
- postcss.config.mjs
- @prisma/adapter-pg
- vercel.json
- prisma@^6.4.1
- generate_step_by_step_visual_guide.js
- tailwindcss
- engines
- practice/page.tsx
- upload/route.ts
- bcryptjs
- ChatMarkdown.tsx
- tailwind-merge@^3.0.1
- google-auth-library
- wrangler@^4.151.1
- capture-student-manual-v214.mjs
- generate-student-flowcharts-v214.mjs
- help/page.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 176 edges
2. `prisma` - 130 edges
3. `react` - 111 edges
4. `invalidateCache()` - 109 edges
5. `useAuth()` - 107 edges
6. `formatUserName()` - 107 edges
7. `lucide-react` - 105 edges
8. `LoadingSpinner()` - 73 edges
9. `logActivity()` - 73 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `ExecutiveDashboardPage()` --calls--> `ChartMotionCard()`  [EXTRACTED]
  src/app/executive/page.tsx → src/components/executive/ChartMotionCard.tsx
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/items/route.ts → src/lib/cache.ts
- `ExecutiveDashboardPage()` --calls--> `formatImageUrl()`  [EXTRACTED]
  src/app/executive/page.tsx → src/lib/image-helper.ts
- `ExecutiveDashboardPage()` --calls--> `getDocumentProvenanceMeta()`  [EXTRACTED]
  src/app/executive/page.tsx → src/lib/platform-integrity.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (100 total, 15 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (16): next, extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST(), dynamic, dynamic, dynamic (+8 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.11
Nodes (32): qrcode, RepackPage(), PosReceiptModal(), PosReceiptModalProps, AssetQrModal(), AssetQrModalProps, BatchAssetStickerModal(), BatchAssetStickerModalProps (+24 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.14
Nodes (16): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, ChartMotionCard(), ChartMotionCardProps, CODE_TO_GROUP_MAP (+8 more)

### Community 3 - "auth-security.ts"
Cohesion: 0.14
Nodes (18): POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), GET(), extractUserFromRow(), normalizeRole(), POST() (+10 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "user-utils.ts"
Cohesion: 0.20
Nodes (13): ApprovalsPage(), ALL_APPROVAL_SCOPES, ApprovalScopeType, formatApprovalScopeBadge(), getEffectiveScopes(), SCOPE_LABELS, ACADEMIC_PREFIXES, formatApproverDisplay() (+5 more)

### Community 7 - "logActivity"
Cohesion: 0.10
Nodes (21): calculateHours(), DELETE(), POST(), DELETE(), PUT(), DEFAULT_CONFIG, PUT(), DELETE() (+13 more)

### Community 8 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "course-subgroup-utils.ts"
Cohesion: 0.36
Nodes (7): GET(), DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL

### Community 12 - "academicTerm.ts"
Cohesion: 0.13
Nodes (40): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), CourseEnrollmentModal() (+32 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "session.ts"
Cohesion: 0.09
Nodes (36): POST(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+28 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "notifications.ts"
Cohesion: 0.13
Nodes (23): GET(), POST(), PUT(), POST(), POST(), GET(), getRenderedNotification(), interpolateVariables() (+15 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "app/page.tsx"
Cohesion: 0.11
Nodes (24): DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage() (+16 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.18
Nodes (19): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+11 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "requisitions/page.tsx"
Cohesion: 0.19
Nodes (17): lucide-react, BorrowRequestContent(), BorrowRequestPage(), PracticeBookingContent(), PracticeBookingPage(), RequisitionsPage(), CourseSubGroupSelector(), CourseSubGroupSelectorProps (+9 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+17 more)

### Community 27 - "react"
Cohesion: 0.08
Nodes (25): react, AdminErrorProps, GlobalErrorProps, CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, Navbar() (+17 more)

### Community 28 - "formatUserName"
Cohesion: 0.11
Nodes (23): BorrowPage(), DispenseCenterPage(), QueueItem, BorrowSlipVerificationPage(), UniversalVerificationPage(), BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal() (+15 more)

### Community 29 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.23
Nodes (23): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal(), ServiceRecordFormModalProps (+15 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.17
Nodes (23): InventoryPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, extractGoogleDriveFileId() (+15 more)

### Community 32 - "invalidateCache"
Cohesion: 0.08
Nodes (28): POST(), PUT(), POST(), DELETE(), PATCH(), PUT(), DELETE(), POST() (+20 more)

### Community 33 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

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
Cohesion: 0.21
Nodes (28): GET(), POST(), POST(), POST(), POST(), POST(), PUT(), POST() (+20 more)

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
Cohesion: 0.13
Nodes (25): AdminCatalogSandboxPage(), PublicConsumablePage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey (+17 more)

### Community 42 - "LoadingSpinner"
Cohesion: 0.09
Nodes (34): recharts, xlsx, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+26 more)

### Community 43 - "cache.ts"
Cohesion: 0.18
Nodes (16): GET(), GET(), GET(), computeConsumableStock(), GET(), POST(), GET(), GET() (+8 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.08
Nodes (38): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+30 more)

### Community 45 - "quick-action/route.ts"
Cohesion: 0.28
Nodes (13): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), generateQrCodeDataUrl(), sendApprovalNotificationWithQrEmail() (+5 more)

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

### Community 52 - "chatbot/route.ts"
Cohesion: 0.17
Nodes (15): GET(), PUT(), POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing() (+7 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "generate-student-summary-flow-v214.mjs"
Cohesion: 0.08
Nodes (23): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+15 more)

### Community 56 - "maintenance/[id]/route.ts"
Cohesion: 0.21
Nodes (15): DELETE(), dynamic, PUT(), dynamic, PUT(), dynamic, GET(), POST() (+7 more)

### Community 57 - "platform-integrity.ts"
Cohesion: 0.10
Nodes (26): metadata, RootLayout(), viewport, LoginPage(), checkDomAttribution(), isElementVisuallyIntact(), PlatformIntegrityGuard(), PlatformIntegrityGuardProps (+18 more)

### Community 58 - "getSessionFromRequest"
Cohesion: 0.13
Nodes (14): GET(), POST(), POST(), POST(), PATCH(), ReclassifyTarget, GET(), PUT() (+6 more)

### Community 59 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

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
Cohesion: 0.12
Nodes (26): GET(), GET(), dynamic, POST(), GET(), parseDateAsUtcMidnight(), POST(), BatchRoomBookingError (+18 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+17 more)

### Community 69 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 70 - "ref_fs"
Cohesion: 0.07
Nodes (18): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+10 more)

### Community 71 - "borrow/[id]/route.ts"
Cohesion: 0.32
Nodes (10): BorrowActionError, PUT(), PUT(), canUserApprove(), allocateAndCheckoutEquipmentItem(), DispenseActionError, dispenseConsumableItemFifo(), generateUniqueRequestNumber() (+2 more)

### Community 73 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

### Community 74 - "ref_path"
Cohesion: 0.08
Nodes (17): allFiles, getFiles(), results, fs, path, prisma, { PrismaClient }, xlsx (+9 more)

### Community 75 - "auth-context.tsx"
Cohesion: 0.07
Nodes (44): AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod() (+36 more)

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.07
Nodes (21): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+13 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 87 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 90 - "practice/page.tsx"
Cohesion: 0.21
Nodes (16): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), QrScannerModal(), startScanner() (+8 more)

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
Cohesion: 0.14
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `executive/stats/route.ts`, `auth-security.ts`, `chatbot.ts`, `user-utils.ts`, `logActivity`, `ku-drive.ts`, `course-subgroup-utils.ts`, `academicTerm.ts`, `ac-memo-docx.ts`, `session.ts`, `notifications.ts`, `app/page.tsx`, `requisitions/page.tsx`, `google-drive.ts`, `dependencies`, `react`, `formatUserName`, `maintenance/page.tsx`, `invalidateCache`, `notifications.ts`, `BorrowCatalogBrowser.tsx`, `LoadingSpinner`, `cache.ts`, `Sidebar.tsx`, `quick-action/route.ts`, `devDependencies`, `chatbot/route.ts`, `maintenance/[id]/route.ts`, `platform-integrity.ts`, `getSessionFromRequest`, `date-time-utils.ts`, `room-schedules/route.ts`, `NotificationBell.tsx`, `enrollments/route.ts`, `borrow/[id]/route.ts`, `reminders/route.ts`, `auth-context.tsx`, `repack/route.ts`, `practice/page.tsx`, `upload/route.ts`, `ChatMarkdown.tsx`, `help/page.tsx`?**
  _High betweenness centrality (0.222) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04350877192982456 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `reorder_sim_and_fms.js`, `ref_fs`, `borrow/[id]/route.ts`, `xlsx`, `ref_path`, `course-subgroup-utils.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `capture-student-manual-v214.mjs`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `dependencies`, `restore-backup.mjs`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1126530612244898 - nodes in this community are weakly interconnected._
- **Why does `xlsx` connect `LoadingSpinner` to `reorder_sim_and_fms.js`, `executive/stats/route.ts`, `inventory/page.tsx`, `ref_fs`, `xlsx`, `ref_path`, `auth-context.tsx`, `academicTerm.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `update_riester_omron.js`, `requisitions/page.tsx`, `dependencies`, `maintenance/page.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `executive/stats/route.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `auth-security.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._