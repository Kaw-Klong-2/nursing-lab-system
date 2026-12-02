# Graph Report - fullscreen_iframe_nursing_lab  (2026-12-02)

## Corpus Check
- 344 files · ~914,702 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 1, .prisma 1)

## Summary
- 1946 nodes · 5743 edges · 94 communities (78 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b5ba6e24`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- next
- inventory/page.tsx
- formatUserName
- session.ts
- chatbot-engine.ts
- drawio_extract.py
- invalidateCache
- chatbot-sql-engine.ts
- invalidateCache
- @prisma/client
- AppLayout.tsx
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
- capture_student_main_dashboard.js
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
- ebooks/page.tsx
- compilerOptions
- courses/page.tsx
- requireActiveActor
- BorrowCatalogBrowser.tsx
- xlsx
- chatbot-tools.ts
- chatbot/route.ts
- exceljs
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
- capture_realistic_overview.js
- jspdf
- execute_brand_model_fix.js
- pg
- maintenance/[id]/route.ts
- @opennextjs/cloudflare
- upload/route.ts
- restore-backup.mjs
- enrollments/route.ts
- notifyRoles
- notifications.ts
- render_vertical_flowchart.js
- tailwindcss
- @prisma/adapter-pg
- chatbot-admin-actions.ts
- reorder_sim_and_fms.js
- _logical_statements
- check_drive_meta.js
- build_student_ui_mockups.js
- xlsx
- list_consumables.js
- google-auth-library
- resend
- ChatMarkdown.tsx
- GoogleDriveSetupModal.tsx
- lucide-react
- tailwind-merge@^3.0.1
- postcss.config.mjs
- engines
- vercel.json
- react
- auth-context.tsx
- version-bump.mjs
- pos/page.tsx
- request-email-change/route.ts
- prisma@^6.4.1
- room-schedules/route.ts
- reminders/route.ts

## God Nodes (most connected - your core abstractions)
1. `next` - 172 edges
2. `prisma` - 127 edges
3. `react` - 106 edges
4. `formatUserName()` - 105 edges
5. `useAuth()` - 103 edges
6. `invalidateCache()` - 103 edges
7. `lucide-react` - 101 edges
8. `LoadingSpinner()` - 75 edges
9. `logActivity()` - 71 edges
10. `formatTeacherName()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `GoogleDriveUploadInput` --references--> `MaintenanceAttachmentCategory`  [EXTRACTED]
  src/lib/google-drive.ts → src/lib/maintenance-attachments.ts
- `AuditLogsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/audit-logs/page.tsx → src/lib/auth-context.tsx
- `DELETE()` --calls--> `invalidateCache()`  [EXTRACTED]
  src/app/api/room-bookings/[id]/route.ts → src/lib/cache.ts
- `ExecutiveDashboardPage()` --calls--> `LoadingSpinner()`  [EXTRACTED]
  src/app/executive/page.tsx → src/components/common/LoadingSpinner.tsx
- `ExecutiveDashboardPage()` --calls--> `ChartMotionCard()`  [EXTRACTED]
  src/app/executive/page.tsx → src/components/executive/ChartMotionCard.tsx

## Import Cycles
- 2-file cycle: `src/components/borrow/BorrowCatalogBrowser.tsx -> src/components/borrow/BorrowCheckoutDrawer.tsx -> src/components/borrow/BorrowCatalogBrowser.tsx`

## Communities (94 total, 16 thin omitted)

### Community 0 - "next"
Cohesion: 0.04
Nodes (16): next, extractItemFromRow(), normalizeItemType(), parseSafeDate(), POST(), dynamic, dynamic, dynamic (+8 more)

### Community 1 - "inventory/page.tsx"
Cohesion: 0.06
Nodes (57): html5-qrcode, qrcode, GET(), InventoryPage(), PracticePage(), startCamera(), RepackPage(), ReportsPage() (+49 more)

### Community 2 - "formatUserName"
Cohesion: 0.11
Nodes (38): POST(), BorrowPage(), DispenseCenterPage(), QueueItem, RequisitionsPage(), BorrowSlipVerificationPage(), UniversalVerificationPage(), BulkAllocationReturnModal() (+30 more)

### Community 3 - "session.ts"
Cohesion: 0.06
Nodes (49): GET(), POST(), POST(), POST(), POST(), POST(), dynamic, GET() (+41 more)

### Community 4 - "chatbot-engine.ts"
Cohesion: 0.12
Nodes (38): assembleUserScopedContext(), appendHistory(), checkIntentPermission(), detectIntent(), executeConfirmedAction(), formatFallbackReason(), getRoleQuickReplies(), handleAcLogFlow() (+30 more)

### Community 5 - "drawio_extract.py"
Cohesion: 0.08
Nodes (32): _aligned(), analyze(), classify_shape(), clean_label(), _configure_stdout_utf8(), _decompress_limited(), digest(), Edge (+24 more)

### Community 6 - "invalidateCache"
Cohesion: 0.07
Nodes (40): POST(), PUT(), GET(), GET(), POST(), DELETE(), PATCH(), PUT() (+32 more)

### Community 7 - "chatbot-sql-engine.ts"
Cohesion: 0.10
Nodes (24): ALL_PRISMA_TABLES, ALL_PRISMA_TABLES_LOWER, ALLOWED_SET_RETURNING_FUNCTIONS, buildSecurityCteForTable(), executeSafeRbacAnalyticsSql(), EXECUTIVE_TABLES, FORBIDDEN_KEYWORDS, FORBIDDEN_SCHEMAS (+16 more)

### Community 8 - "invalidateCache"
Cohesion: 0.09
Nodes (27): calculateHours(), DELETE(), POST(), DELETE(), PUT(), POST(), DEFAULT_CONFIG, PUT() (+19 more)

### Community 9 - "@prisma/client"
Cohesion: 0.04
Nodes (25): @prisma/client, prisma, prisma, { PrismaClient }, prisma, { PrismaClient }, prisma, { PrismaClient } (+17 more)

### Community 10 - "AppLayout.tsx"
Cohesion: 0.05
Nodes (71): POST(), dynamic, metadata, RootLayout(), viewport, ALLOWED_VIEWER_MUTATION_PATHS, resolveRequestMethod(), resolveRequestUrl() (+63 more)

### Community 11 - "createNotification"
Cohesion: 0.28
Nodes (17): POST(), POST(), POST(), POST(), POST(), COURSE_ENROLLMENT_FORBIDDEN_MESSAGE, MinimalUserRoleInfo, TEACHER_PREFIXES (+9 more)

### Community 12 - "academicTerm.ts"
Cohesion: 0.15
Nodes (36): DELETE(), PUT(), GET(), POST(), AcademicTermItem, AcademicTermsSettingsPage(), CATEGORY_COLORS, DashboardCharts() (+28 more)

### Community 13 - "ac-memo-docx.ts"
Cohesion: 0.10
Nodes (35): ALLOWED_URGENCY, cleanStr(), GET(), PUT(), sanitizeConfig(), AcMemoModal(), AcMemoModalProps, EditorTab (+27 more)

### Community 14 - "chatbot-gemini.ts"
Cohesion: 0.18
Nodes (19): isAdminWriteTool(), UserScopedSystemContext, AiProviderDiagnosticsReport, askGeminiLabBrain(), askOpenAiCompatibleBrain(), buildInitialContents(), buildSystemPrompt(), convertSchemaToJsonSchema() (+11 more)

### Community 15 - "Diagram"
Cohesion: 0.15
Nodes (23): classify_shape(), clean_label(), Diagram, _discard_nonsemantic(), _edge_operators(), _endpoint_group(), _fail(), _finalize_degrees() (+15 more)

### Community 16 - "quick-action/route.ts"
Cohesion: 0.22
Nodes (15): executeQuickAction(), GET(), POST(), previewQuickActionConfirmation(), renderConfirmationHtml(), renderResponseHtml(), PUT(), combineSlotDateAndBangkokTime() (+7 more)

### Community 17 - "mermaid_extract.py"
Cohesion: 0.13
Nodes (16): analyze(), _configure_stdout_utf8(), digest(), Edge, _escape_markdown(), _escape_table(), _frontmatter_end(), _has_cycle() (+8 more)

### Community 18 - "generate_student_manual_docx_pdf.py"
Cohesion: 0.10
Nodes (9): build_presentation(), apply_thai_font(), generate_docx_manual(), set_cell_background(), set_cell_margins(), create_vertical_flowchart_docx(), add_body_p(), add_heading_styled() (+1 more)

### Community 19 - "date-time-utils.ts"
Cohesion: 0.12
Nodes (26): GET(), GET(), dynamic, POST(), GET(), parseDateAsUtcMidnight(), POST(), BatchRoomBookingError (+18 more)

### Community 20 - "librarian-audit.mjs"
Cohesion: 0.32
Nodes (15): __dirname, __filename, getAgentsAndSkills(), getComponentsAndLibs(), getDocumentationFiles(), getPagesAndApis(), getPrismaModels(), getVersionStatus() (+7 more)

### Community 21 - "executive/stats/route.ts"
Cohesion: 0.18
Nodes (13): classifyAcSession(), dynamic, GET(), getMonthDateRange(), revalidate, CODE_TO_GROUP_MAP, EXECUTIVE_CATEGORY_GROUPS, ExecutiveCategoryGroupConfig (+5 more)

### Community 22 - "self_check.py"
Cohesion: 0.14
Nodes (11): canonical_controller(), check_motion(), check_scripts(), check_svgs(), DiagramParser, is_approved_google_fonts_stylesheet(), main(), normalized_controller() (+3 more)

### Community 23 - "capture_student_main_dashboard.js"
Cohesion: 0.08
Nodes (17): fs, IMAGES_DIR, path, puppeteer, studentUser, fs, IMAGES_DIR, mockBorrowData (+9 more)

### Community 24 - "google-drive.ts"
Cohesion: 0.08
Nodes (51): dynamic, GET(), checkUploadRateLimit(), dynamic, GET(), getClientIp(), POST(), uploadRateMap (+43 more)

### Community 25 - "useAuth"
Cohesion: 0.12
Nodes (24): AdminFeedbackPage(), AdminConsolePage(), AdminCatalogSandboxPage(), AdminSandboxHubPage(), AirConditioningPage(), formatPurposeWithNote(), THAI_DAY_NAMES, THAI_MONTHS (+16 more)

### Community 26 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, autoprefixer@^10.4.20, postcss@^8.5.2, @types/bcryptjs@^2.4.6, @types/node@^22.13.4, @types/pg@^8.23.1, @types/react@^19.0.10, @types/react-dom@^19.0.4 (+14 more)

### Community 27 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcryptjs@^3.0.3, clsx@^2.1.1, docx@^9.8.1, html5-qrcode@^2.3.8, lucide-react@^0.475.0, next@^15.2.0, @prisma/client@^6.4.1 (+15 more)

### Community 28 - "scripts"
Cohesion: 0.09
Nodes (23): scripts, build, build:cf, dev, graphify, graphify:build, graphify:explain, graphify:god-nodes (+15 more)

### Community 29 - "ref_fs"
Cohesion: 0.12
Nodes (9): shadowBase64, diecutBase64, shadowBase64, diecutBase64, origBase64, shadowBase64, fs, path (+1 more)

### Community 30 - "maintenance/page.tsx"
Cohesion: 0.21
Nodes (24): MaintenanceDashboardPage(), AssetRepairHistoryModal(), AssetRepairHistoryModalProps, MaintenanceAttachmentViewerModalProps, formatThaiDate(), ServiceRecordDetailModal(), ServiceRecordDetailModalProps, ServiceRecordFormModal() (+16 more)

### Community 31 - "chatbot.ts"
Cohesion: 0.12
Nodes (35): AdminChatbotCommandCenterPage(), ChatMessage, DiagnosticsReportState, DailyBriefingCard(), DailyBriefingCardProps, ChatMessage, LabCopilotWidget(), PendingActionCard() (+27 more)

### Community 32 - "app/page.tsx"
Cohesion: 0.13
Nodes (20): DashboardPage(), DAYS_OF_WEEK, getCleanLocalDateStr(), getRoomCategory(), ROOM_CATEGORIES, RoomCategory, RoomsPage(), SchedulePage() (+12 more)

### Community 33 - "maintenance-attachments.ts"
Cohesion: 0.13
Nodes (30): PublicAssetPage(), MaintenanceReportContent(), MaintenanceReportPage(), ConsumableDetailModalProps, compressImageIfNeeded(), DriveStatusResponse, fetchDriveStatusOnce(), MaintenanceAttachmentUploader() (+22 more)

### Community 34 - "render_system_flow.js"
Cohesion: 0.09
Nodes (16): allFiles, getFiles(), results, fs, path, puppeteer, fs, path (+8 more)

### Community 35 - "ebooks/page.tsx"
Cohesion: 0.23
Nodes (13): AdminEBooksSandboxPage(), hydrateBooks(), COVER_CATEGORY_LABELS, DEFAULT_EBOOKS, EBookItem, EBookPage, extractGoogleDriveFileId(), idbLoadEBooks() (+5 more)

### Community 36 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 37 - "courses/page.tsx"
Cohesion: 0.16
Nodes (14): CoursesPage(), ExecutiveDashboardPage(), CourseEnrollmentModal(), CourseEnrollmentModalProps, CourseSummary, EnrolledItem, getCohortPrefix(), parseStudentIdsFromText() (+6 more)

### Community 38 - "requireActiveActor"
Cohesion: 0.15
Nodes (20): POST(), getAttemptTracker(), POST(), timingSafeCompareOtp(), GET(), GET(), PUT(), extractUserFromRow() (+12 more)

### Community 39 - "BorrowCatalogBrowser.tsx"
Cohesion: 0.19
Nodes (19): BorrowCatalogBrowser(), BorrowCatalogBrowserProps, BorrowRow, CATALOG_THEMES, CatalogAssetItem, CatalogColorThemeKey, CatalogItem, getCustomBadgeMeta() (+11 more)

### Community 40 - "xlsx"
Cohesion: 0.14
Nodes (11): fs, path, prisma, { PrismaClient }, XLSX, fs, importUpdatedImages(), path (+3 more)

### Community 41 - "chatbot-tools.ts"
Cohesion: 0.19
Nodes (14): KnowledgeItem, LAB_KNOWLEDGE_BASE, scoreKnowledgeItem(), searchKnowledgeBase(), searchSystemGuides(), SystemGuideResult, CHATBOT_TOOL_DECLARATIONS, denyPermission() (+6 more)

### Community 42 - "chatbot/route.ts"
Cohesion: 0.21
Nodes (12): POST(), GET(), POST(), dynamic, POST(), buildDailyBriefing(), DEFAULT_AI_CONFIG, getAiCopilotConfigForActor() (+4 more)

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
Cohesion: 0.23
Nodes (11): FeedbackRecord, FeedbackSummary, DEFAULT_CFG, detectCompletedAction(), FeedbackConfigState, PendingPromptContext, PostActionFeedbackModal(), FEEDBACK_CATEGORY_LABELS (+3 more)

### Community 53 - "update_riester_omron.js"
Cohesion: 0.25
Nodes (6): fs, main(), path, prisma, { PrismaClient }, xlsx

### Community 54 - "seed.js"
Cohesion: 0.29
Nodes (5): cleanAndSeed(), fs, path, prisma, { PrismaClient }

### Community 55 - "capture_realistic_overview.js"
Cohesion: 0.25
Nodes (6): fs, IMAGES_DIR, mockBorrowData, path, puppeteer, studentUser

### Community 57 - "execute_brand_model_fix.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, xlsx

### Community 59 - "maintenance/[id]/route.ts"
Cohesion: 0.33
Nodes (11): dynamic, PUT(), dynamic, GET(), POST(), mergeMaintenanceAttachments(), sanitizeAttachmentsForStorage(), parseOptionalDate() (+3 more)

### Community 60 - "@opennextjs/cloudflare"
Cohesion: 0.29
Nodes (4): allowedFrameAncestors, nextConfig, @opennextjs/cloudflare@^1.20.12, @opennextjs/cloudflare

### Community 62 - "restore-backup.mjs"
Cohesion: 0.40
Nodes (5): convertDates(), dateFieldNames, prisma, restore(), tableOrder

### Community 63 - "enrollments/route.ts"
Cohesion: 0.54
Nodes (7): DELETE(), GET(), loadAuthenticatedActor(), normalizeStudentCodeKey(), POST(), extractCohortPrefix(), isStudentUser()

### Community 64 - "notifyRoles"
Cohesion: 0.21
Nodes (15): GET(), BorrowActionError, PUT(), PUT(), PUT(), ALL_APPROVAL_SCOPES, ApprovalScopeType, canUserApprove() (+7 more)

### Community 65 - "notifications.ts"
Cohesion: 0.18
Nodes (19): GET(), POST(), PUT(), POST(), GET(), getRenderedNotification(), interpolateVariables(), createMultipleNotifications() (+11 more)

### Community 66 - "render_vertical_flowchart.js"
Cohesion: 0.29
Nodes (5): fs, MANUAL_IMG_DIR, path, puppeteer, TARGET_DIR

### Community 67 - "tailwindcss"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.17, tailwindcss, config

### Community 69 - "chatbot-admin-actions.ts"
Cohesion: 0.29
Nodes (11): ADMIN_ACTION_TOOL_DECLARATIONS, assertStaffActor(), executeConfirmedAdminAction(), getActionSuggestedLinks(), makeActionId(), normalizeRoomToken(), proposeAdminAction(), resolveRoomsByAliases() (+3 more)

### Community 70 - "reorder_sim_and_fms.js"
Cohesion: 0.29
Nodes (5): fs, path, prisma, { PrismaClient }, XLSX

### Community 73 - "build_student_ui_mockups.js"
Cohesion: 0.29
Nodes (5): fs, IMAGES_DIR, mockups, path, puppeteer

### Community 74 - "xlsx"
Cohesion: 0.07
Nodes (20): xlsx@^0.18.5, xlsx, fs, masterFiles, path, XLSX, fs, path (+12 more)

### Community 78 - "ChatMarkdown.tsx"
Cohesion: 0.48
Nodes (6): ChatMarkdown(), ChatMarkdownProps, CopyableCodeBlock(), isTableSeparator(), parseTableRow(), renderInlineTokens()

### Community 79 - "GoogleDriveSetupModal.tsx"
Cohesion: 0.50
Nodes (4): GoogleDriveSetupModal(), GoogleDriveSetupModalProps, GoogleDriveStatus, clearCachedDriveStatus()

### Community 80 - "lucide-react"
Cohesion: 0.18
Nodes (10): lucide-react, AdminErrorProps, BorrowRequestContent(), BorrowRequestPage(), PracticeKitsPage(), PracticeBookingContent(), PracticeBookingPage(), StudentCourseNotice() (+2 more)

### Community 87 - "react"
Cohesion: 0.13
Nodes (16): react, PublicConsumablePage(), GlobalErrorProps, LoginPage(), CabinetStoragePage(), RoomStoragePage(), ThemeToggle(), ThemeToggleProps (+8 more)

### Community 90 - "auth-context.tsx"
Cohesion: 0.13
Nodes (21): ActivityLogItem, AuditLogsPage(), SessionActivityWatcher(), SessionTimeoutModal(), SessionTimeoutModalProps, AuthContext, AuthContextType, AuthProvider() (+13 more)

### Community 91 - "version-bump.mjs"
Cohesion: 0.18
Nodes (9): arg, __dirname, __filename, parts, pkg, pkgPath, ROOT_DIR, today (+1 more)

### Community 93 - "pos/page.tsx"
Cohesion: 0.32
Nodes (4): CartItem, PosPage(), PosReceiptModal(), PosReceiptModalProps

### Community 94 - "request-email-change/route.ts"
Cohesion: 0.48
Nodes (5): POST(), POST(), generateOtp(), sendEmailChangeOtpEmail(), sendPasswordResetEmail()

### Community 98 - "room-schedules/route.ts"
Cohesion: 0.38
Nodes (5): CORS_HEADERS, dynamic, GET(), getSyncApiKey(), timingSafeKeyMatch()

### Community 99 - "reminders/route.ts"
Cohesion: 0.67
Nodes (5): GET(), POST(), processReminders(), timingSafeMatch(), verifyAuth()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `inventory/page.tsx`, `formatUserName`, `session.ts`, `invalidateCache`, `invalidateCache`, `AppLayout.tsx`, `createNotification`, `academicTerm.ts`, `ac-memo-docx.ts`, `quick-action/route.ts`, `date-time-utils.ts`, `executive/stats/route.ts`, `google-drive.ts`, `useAuth`, `package.json`, `dependencies`, `maintenance/page.tsx`, `chatbot.ts`, `app/page.tsx`, `maintenance-attachments.ts`, `ebooks/page.tsx`, `courses/page.tsx`, `requireActiveActor`, `chatbot/route.ts`, `feedback/page.tsx`, `maintenance/[id]/route.ts`, `upload/route.ts`, `enrollments/route.ts`, `notifyRoles`, `notifications.ts`, `ChatMarkdown.tsx`, `lucide-react`, `react`, `auth-context.tsx`, `pos/page.tsx`, `request-email-change/route.ts`, `room-schedules/route.ts`, `reminders/route.ts`?**
  _High betweenness centrality (0.215) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.04044750430292599 - nodes in this community are weakly interconnected._
- **Why does `@prisma/client` connect `@prisma/client` to `notifyRoles`, `next`, `reorder_sim_and_fms.js`, `xlsx`, `xlsx`, `list_consumables.js`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `simulate_full_system.js`, `update_riester_omron.js`, `seed.js`, `execute_brand_model_fix.js`, `package.json`, `dependencies`, `restore-backup.mjs`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `inventory/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06274509803921569 - nodes in this community are weakly interconnected._
- **Why does `xlsx` connect `xlsx` to `inventory/page.tsx`, `formatUserName`, `auth-context.tsx`, `reorder_sim_and_fms.js`, `courses/page.tsx`, `xlsx`, `academicTerm.ts`, `generate_consumables_excel.js`, `import_consumables.js`, `generate_sample_excel_reports.js`, `feedback/page.tsx`, `update_riester_omron.js`, `maintenance/page.tsx`, `execute_brand_model_fix.js`, `package.json`, `useAuth`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `formatUserName` be split into smaller, more focused modules?**
  _Cohesion score 0.11090225563909774 - nodes in this community are weakly interconnected._
- **Should `session.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06223358908780904 - nodes in this community are weakly interconnected._