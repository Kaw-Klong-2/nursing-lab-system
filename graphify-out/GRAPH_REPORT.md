# Graph Report - admin_only_menu  (2026-12-17)

## Corpus Check
- 389 files · ~1,050,367 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 2433 nodes · 7214 edges · 109 communities (93 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1dd20dbd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- course-consumable-memo-docx.ts
- invalidateCache
- generate-dip-copyright-pdf.mjs
- @prisma/client
- chatbot-engine.ts
- build-student-manual-v214.mjs
- date-time-utils.ts
- getSessionFromRequest
- session.ts
- Diagram
- capture-student-manual-v214.mjs
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- getSessionFromRequest
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- feedback/route.ts
- google-drive.ts
- ProcurementRoundWorkspace.tsx
- dependencies
- chatbot-tools.ts
- useAuth
- version-bump.mjs
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- notifications.ts
- render_system_flow.js
- createNotification
- compilerOptions
- enrollments/route.ts
- chatbot-sql-engine.ts
- scripts
- xlsx
- BorrowCatalogBrowser.tsx
- ac-memo-docx.ts
- formatUserName
- Sidebar.tsx
- capture-student-manual-v214.mjs
- generate_consumables_excel.js
- import_consumables.js
- graphify.mjs
- devDependencies
- generate_sample_excel_reports.js
- simulate_full_system.js
- requireActiveActor
- update_riester_omron.js
- seed.js
- chatbot/route.ts
- auth-security.ts
- generate-student-flowcharts-v214.mjs
- rooms/page.tsx
- CourseEnrollmentModal.tsx
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- react
- capture_with_demo.js
- consumable-memo-config/route.ts
- NotificationBell.tsx
- capture_realistic_overview.js
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- execute_brand_model_fix.js
- capture_student_main_dashboard.js
- build_student_ui_mockups.js
- notifyRoles
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- rounds/[id]/route.ts
- vercel.json
- room-schedules/route.ts
- parse-service-record/route.ts
- tailwindcss
- auth-context.tsx
- test/route.ts
- ThaiDatePicker.tsx
- update_equipment_suppliers.js
- ref_path
- course-subgroup-utils.ts
- reminders/route.ts
- PracticeHoursSummary.tsx
- items/bulk/route.ts
- _logical_statements
- list_consumables.js
- seed_demo_manual_data.js
- engines
- jspdf
- update_ng_images.js
- wrangler@^4.151.1
- update_specific_images.js
- clsx@^2.1.1
- resend
- @types/qrcode@^1.5.6

## God Nodes (most connected - your core abstractions)
1. `next` - 187 edges
2. `prisma` - 142 edges
3. `react` - 119 edges
4. `lucide-react` - 113 edges
5. `invalidateCache()` - 113 edges
6. `formatUserName()` - 112 edges
7. `useAuth()` - 109 edges
8. `logActivity()` - 87 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/lib/auth-context.tsx
- `AdminFeedbackPage()` --calls--> `formatUserName()`  [EXTRACTED]
  src/app/admin/feedback/page.tsx → src/lib/user-utils.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (109 total, 16 thin omitted)

### Community 0 - "next"
Cohesion: 0.05
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig (+4 more)

### Community 1 - "escapeHtml"
Cohesion: 0.08
Nodes (50): html5-qrcode@^2.3.8, html5-qrcode, qrcode, GET(), InventoryPage(), CartItem, PosPage(), PracticePage() (+42 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.14
Nodes (18): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, ExecutiveDashboardPage(), ChartMotionCard(), ChartMotionCardProps (+10 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.11
Nodes (40): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow() (+32 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "course-consumable-memo-docx.ts"
Cohesion: 0.14
Nodes (33): CourseConsumableMemoModal(), CourseConsumableMemoModalProps, EditorTab, formatStaffParenName(), makeTermKey(), StaffOption, TermKeyOption, cleanAcSingleSpace() (+25 more)

### Community 7 - "invalidateCache"
Cohesion: 0.06
Nodes (46): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+38 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.05
Nodes (30): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+22 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.21
Nodes (27): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), ACADEMIC_TERM_OPTIONS (+19 more)

### Community 13 - "getSessionFromRequest"
Cohesion: 0.18
Nodes (21): dynamic, PUT(), dynamic, GET(), POST(), ServiceRecordFormModal(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage() (+13 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (53): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+45 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (14): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+6 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "getSessionFromRequest"
Cohesion: 0.11
Nodes (24): GET(), POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload() (+16 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.15
Nodes (23): isAdminWriteTool(), UserScopedSystemContext, buildLabDomainGlossaryPrompt(), resolveEffectiveModelMode(), AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildActionCapabilityGuide() (+15 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 24 - "google-drive.ts"
Cohesion: 0.17
Nodes (27): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, base64UrlEncode(), buildSafeDriveFileName() (+19 more)

### Community 25 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.13
Nodes (36): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, BatchStockInModal(), BatchStockInModalProps, CategoryOption, StockInRowState (+28 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, bcryptjs@^3.0.3, docx@^9.8.1, google-auth-library@^11.2.0, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1, prisma@^6.4.1 (+18 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 28 - "useAuth"
Cohesion: 0.10
Nodes (30): xlsx, AdminFeedbackPage(), AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+22 more)

### Community 29 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.26
Nodes (17): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+9 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (24): compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentUploaderProps, MaintenanceAttachmentViewerModal(), MaintenanceAttachmentViewerModalProps, GoogleDriveUploadInput (+16 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.14
Nodes (46): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), formatDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable() (+38 more)

### Community 33 - "notifications.ts"
Cohesion: 0.14
Nodes (21): GET(), POST(), PUT(), POST(), GET(), ALL_APPROVAL_SCOPES, ApprovalScopeType, SCOPE_LABELS (+13 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "createNotification"
Cohesion: 0.40
Nodes (15): POST(), POST(), POST(), POST(), POST(), validateStudentCourseEnrollment(), resolveCourseSubGroupTag(), sendApprovalRequestEmail() (+7 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "enrollments/route.ts"
Cohesion: 0.32
Nodes (10): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, extractCohortPrefix(), isStudentUser() (+2 more)

### Community 38 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 39 - "scripts"
Cohesion: 0.07
Nodes (28): scripts, build, build:cf, db:secure, demo:student:create, demo:student:delete, demo:student:reset, dev (+20 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.17
Nodes (21): AdminCatalogSandboxPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem (+13 more)

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.09
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 43 - "formatUserName"
Cohesion: 0.08
Nodes (54): POST(), ApprovalsPage(), BorrowPage(), BorrowRequestContent(), BorrowRequestPage(), DispenseCenterPage(), QueueItem, PracticeKitsPage() (+46 more)

### Community 44 - "Sidebar.tsx"
Cohesion: 0.16
Nodes (21): AppLauncherModal(), AppLauncherModalProps, Sidebar(), SidebarProps, getFallbackParentRoute(), NavHistoryEntry, readNavHistory(), SubAppBreadcrumbBar() (+13 more)

### Community 45 - "capture-student-manual-v214.mjs"
Cohesion: 0.13
Nodes (23): BROWSER_PATH, buildDemoData(), CdpClient, CHROME_CANDIDATES, __dirname, dismissPushBanner(), envPath, evalJs() (+15 more)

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
Cohesion: 0.10
Nodes (30): dynamic, GET(), DELETE(), dynamic, GET(), PATCH(), POST(), dynamic (+22 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "chatbot/route.ts"
Cohesion: 0.15
Nodes (16): dynamic, MODELS, POST(), POST(), GET(), POST(), dynamic, POST() (+8 more)

### Community 56 - "auth-security.ts"
Cohesion: 0.14
Nodes (16): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+8 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "rooms/page.tsx"
Cohesion: 0.10
Nodes (25): recharts, DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage() (+17 more)

### Community 59 - "CourseEnrollmentModal.tsx"
Cohesion: 0.24
Nodes (9): exceljs@^4.4.0, exceljs, CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText() (+1 more)

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.10
Nodes (35): getEffectiveScopes(), ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionDeclarationsForActor(), getActionSuggestedLinks(), isTeacherOrApproverActor(), makeActionId() (+27 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.12
Nodes (25): GET(), GET(), dynamic, POST(), GET(), parseDateAsUtcMidnight(), POST(), BatchRoomBookingError (+17 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "react"
Cohesion: 0.09
Nodes (28): lucide-react, react, AdminErrorProps, PublicAssetPage(), PublicConsumablePage(), GlobalErrorProps, MaintenanceReportContent(), MaintenanceReportPage() (+20 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "consumable-memo-config/route.ts"
Cohesion: 0.33
Nodes (9): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), requireAdminActor(), sanitizeConfig(), MemoUrgencyLevel, CourseConsumableMemoConfig (+1 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.20
Nodes (27): Navbar(), NavbarProps, getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo() (+19 more)

### Community 69 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 70 - "ref_fs"
Cohesion: 0.07
Nodes (16): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+8 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.14
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

### Community 75 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 76 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 77 - "build_student_ui_mockups.js"
Cohesion: 0.07
Nodes (21): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+13 more)

### Community 78 - "notifyRoles"
Cohesion: 0.26
Nodes (12): GET(), BorrowActionError, PUT(), PUT(), PUT(), canUserApprove(), parseBangkokDateTime(), allocateAndCheckoutEquipmentItem() (+4 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.07
Nodes (30): calculateHours(), DELETE(), POST(), DELETE(), DELETE(), dynamic, PATCH(), DELETE() (+22 more)

### Community 83 - "rounds/[id]/route.ts"
Cohesion: 0.39
Nodes (7): dynamic, GET(), parseOptionalDate(), PATCH(), generateNextTorCode(), computeRoundItemTotals(), mergeParentAndSingleSubName()

### Community 86 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 87 - "parse-service-record/route.ts"
Cohesion: 0.38
Nodes (6): ALLOWED_PARSE_MIMES, dynamic, normalizeDateToIso(), PARSE_MODELS, POST(), scoreAssetMatch()

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "auth-context.tsx"
Cohesion: 0.07
Nodes (45): FeedbackRecord, FeedbackSummary, SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl() (+37 more)

### Community 90 - "test/route.ts"
Cohesion: 0.43
Nodes (5): POST(), PushNotificationAction, PushPayload, sendPushToMultipleUsers(), sendPushToUser()

### Community 91 - "ThaiDatePicker.tsx"
Cohesion: 0.32
Nodes (7): parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps, toYmd(), WEEKDAYS, THAI_MONTHS

### Community 92 - "update_equipment_suppliers.js"
Cohesion: 0.33
Nodes (4): path, prisma, { PrismaClient }, xlsx

### Community 93 - "ref_path"
Cohesion: 0.10
Nodes (15): allFiles, getFiles(), results, fs, path, wranglerPath, fs, path (+7 more)

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 95 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

### Community 96 - "PracticeHoursSummary.tsx"
Cohesion: 0.47
Nodes (5): normalizeInstructorKey(), PracticeHoursSummary(), PracticeHoursSummaryProps, renderAttendanceOriginBadges(), AcademicTermInfo

### Community 97 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `invalidateCache`, `@prisma/client`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `getSessionFromRequest`, `feedback/route.ts`, `google-drive.ts`, `ProcurementRoundWorkspace.tsx`, `dependencies`, `useAuth`, `maintenance/page.tsx`, `notifications.ts`, `createNotification`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `chatbot/route.ts`, `auth-security.ts`, `rooms/page.tsx`, `date-time-utils.ts`, `react`, `consumable-memo-config/route.ts`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `notifyRoles`, `upload/route.ts`, `logActivity`, `rounds/[id]/route.ts`, `room-schedules/route.ts`, `parse-service-record/route.ts`, `auth-context.tsx`, `test/route.ts`, `course-subgroup-utils.ts`, `reminders/route.ts`, `items/bulk/route.ts`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.045774647887323945 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `execute_brand_model_fix.js`, `notifyRoles`, `logActivity`, `rounds/[id]/route.ts`, `update_equipment_suppliers.js`, `ref_path`, `course-subgroup-utils.ts`, `list_consumables.js`, `seed_demo_manual_data.js`, `update_ng_images.js`, `update_specific_images.js`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07589781562384303 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `invalidateCache`, `@prisma/client`, `chatbot-engine.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `getSessionFromRequest`, `chatbot-gemini.ts`, `feedback/route.ts`, `google-drive.ts`, `chatbot-tools.ts`, `notifications.ts`, `createNotification`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `chatbot/route.ts`, `auth-security.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `consumable-memo-config/route.ts`, `quick-action/route.ts`, `notifyRoles`, `upload/route.ts`, `logActivity`, `rounds/[id]/route.ts`, `room-schedules/route.ts`, `parse-service-record/route.ts`, `test/route.ts`, `course-subgroup-utils.ts`, `reminders/route.ts`, `items/bulk/route.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `executive/stats/route.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10726950354609929 - nodes in this community are weakly interconnected._