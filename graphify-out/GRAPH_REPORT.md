# Graph Report - LAB-system  (2026-12-20)

## Corpus Check
- 392 files · ~1,055,482 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .prisma 1)

## Summary
- 2455 nodes · 7282 edges · 103 communities (94 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0827c558`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- escapeHtml
- executive/stats/route.ts
- borrow/page.tsx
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
- practice/page.tsx
- librarian-audit.mjs
- chatbot-gemini.ts
- self_check.py
- feedback/route.ts
- google-drive.ts
- ProcurementRoundWorkspace.tsx
- dependencies
- chatbot-tools.ts
- useAuth
- inventory/page.tsx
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
- auth-context.tsx
- auth-security.ts
- generate-student-flowcharts-v214.mjs
- MasterRoomCalendar.tsx
- executive/page.tsx
- build_clean_system_flow.js
- chatbot-admin-actions.ts
- restore-backup.mjs
- date-time-utils.ts
- build_student_manual_assets.js
- react
- layout.tsx
- consumable-memo-config/route.ts
- NotificationBell.tsx
- PracticeBookingForm.tsx
- ref_fs
- verify-integrity.mjs
- check_drive_meta.js
- quick-action/route.ts
- help/page.tsx
- execute_brand_model_fix.js
- ebooks/page.tsx
- capture_realistic_overview.js
- getSessionFromRequest
- @opennextjs/cloudflare
- upload/route.ts
- logActivity
- postcss.config.mjs
- manage-demo-student.mjs
- vercel.json
- room-schedules/route.ts
- AppLayout.tsx
- tailwindcss
- PostActionFeedbackModal.tsx
- generate_step_by_step_visual_guide.js
- render_vertical_flowchart.js
- sync_master_excel_from_db.js
- ref_path
- course-subgroup-utils.ts
- ChatMarkdown.tsx
- GoogleDriveSetupModal.tsx
- items/bulk/route.ts
- _logical_statements
- audit_system.js
- update_sam_images.js
- package.json
- update_ng_images.js

## God Nodes (most connected - your core abstractions)
1. `next` - 187 edges
2. `prisma` - 142 edges
3. `react` - 121 edges
4. `lucide-react` - 115 edges
5. `invalidateCache()` - 113 edges
6. `formatUserName()` - 112 edges
7. `useAuth()` - 109 edges
8. `logActivity()` - 87 edges
9. `LoadingSpinner()` - 80 edges
10. `formatTeacherName()` - 68 edges

## Surprising Connections (you probably didn't know these)
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `MaintenanceAttachmentViewerModalProps` --references--> `MaintenanceAttachment`  [EXTRACTED]
  src/components/maintenance/MaintenanceAttachmentViewerModal.tsx → src/lib/maintenance-attachments.ts
- `SeedTorMaterial` --references--> `ProcurementSubItem`  [EXTRACTED]
  src/lib/procurement-seed-data.ts → src/lib/procurement-types.ts
- `AdminChatbotCommandCenterPage()` --calls--> `ChatMarkdown()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/chatbot/ChatMarkdown.tsx
- `AdminChatbotCommandCenterPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/admin/chatbot/page.tsx → src/components/common/LoadingSpinner.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (103 total, 9 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (12): next, dynamic, dynamic, dynamic, dynamic, dynamic, dynamic, DEFAULT_NOTIFICATION_TEMPLATES (+4 more)

### Community 1 - "escapeHtml"
Cohesion: 0.12
Nodes (29): qrcode, RepackPage(), PosReceiptModalProps, AssetQrModalProps, BatchAssetStickerModal(), BatchAssetStickerModalProps, BatchEquipmentAssetUnit, EquipmentItemForBatch (+21 more)

### Community 2 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 3 - "borrow/page.tsx"
Cohesion: 0.14
Nodes (19): BorrowPage(), DispenseCenterPage(), QueueItem, LoginPage(), BorrowSlipVerificationPage(), BulkAllocationReturnModal(), BulkAllocationReturnModalProps, NewAllocationModal() (+11 more)

### Community 4 - "chatbot.ts"
Cohesion: 0.11
Nodes (37): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, clampLauncherBottom(), LabCopilotWidget() (+29 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "course-consumable-memo-docx.ts"
Cohesion: 0.15
Nodes (32): CourseConsumableMemoModal(), CourseConsumableMemoModalProps, EditorTab, formatStaffParenName(), makeTermKey(), StaffOption, TermKeyOption, formatDigits() (+24 more)

### Community 7 - "invalidateCache"
Cohesion: 0.08
Nodes (39): PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT(), DELETE() (+31 more)

### Community 8 - "generate-dip-copyright-pdf.mjs"
Cohesion: 0.08
Nodes (31): args, browserCandidates, browserPath, buildVisualLines(), charVisualWidth(), __dirname, escapeHtml(), __filename (+23 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (32): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, prisma (+24 more)

### Community 10 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (39): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+31 more)

### Community 11 - "build-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (29): applyThaiTypography(), BROWSER_PATH, buildCompleteHtml(), buildQuickStartHtml(), completeHtmlPath, completePdfAscii, completePdfPublic, completePdfPublicLegacy (+21 more)

### Community 12 - "date-time-utils.ts"
Cohesion: 0.17
Nodes (33): DELETE(), PUT(), GET(), POST(), GET(), AcademicTermItem, AcademicTermsSettingsPage(), normalizeInstructorKey() (+25 more)

### Community 13 - "getSessionFromRequest"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 14 - "session.ts"
Cohesion: 0.06
Nodes (52): POST(), POST(), POST(), POST(), dynamic, GET(), decodePortalTokenPayload(), POST() (+44 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "capture-student-manual-v214.mjs"
Cohesion: 0.08
Nodes (23): BROWSER_PATH, Cdp, __dirname, esc(), __filename, FLOW_DIR, missionCard(), pngPath (+15 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.09
Nodes (21): main(), build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), add_banner(), add_callout() (+13 more)

### Community 19 - "practice/page.tsx"
Cohesion: 0.18
Nodes (17): html5-qrcode, GET(), CartItem, PosPage(), PracticePage(), startCamera(), PosReceiptModal(), QrScannerModal() (+9 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "chatbot-gemini.ts"
Cohesion: 0.11
Nodes (32): dynamic, MODELS, POST(), POST(), GET(), isAdminWriteTool(), buildDailyBriefing(), UserScopedSystemContext (+24 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "feedback/route.ts"
Cohesion: 0.31
Nodes (8): DEFAULT_CONFIG, PUT(), DELETE(), PUT(), GET(), POST(), clampStarRating(), verifyFeedbackAdmin()

### Community 24 - "google-drive.ts"
Cohesion: 0.08
Nodes (52): dynamic, GET(), checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap (+44 more)

### Community 25 - "ProcurementRoundWorkspace.tsx"
Cohesion: 0.09
Nodes (50): AdminProcurementPage(), CategoryOption, RoundListSummary, STATUS_BADGE, parseIsoYmd(), THAI_SHORT_MONTHS, ThaiDatePicker(), ThaiDatePickerProps (+42 more)

### Community 26 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, docx@^9.8.1, exceljs@^4.4.0, google-auth-library@^11.2.0, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, pg@^8.23.1 (+19 more)

### Community 27 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 28 - "useAuth"
Cohesion: 0.12
Nodes (25): xlsx, AdminFeedbackPage(), FeedbackRecord, FeedbackSummary, AdminConsolePage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote() (+17 more)

### Community 29 - "inventory/page.tsx"
Cohesion: 0.17
Nodes (14): PublicConsumablePage(), InventoryPage(), CabinetStoragePage(), TableLoadingRow(), ThemeToggle(), ThemeToggleProps, ConsumableDetailModal(), ConsumableDetailModalProps (+6 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentUploaderProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "maintenance-attachments.ts"
Cohesion: 0.14
Nodes (27): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader(), MaintenanceAttachmentViewerModal() (+19 more)

### Community 32 - "procurement-docx.ts"
Cohesion: 0.16
Nodes (40): analyzeVendorInvoiceDates(), buildKong006Fields(), buildMemoHeaderBlocks(), buildRightSignerTable(), buildTorDetailTableBlocks(), buildTorSummaryParagraphs(), buildTwoColSignatureTable(), CELL_BORDERS (+32 more)

### Community 33 - "notifications.ts"
Cohesion: 0.13
Nodes (23): GET(), POST(), PUT(), POST(), GET(), DefaultTemplateConfig, getRenderedNotification(), interpolateVariables() (+15 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.07
Nodes (21): fs, mockStudentUser, mockTeacherUser, OUTPUT_DIR, path, puppeteer, run(), setAuth() (+13 more)

### Community 35 - "createNotification"
Cohesion: 0.24
Nodes (24): POST(), GET(), POST(), POST(), POST(), PUT(), POST(), POST() (+16 more)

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
Nodes (36): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+28 more)

### Community 43 - "formatUserName"
Cohesion: 0.11
Nodes (37): POST(), ApprovalsPage(), BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), RequisitionsPage(), DAYS_OF_WEEK, getCleanLocalDateStr() (+29 more)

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
Cohesion: 0.11
Nodes (19): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+11 more)

### Community 50 - "generate_sample_excel_reports.js"
Cohesion: 0.25
Nodes (8): formatDateThai(), fs, generateReports(), OUTPUT_DIR, path, prisma, { PrismaClient }, XLSX

### Community 51 - "simulate_full_system.js"
Cohesion: 0.25
Nodes (8): cleanupRegistry, fs, path, prisma, { PrismaClient }, recordResult(), runSimulation(), testResults

### Community 52 - "requireActiveActor"
Cohesion: 0.08
Nodes (37): GET(), DELETE(), dynamic, GET(), PATCH(), POST(), DELETE(), dynamic (+29 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "auth-context.tsx"
Cohesion: 0.16
Nodes (19): SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider(), initializeAuth(), checkSessionActive() (+11 more)

### Community 56 - "auth-security.ts"
Cohesion: 0.15
Nodes (18): POST(), POST(), POST(), POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), extractUserFromRow() (+10 more)

### Community 57 - "generate-student-flowcharts-v214.mjs"
Cohesion: 0.12
Nodes (21): BROWSER_PATH, Cdp, charts, dataIO(), decision(), __dirname, docBox(), esc() (+13 more)

### Community 58 - "MasterRoomCalendar.tsx"
Cohesion: 0.24
Nodes (11): SchedulePage(), CalendarHoverCard(), CalendarHoverCardProps, CalendarHoverItem, formatThaiDateHeader(), CalendarActivity, classifyActivityType(), getRoomCategory() (+3 more)

### Community 59 - "executive/page.tsx"
Cohesion: 0.10
Nodes (26): recharts, CoursesPage(), ExecutiveDashboardPage(), DashboardPage(), ReportsPage(), CourseBreakdownModal(), CourseBreakdownModalProps, CourseEnrollmentModal() (+18 more)

### Community 60 - "build_clean_system_flow.js"
Cohesion: 0.22
Nodes (10): buildHTML(), buildSVG(), fs, HTML_PATH, path, PDF_PATH, PNG_PATH, puppeteer (+2 more)

### Community 61 - "chatbot-admin-actions.ts"
Cohesion: 0.11
Nodes (35): getEffectiveScopes(), ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionDeclarationsForActor(), getActionSuggestedLinks(), isTeacherOrApproverActor(), makeActionId() (+27 more)

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "date-time-utils.ts"
Cohesion: 0.10
Nodes (31): GET(), GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth(), GET(), dynamic (+23 more)

### Community 64 - "build_student_manual_assets.js"
Cohesion: 0.22
Nodes (9): FLOWCHART_DIR, flowcharts, fs, generateHtmlPage(), IMAGES_DIR, MANUAL_DIR, path, puppeteer (+1 more)

### Community 65 - "react"
Cohesion: 0.12
Nodes (16): lucide-react, react, AdminErrorProps, GlobalErrorProps, RoomStoragePage(), RequisitionSlipModalProps, AssignItemsModal(), AssignItemsModalProps (+8 more)

### Community 66 - "layout.tsx"
Cohesion: 0.18
Nodes (10): dynamic, metadata, RootLayout(), viewport, AppLayout(), PwaInstallPrompt(), PwaRegister(), APP_BUILD_DATE (+2 more)

### Community 67 - "consumable-memo-config/route.ts"
Cohesion: 0.33
Nodes (9): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), requireAdminActor(), sanitizeConfig(), MemoUrgencyLevel, CourseConsumableMemoConfig (+1 more)

### Community 68 - "NotificationBell.tsx"
Cohesion: 0.22
Nodes (25): getQuickApproveMeta(), NotificationBell(), NotificationItem, playNotificationChime(), resolveNotificationHref(), timeAgo(), PushNotificationManager(), safeGetItem() (+17 more)

### Community 69 - "PracticeBookingForm.tsx"
Cohesion: 0.34
Nodes (11): PracticeBookingContent(), loadSlot(), PracticeBookingPage(), PracticeBookingDrawer(), PracticeBookingDrawerProps, formatThaiSlotDate(), getCleanSlotDateStr(), getSlotRemainingSeats() (+3 more)

### Community 70 - "ref_fs"
Cohesion: 0.10
Nodes (11): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+3 more)

### Community 71 - "verify-integrity.mjs"
Cohesion: 0.11
Nodes (17): creditVal, __dirname, EXPECTED, fail(), __filename, fullVal, licenseHash, licenseNorm (+9 more)

### Community 73 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (14): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), combineSlotDateAndBangkokTime(), generateQrCodeDataUrl() (+6 more)

### Community 74 - "help/page.tsx"
Cohesion: 0.15
Nodes (18): ActiveTabId, CORE_MISSIONS, FAQ_CATEGORIES, FaqCategory, getAccentClasses(), getMissionIcon(), StudentHelpCenterPage(), MANUAL_DOWNLOADS (+10 more)

### Community 75 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 76 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 77 - "capture_realistic_overview.js"
Cohesion: 0.06
Nodes (22): fs, IMAGES_DIR, mockups, path, puppeteer, fs, IMAGES_DIR, path (+14 more)

### Community 78 - "getSessionFromRequest"
Cohesion: 0.12
Nodes (21): GET(), POST(), BorrowActionError, PUT(), GET(), DELETE(), PUT(), PUT() (+13 more)

### Community 79 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 81 - "logActivity"
Cohesion: 0.08
Nodes (26): calculateHours(), DELETE(), POST(), DELETE(), dynamic, PATCH(), DELETE(), PUT() (+18 more)

### Community 83 - "manage-demo-student.mjs"
Cohesion: 0.31
Nodes (10): cleanupDemoUserRecords(), createOrUpdateDemoStudent(), deleteDemoStudent(), DEMO_STUDENT, envPath, findDemoUser(), main(), prisma (+2 more)

### Community 86 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 87 - "AppLayout.tsx"
Cohesion: 0.25
Nodes (8): AppLayoutContent(), Navbar(), NavbarProps, PlatformCopyrightFooter(), Theme, ThemeContext, ThemeContextType, ThemeProvider()

### Community 88 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 89 - "PostActionFeedbackModal.tsx"
Cohesion: 0.13
Nodes (19): ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl(), ViewerModeGuard(), DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext (+11 more)

### Community 90 - "generate_step_by_step_visual_guide.js"
Cohesion: 0.25
Nodes (6): fs, generateVisualSteps(), IMAGES_DIR, path, puppeteer, studentUser

### Community 91 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 92 - "sync_master_excel_from_db.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 93 - "ref_path"
Cohesion: 0.07
Nodes (19): allFiles, getFiles(), results, fs, path, wranglerPath, fs, path (+11 more)

### Community 94 - "course-subgroup-utils.ts"
Cohesion: 0.26
Nodes (9): GET(), PATCH(), ReclassifyTarget, DbClient, formatAggregatedItemUsage(), parseStockTxQuantity(), UNASSIGNED_SECTION_LABEL, UNASSIGNED_SUBGROUP_KEY (+1 more)

### Community 95 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 96 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 97 - "items/bulk/route.ts"
Cohesion: 0.70
Nodes (4): extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST()

### Community 101 - "package.json"
Cohesion: 0.10
Nodes (20): author, bcryptjs@^3.0.3, clsx@^2.1.1, jspdf@^4.2.1, prisma@^6.4.1, @prisma/adapter-pg@^6.19.3, @types/qrcode@^1.5.6, description (+12 more)

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `escapeHtml`, `executive/stats/route.ts`, `borrow/page.tsx`, `chatbot.ts`, `invalidateCache`, `@prisma/client`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `practice/page.tsx`, `chatbot-gemini.ts`, `feedback/route.ts`, `google-drive.ts`, `ProcurementRoundWorkspace.tsx`, `dependencies`, `useAuth`, `inventory/page.tsx`, `maintenance/page.tsx`, `maintenance-attachments.ts`, `notifications.ts`, `createNotification`, `enrollments/route.ts`, `BorrowCatalogBrowser.tsx`, `ac-memo-docx.ts`, `formatUserName`, `Sidebar.tsx`, `requireActiveActor`, `auth-context.tsx`, `auth-security.ts`, `MasterRoomCalendar.tsx`, `executive/page.tsx`, `date-time-utils.ts`, `react`, `layout.tsx`, `consumable-memo-config/route.ts`, `NotificationBell.tsx`, `PracticeBookingForm.tsx`, `quick-action/route.ts`, `help/page.tsx`, `ebooks/page.tsx`, `getSessionFromRequest`, `upload/route.ts`, `logActivity`, `room-schedules/route.ts`, `AppLayout.tsx`, `PostActionFeedbackModal.tsx`, `course-subgroup-utils.ts`, `ChatMarkdown.tsx`, `items/bulk/route.ts`, `package.json`?**
  _High betweenness centrality (0.230) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.0430622009569378 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `next`, `dependencies`, `xlsx`, `capture-student-manual-v214.mjs`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `requireActiveActor`, `update_riester_omron.js`, `seed.js`, `restore-backup.mjs`, `ref_fs`, `execute_brand_model_fix.js`, `getSessionFromRequest`, `logActivity`, `manage-demo-student.mjs`, `sync_master_excel_from_db.js`, `ref_path`, `course-subgroup-utils.ts`, `audit_system.js`, `update_sam_images.js`, `package.json`, `update_ng_images.js`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `escapeHtml` be split into smaller, more focused modules?**
  _Cohesion score 0.1226215644820296 - nodes in this community are weakly interconnected._
- **Why does `prisma` connect `next` to `executive/stats/route.ts`, `chatbot.ts`, `invalidateCache`, `@prisma/client`, `chatbot-engine.ts`, `date-time-utils.ts`, `getSessionFromRequest`, `session.ts`, `practice/page.tsx`, `chatbot-gemini.ts`, `feedback/route.ts`, `google-drive.ts`, `chatbot-tools.ts`, `notifications.ts`, `createNotification`, `enrollments/route.ts`, `chatbot-sql-engine.ts`, `ac-memo-docx.ts`, `requireActiveActor`, `auth-security.ts`, `chatbot-admin-actions.ts`, `date-time-utils.ts`, `react`, `consumable-memo-config/route.ts`, `quick-action/route.ts`, `getSessionFromRequest`, `upload/route.ts`, `logActivity`, `room-schedules/route.ts`, `course-subgroup-utils.ts`, `items/bulk/route.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `borrow/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._
- **Should `chatbot.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11414141414141414 - nodes in this community are weakly interconnected._