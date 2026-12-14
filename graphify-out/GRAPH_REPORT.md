# Graph Report - LAB-system  (2026-12-14)

## Corpus Check
- 386 files · ~1,039,810 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2391 nodes · 7060 edges · 117 communities (100 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a3696c5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- executive/stats/route.ts
- ku-drive.ts
- chatbot.ts
- drawio_extract.py
- maintenance-records.ts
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
- mermaid_extract.py
- generate_student_manual_docx_pdf.py
- app/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- react
- google-drive.ts
- ref_path
- dependencies
- chatbot-tools.ts
- react
- chatbot/route.ts
- maintenance/page.tsx
- maintenance-attachments.ts
- procurement-docx.ts
- notifications.ts
- render_system_flow.js
- notifyRoles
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
- ebooks/page.tsx
- user-presence.ts
- generate-student-flowcharts-v214.mjs
- LoadingSpinner
- Navbar.tsx
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- version-bump.mjs
- capture_with_demo.js
- courses/page.tsx
- NotificationBell.tsx
- _logical_statements
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- AppLayout.tsx
- ChatMarkdown.tsx
- capture_realistic_overview.js
- getSessionFromRequest
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- auth-security.ts
- vercel.json
- capture_realistic_overview.js
- auth-context.tsx
- tailwindcss
- feedback/page.tsx
- update_ai_and_sti_items.js
- bcryptjs
- items/bulk/route.ts
- execute_brand_model_fix.js
- course-subgroup-utils.ts
- jspdf
- rounds/[id]/route.ts
- tailwind-merge@^3.0.1
- wrangler@^4.151.1
- capture_student_main_dashboard.js
- book/page.tsx
- engines
- room-schedules/route.ts
- email.ts
- google-auth.ts
- @prisma/adapter-pg
- ProcurementPreviewModal.tsx
- generate_step_by_step_visual_guide.js
- pos/page.tsx
- reorder_sim_and_fms.js
- @types/qrcode@^1.5.6
- sync_master_excel_from_db.js
- sync_master_excel_images.js
- Cdp
- portal-handoff/route.ts
- fix_fms_reorder.js
- update_sam_images.js

## God Nodes (most connected - your core abstractions)
1. `next` - 186 edges
2. `prisma` - 141 edges
3. `react` - 118 edges
4. `invalidateCache()` - 113 edges
5. `lucide-react` - 112 edges
6. `useAuth()` - 109 edges
7. `formatUserName()` - 109 edges
8. `logActivity()` - 87 edges
9. `LoadingSpinner()` - 78 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `PATCH()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/profiles/route.ts → src/lib/viewer-guard.ts
- `DELETE()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/profiles/route.ts → src/lib/viewer-guard.ts
- `GET()` --calls--> `requireActiveActor()`  [EXTRACTED]
  src/app/api/admin/procurement/rounds/[id]/route.ts → src/lib/viewer-guard.ts
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (117 total, 17 thin omitted)

### Community 0 - "next"
Cohesion: 0.05
Nodes (10): next, dynamic, dynamic, dynamic, dynamic, dynamic, getConnectionString(), getPrismaClient() (+2 more)

### Community 1 - "escapeHtml"
Cohesion: 0.07
Nodes (52): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), TableLoadingRow() (+44 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "ku-drive.ts"
Cohesion: 0.20
Nodes (19): dynamic, GET(), buildSafeKuDriveFileName(), decodeInitialStateNumber(), decodeInitialStateString(), encodeDavPath(), ensureKuDriveFolders(), extractCookiePairs() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.12
Nodes (36): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+28 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "maintenance-records.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 7 - "invalidateCache"
Cohesion: 0.07
Nodes (43): POST(), POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH() (+35 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (40): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+32 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.13
Nodes (36): appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow(), handleApprovalFlow() (+28 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.17
Nodes (33): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey() (+25 more)

### Community 13 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.11
Nodes (39): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps (+31 more)

### Community 14 - "session.ts"
Cohesion: 0.15
Nodes (21): INTEGRITY_ERROR_CODE, PLATFORM_SIGNATURE_HEADER, verifyPlatformIntegrity(), base64UrlToBytes(), bytesToBase64Url(), getSessionSecret(), importHmacKey(), readEnvVar() (+13 more)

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

### Community 19 - "app/page.tsx"
Cohesion: 0.17
Nodes (16): DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), CalendarHoverCard(), CalendarHoverCardProps (+8 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.17
Nodes (21): getActionDeclarationsForActor(), isAdminWriteTool(), UserScopedSystemContext, buildLabDomainGlossaryPrompt(), AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildActionCapabilityGuide() (+13 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "react"
Cohesion: 0.11
Nodes (16): react, AdminErrorProps, GlobalErrorProps, LoginPage(), CabinetStoragePage(), BulkAllocationReturnModalProps, BorrowSlipModalProps, RequisitionSlipModalProps (+8 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.12
Nodes (34): checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap, ALLOWED_PARSE_MIMES, dynamic (+26 more)

### Community 25 - "ref_path"
Cohesion: 0.10
Nodes (14): allFiles, getFiles(), results, fs, path, wranglerPath, fs, masterFiles (+6 more)

### Community 26 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, clsx@^2.1.1, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0 (+18 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.18
Nodes (16): handleGeneralInquiry(), runFallbackKnowledge(), answerDateTimeAndGeneralQuery(), KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides() (+8 more)

### Community 28 - "react"
Cohesion: 0.12
Nodes (23): recharts, xlsx, ActivityLogItem, AuditLogsPage(), ExecutiveDashboardPage(), DashboardPage(), ReportsPage(), CourseBreakdownModal() (+15 more)

### Community 29 - "chatbot/route.ts"
Cohesion: 0.15
Nodes (16): dynamic, MODELS, POST(), POST(), GET(), POST(), dynamic, POST() (+8 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.18
Nodes (27): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus(), formatThaiDate() (+19 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (30): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModal(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce() (+22 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.16
Nodes (43): formatDigits(), analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable() (+35 more)

### Community 33 - "notifications.ts"
Cohesion: 0.10
Nodes (24): GET(), POST(), PUT(), POST(), GET(), DEFAULT_NOTIFICATION_TEMPLATES, DefaultTemplateConfig, getRenderedNotification() (+16 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.10
Nodes (13): fs, path, puppeteer, fs, path, puppeteer, fs, HTML_OUTPUT_PATH (+5 more)

### Community 35 - "notifyRoles"
Cohesion: 0.22
Nodes (25): GET(), POST(), POST(), dynamic, POST(), POST(), POST(), PUT() (+17 more)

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
Cohesion: 0.12
Nodes (25): AdminCatalogSandboxPage(), BorrowRequestContent(), BorrowRequestPage(), BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem (+17 more)

### Community 42 - "ac-memo-docx.ts"
Cohesion: 0.09
Nodes (38): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+30 more)

### Community 43 - "formatUserName"
Cohesion: 0.12
Nodes (40): ApprovalsPage(), BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), SchedulePage(), BorrowSlipVerificationPage(), BulkAllocationReturnModal() (+32 more)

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
Cohesion: 0.09
Nodes (28): dynamic, GET(), DELETE(), dynamic, POST(), StockInEntryInput, DELETE(), dynamic (+20 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "ebooks/page.tsx"
Cohesion: 0.15
Nodes (17): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+9 more)

### Community 56 - "user-presence.ts"
Cohesion: 0.22
Nodes (12): POST(), POST(), dynamic, GET(), clearSessionCookie(), ActiveSessionInfo, detectBrowserName(), detectDeviceType() (+4 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.15
Nodes (19): BROWSER_PATH, charts, dataIO(), decision(), __dirname, docBox(), esc(), __filename (+11 more)

### Community 58 - "LoadingSpinner"
Cohesion: 0.11
Nodes (23): lucide-react, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote() (+15 more)

### Community 59 - "Navbar.tsx"
Cohesion: 0.19
Nodes (10): PublicConsumablePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps, Navbar(), NavbarProps, Theme, ThemeContext (+2 more)

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.11
Nodes (34): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), isTeacherOrApproverActor(), makeActionId(), normalizeAcPurpose(), normalizeRoomToken() (+26 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.11
Nodes (31): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), POST() (+23 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 66 - "capture_with_demo.js"
Cohesion: 0.25
Nodes (8): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth()

### Community 67 - "courses/page.tsx"
Cohesion: 0.23
Nodes (11): exceljs, CoursesPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText() (+3 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.23
Nodes (24): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+16 more)

### Community 70 - "ref_fs"
Cohesion: 0.15
Nodes (6): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.33
Nodes (11): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), generateSignedApprovalToken(), getApprovalSecret() (+3 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (19): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), PlatformCopyrightFooter() (+11 more)

### Community 75 - "AppLayout.tsx"
Cohesion: 0.16
Nodes (15): metadata, RootLayout(), viewport, detectCompletedAction(), PostActionFeedbackModal(), AppLayout(), AppLayoutContent(), checkDomAttribution() (+7 more)

### Community 76 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.09
Nodes (15): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+7 more)

### Community 78 - "getSessionFromRequest"
Cohesion: 0.11
Nodes (22): GET(), BorrowActionError, PUT(), GET(), DELETE(), PUT(), PUT(), POST() (+14 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.08
Nodes (28): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DEFAULT_CONFIG, PUT() (+20 more)

### Community 83 - "auth-security.ts"
Cohesion: 0.27
Nodes (8): POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), hashPassword(), validatePasswordStrength(), verifyPassword()

### Community 86 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 87 - "auth-context.tsx"
Cohesion: 0.16
Nodes (19): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive() (+11 more)

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "feedback/page.tsx"
Cohesion: 0.14
Nodes (17): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, FeedbackConfigState, PendingPromptContext, FEEDBACK_CATEGORY_LABELS (+9 more)

### Community 92 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 93 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 96 - "rounds/[id]/route.ts"
Cohesion: 0.20
Nodes (10): dynamic, GET(), parseOptionalDate(), PATCH(), SEED_PROCUREMENT_TOR_MATERIALS, SEED_PROCUREMENT_VENDORS, SeedTorMaterial, SeedVendor (+2 more)

### Community 99 - "capture_student_main_dashboard.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 100 - "book/page.tsx"
Cohesion: 0.36
Nodes (5): PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), StudentCourseNotice(), StudentCourseNoticeProps

### Community 102 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 103 - "email.ts"
Cohesion: 0.38
Nodes (7): POST(), POST(), generateOtp(), generateQrCodeDataUrl(), sendApprovalNotificationWithQrEmail(), sendEmailChangeOtpEmail(), sendPasswordResetEmail()

### Community 104 - "google-auth.ts"
Cohesion: 0.36
Nodes (5): POST(), POST(), client, handleGoogleAuthRequest(), extractCookieValue()

### Community 106 - "ProcurementPreviewModal.tsx"
Cohesion: 0.33
Nodes (8): DOC_OPTIONS, downloadProcurementDocx(), ProcurementPreviewModal(), ProcurementPreviewModalProps, escapeXmlText(), generateStep2Kong006DocxBlob(), ProcurementPreviewType, ProcurementRoundDTO

### Community 107 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 108 - "pos/page.tsx"
Cohesion: 0.32
Nodes (4): CartItem, PosPage(), PosReceiptModal(), PosReceiptModalProps

### Community 109 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 111 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 112 - "sync_master_excel_images.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 114 - "portal-handoff/route.ts"
Cohesion: 0.60
Nodes (4): decodePortalTokenPayload(), POST(), attachSessionCookie(), isHttpsRequest()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `ku-drive.ts`, `chatbot.ts`, `maintenance-records.ts`, `invalidateCache`, `@prisma/client`, `date-time-utils.ts`, `ProcurementRoundWorkspace.tsx`, `session.ts`, `app/page.tsx`, `react`, `google-drive.ts`, `dependencies`, `react`, `chatbot/route.ts`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `devDependencies`, `requireActiveActor`, `ebooks/page.tsx`, `user-presence.ts`, `LoadingSpinner`, `Navbar.tsx`, `date-time-utils.ts`, `courses/page.tsx`, `NotificationBell.tsx`, `quick-action/route.ts`, `help/page.tsx`, `AppLayout.tsx`, `ChatMarkdown.tsx`, `getSessionFromRequest`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `auth-context.tsx`, `feedback/page.tsx`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `rounds/[id]/route.ts`, `book/page.tsx`, `room-schedules/route.ts`, `email.ts`, `google-auth.ts`, `pos/page.tsx`, `portal-handoff/route.ts`?**
  _High betweenness centrality (0.246) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04941724941724942 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `ref_path`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `devDependencies`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `getSessionFromRequest`, `update_ai_and_sti_items.js`, `execute_brand_model_fix.js`, `course-subgroup-utils.ts`, `rounds/[id]/route.ts`, `reorder_sim_and_fms.js`, `sync_master_excel_from_db.js`, `sync_master_excel_images.js`, `fix_fms_reorder.js`, `update_sam_images.js`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `maintenance-records.ts`, `invalidateCache`, `@prisma/client`, `chatbot-engine.ts`, `date-time-utils.ts`, `google-drive.ts`, `chatbot-tools.ts`, `chatbot/route.ts`, `notifications.ts`, `notifyRoles`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `user-presence.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `quick-action/route.ts`, `getSessionFromRequest`, `upload/route.ts`, `logActivity`, `auth-security.ts`, `items/bulk/route.ts`, `course-subgroup-utils.ts`, `rounds/[id]/route.ts`, `room-schedules/route.ts`, `email.ts`, `google-auth.ts`, `portal-handoff/route.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1184939091915836 - nodes in this community are weakly interconnected._
- **Should `drawio_extract.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07811447811447811 - nodes in this community are weakly interconnected._