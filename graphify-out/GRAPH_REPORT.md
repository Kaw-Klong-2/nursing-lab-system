# Graph Report - LAB-system  (2026-12-08)

## Corpus Check
- 355 files · ~945,656 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2035 nodes · 6024 edges · 93 communities (80 shown, 13 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `26aadb89`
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
- practice/page.tsx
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
- feedback/route.ts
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
- course-subgroup-utils.ts
- requireActiveActor
- BorrowCatalogBrowser.tsx
- xlsx
- chatbot-tools.ts
- room-schedules/route.ts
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
- build_student_ui_mockups.js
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
- xlsx
- reminders/route.ts
- check_drive_meta.js
- docx
- ref_path
- enrollments/route.ts
- prisma@^6.4.1
- capture_student_main_dashboard.js
- ChatMarkdown.tsx
- @prisma/adapter-pg
- react
- _logical_statements
- postcss.config.mjs
- react-dom
- vercel.json
- resend
- generate_step_by_step_visual_guide.js
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- auth-context.tsx
- version-bump.mjs
- GoogleDriveSetupModal.tsx

## God Nodes (most connected - your core abstractions)
1. `next` - 175 edges
2. `prisma` - 130 edges
3. `react` - 110 edges
4. `invalidateCache()` - 109 edges
5. `formatUserName()` - 107 edges
6. `useAuth()` - 105 edges
7. `lucide-react` - 104 edges
8. `LoadingSpinner()` - 76 edges
9. `logActivity()` - 73 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `extractCleanCode()`  [EXTRACTED]
  src/app/api/pos/scan/route.ts → src/lib/scanner-utils.ts
- `POST()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/storage/locations/[id]/assign/route.ts → src/lib/cache.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (93 total, 13 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (15): next, dynamic, dynamic, dynamic, dynamic, dynamic, GET(), POST() (+7 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.11
Nodes (36): qrcode, InventoryPage(), RepackPage(), TableLoadingRow(), ConsumableDetailModal(), ConsumableDetailModalProps, PosReceiptModalProps, AssetQrModal() (+28 more)

### Community 2 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 3 - "session.ts"
Cohesion: 0.07
Nodes (42): GET(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+34 more)

### Community 4 - "chatbot-engine.ts"
Cohesion: 0.11
Nodes (40): assembleUserScopedContext(), UserScopedSystemContext, appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies() (+32 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "invalidateCache"
Cohesion: 0.07
Nodes (41): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+33 more)

### Community 7 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 8 - "invalidateCache"
Cohesion: 0.09
Nodes (21): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), POST(), DELETE() (+13 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (27): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+19 more)

### Community 10 - "practice/page.tsx"
Cohesion: 0.20
Nodes (16): html5-qrcode, CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), QrScannerModal(), startScanner() (+8 more)

### Community 11 - "createNotification"
Cohesion: 0.28
Nodes (19): POST(), POST(), POST(), POST(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, MinimalUserRoleInfo (+11 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.12
Nodes (41): exceljs, DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage() (+33 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "chatbot-gemini.ts"
Cohesion: 0.14
Nodes (26): GET(), isAdminWriteTool(), buildDailyBriefing(), DEFAULT_AI_CONFIG, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents() (+18 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "quick-action/route.ts"
Cohesion: 0.20
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "date-time-utils.ts"
Cohesion: 0.14
Nodes (21): GET(), GET(), GET(), parseDateAsUtcMidnight(), POST(), BatchRoomBookingError, BatchSlotItem, ConflictedSlotItem (+13 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "executive/stats/route.ts"
Cohesion: 0.10
Nodes (23): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, AssignItemsModal(), AssignItemsModalProps, CabinetFormModal() (+15 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 24 - "google-drive.ts"
Cohesion: 0.13
Nodes (32): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+24 more)

### Community 25 - "useAuth"
Cohesion: 0.08
Nodes (40): recharts, AdminFeedbackPage(), AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+32 more)

### Community 26 - "package.json"
Cohesion: 0.10
Nodes (27): author, description, devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1 (+19 more)

### Community 27 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, bcryptjs@^3.0.3, clsx@^2.1.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, jspdf@^4.2.1, lucide-react@^0.475.0 (+16 more)

### Community 28 - "scripts"
Cohesion: 0.08
Nodes (24): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+16 more)

### Community 29 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.23
Nodes (23): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal(), ServiceRecordFormModalProps (+15 more)

### Community 31 - "chatbot.ts"
Cohesion: 0.13
Nodes (34): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+26 more)

### Community 32 - "app/page.tsx"
Cohesion: 0.16
Nodes (17): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage(), CalendarHoverCard() (+9 more)

### Community 33 - "maintenance-attachments.ts"
Cohesion: 0.15
Nodes (24): compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, GoogleDriveUploadInput (+16 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.09
Nodes (25): args, browserCandidates, browserPath, buildVisualLines(), __dirname, escapeHtml(), __filename, first10Pages (+17 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "course-subgroup-utils.ts"
Cohesion: 0.36
Nodes (7): GET(), DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY, UNASSIGNED_SUBGROUP_LABEL

### Community 38 - "requireActiveActor"
Cohesion: 0.14
Nodes (17): GET(), GET(), PUT(), POST(), POST(), dynamic, POST(), GET() (+9 more)

### Community 39 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (20): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+12 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "chatbot-tools.ts"
Cohesion: 0.21
Nodes (13): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+5 more)

### Community 42 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 43 - "react"
Cohesion: 0.16
Nodes (11): PublicConsumablePage(), MaintenanceReportContent(), MaintenanceReportPage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, MobileCabinetAuditModal() (+3 more)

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
Cohesion: 0.15
Nodes (17): FeedbackRecord, FeedbackSummary, DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext, PostActionFeedbackModal(), FEEDBACK_CATEGORY_LABELS (+9 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

### Community 56 - "borrow/page.tsx"
Cohesion: 0.12
Nodes (36): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), BulkAllocationReturnModal() (+28 more)

### Community 57 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 58 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 59 - "maintenance/[id]/route.ts"
Cohesion: 0.15
Nodes (18): dynamic, PUT(), dynamic, PUT(), dynamic, POST(), dynamic, GET() (+10 more)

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
Cohesion: 0.26
Nodes (12): GET(), BorrowActionError, PUT(), PUT(), PUT(), canUserApprove(), parseBangkokDateTime(), allocateAndCheckoutEquipmentItem() (+4 more)

### Community 65 - "notifications.ts"
Cohesion: 0.11
Nodes (25): GET(), POST(), PUT(), POST(), POST(), GET(), ALL_APPROVAL_SCOPES, ApprovalScopeType (+17 more)

### Community 66 - "auth-security.ts"
Cohesion: 0.18
Nodes (17): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+9 more)

### Community 67 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 68 - "platform-integrity.ts"
Cohesion: 0.06
Nodes (45): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+37 more)

### Community 69 - "chatbot-admin-actions.ts"
Cohesion: 0.26
Nodes (12): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+4 more)

### Community 70 - "xlsx"
Cohesion: 0.08
Nodes (18): xlsx, fs, path, prisma, { PrismaClient }, xlsx, fs, path (+10 more)

### Community 71 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

### Community 74 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 75 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 77 - "capture_student_main_dashboard.js"
Cohesion: 0.06
Nodes (22): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+14 more)

### Community 78 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 80 - "react"
Cohesion: 0.12
Nodes (21): lucide-react, react, AdminErrorProps, BorrowRequestContent(), BorrowRequestPage(), GlobalErrorProps, PracticeKitsPage(), PracticeBookingContent() (+13 more)

### Community 87 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 90 - "auth-context.tsx"
Cohesion: 0.08
Nodes (38): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), AppLauncherModal() (+30 more)

### Community 91 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 92 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `NotificationBell.tsx`, `session.ts`, `invalidateCache`, `invalidateCache`, `practice/page.tsx`, `createNotification`, `academicTerm.ts`, `ac-memo-docx.ts`, `chatbot-gemini.ts`, `quick-action/route.ts`, `date-time-utils.ts`, `executive/stats/route.ts`, `feedback/route.ts`, `google-drive.ts`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`, `chatbot.ts`, `app/page.tsx`, `course-subgroup-utils.ts`, `requireActiveActor`, `BorrowCatalogBrowser.tsx`, `room-schedules/route.ts`, `react`, `feedback/page.tsx`, `borrow/page.tsx`, `ku-drive.ts`, `items/bulk/route.ts`, `maintenance/[id]/route.ts`, `upload/route.ts`, `borrow/[id]/route.ts`, `notifications.ts`, `auth-security.ts`, `platform-integrity.ts`, `xlsx`, `reminders/route.ts`, `enrollments/route.ts`, `ChatMarkdown.tsx`, `react`, `auth-context.tsx`?**
  _High betweenness centrality (0.229) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04135802469135803 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `borrow/[id]/route.ts`, `next`, `course-subgroup-utils.ts`, `xlsx`, `xlsx`, `ref_path`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `package.json`, `dependencies`, `ref_fs`, `restore-backup.mjs`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1090146750524109 - nodes in this community are weakly interconnected._
- **Why does `xlsx` connect `xlsx` to `inventory/page.tsx`, `xlsx`, `ref_path`, `academicTerm.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `react`, `generate_sample_excel_reports.js`, `feedback/page.tsx`, `update_riester_omron.js`, `useAuth`, `package.json`, `dependencies`, `ref_fs`, `maintenance/page.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07364114552893045 - nodes in this community are weakly interconnected._
- **Should `chatbot-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11184939091915837 - nodes in this community are weakly interconnected._