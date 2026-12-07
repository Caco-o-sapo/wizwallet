# Changelog

## V0.10.38 — Desktop Header Vertical Offset

- Lower the desktop header brand, workspace breadcrumb and action controls together by 7px after screenshot review showed the full content row still sitting too close to the top edge.
- Keep the mobile header untouched and bump the stylesheet cache key so the adjustment is requested by browsers.
- Source and cache-key checks completed; final visual acceptance remains pending.

## V0.10.37 — Header Stylesheet Cache Bust

- Fix the desktop header alignment update not appearing because the stylesheet URL retained the previous cache-busting query string.
- Update the stylesheet URL in the HTML entry point so browsers request the latest V0.10.36 vertical-centering rules.
- Mobile CSS rules remain unchanged. Source references and stylesheet URL verified; browser/deployment confirmation remains pending.

## V0.10.36 — Desktop Header Vertical Alignment

- Explicitly center the desktop header brand, workspace breadcrumb and action group within the header bar.
- Normalize action button heights, line-height, margins and icon alignment to prevent inherited row styles from shifting controls upward.
- Mobile header rules are untouched. Static CSS brace and selector review completed; browser visual verification and deployment confirmation remain pending.

## V0.10.35 — Desktop Header Alignment

- Restore the WizWallet brand lockup at the left of the desktop header; keep the workspace/page breadcrumb as secondary context beside it and the action controls aligned at the far right.
- Add a narrower desktop breakpoint to reduce spacing and wordmark size without changing the mobile header layout.
- Preserve all existing header controls and behavior. Static CSS review completed; live browser acceptance and deployment verification remain pending.

## V0.10.34 — Global Header Refresh

- Refresh the shared application header with a clearer WizWallet brand lockup, elevated surface, refined action controls and a more legible staff workspace breadcrumb.
- Preserve the existing PT Help, theme and app-install controls, their IDs, behavior and visibility rules.
- Add responsive spacing and compact mobile sizing; respect dark mode, high-contrast palettes and reduced-motion preferences.
- Visual-only change: no authentication, account, role, navigation or backend behavior changed. Static source review completed; live desktop/mobile browser acceptance remains pending.


## V0.10.33 — Student Home Card Theme Fix

- Prevent the selected book's accent color from painting the student welcome header as a separate green/orange/purple block; it now stays transparent inside the unified wallet card.

## V0.10.32 — Student Home Card Polish

- Refine the combined student welcome, balance, Wally artwork and WizCard action as one continuous WizWallet card, with a consistent navy-to-blue-to-teal gradient and subtle depth.
- Remove the student book-palette colors from this card so the welcome area and wallet balance no longer look like mismatched sections.
- Keep the responsive layout and high-contrast appearance intact.


## V0.10.31 — Inline Portuguese Help

- Show Portuguese guidance directly below its related English text while PT Help is enabled; no hover, focus, touch discovery or floating tooltip.
- Keep original text and controls intact, synchronize the header and Settings toggles, and make mobile checklist translations visible when enabled.
- JavaScript syntax, CSS brace balance and source-level toggle checks passed. Full browser acceptance remains pending.

## V0.10.30 — Contextual Portuguese Help

- Keep Portuguese guidance out of the page layout. The original paragraphs, labels, buttons and form controls remain unchanged; one floating tooltip shows the relevant explanation when the related item is hovered, keyboard-focused or tapped.
- Reuse the existing PT Help switch. No extra per-item buttons, DOM replacement, database changes or permission changes.
- JavaScript syntax, CSS parsing and simulated hover/focus/touch/layout-preservation checks passed. Full browser acceptance on the live site remains pending.

## V0.10.29 — Student Home Refresh

- Combine the student welcome header, available W$ balance, WizCard action and Wally artwork into one responsive home card.
- Replace the stack of separate home shortcuts with one compact launcher for activity, current book, WizStore, WizPlay and WizTalk. Move official Wizard platform links into the same section.
- Keep the first-steps progress visible while collapsing its three individual tasks by default; the tutorial library remains one click away.
- No database schema, role permissions, reward rules or transaction behavior changed. Static JavaScript and structural checks passed; real desktop/mobile browser acceptance remains pending.

## V0.10.28 — Student Tutorial Library

- Restore a clear tutorial entry point on the student home screen. Students can replay the quick intro, the full onboarding, or individual guides for Wallet/WizCard, activity history, WizStore, WizPlay and WizTalk.
- Replaying an individual guide opens the relevant module and displays its guidance again, even if the student dismissed it previously. First-visit tips remain dismissible and are not shown repeatedly.
- No database schema, reward rules or permissions changed. JavaScript syntax and structural checks passed; real-device browser acceptance remains pending.

## V0.10.27 — Student Onboarding Refresh

- Replace the mandatory eight-step first-login tour with a three-step introduction focused on WizDollars, wallet basics and password safety. Keep the complete eight-step tour available from Settings.
- Add a student first-steps checklist for activity history, WizStore and WizPlay; progress is saved per account in the current browser; history and WizStore count on opening, while WizPlay counts after a game starts.
- Add dismissible first-visit guidance to WizStore, WizPlay and WizTalk. No database schema, permissions or reward rules changed.
- JavaScript syntax and structural checks passed. Real mobile/desktop browser acceptance remains pending.

## V0.10.26 — WizTalk Question History

- Replace the hard-to-use archive dropdown with a searchable history dialog showing previous questions as selectable cards, including their dates.
- Add a clear return-to-today action when viewing an archived question. Preserve existing answers, pagination, moderation, notifications, role rules and the current archive RPC; no database changes.
- JavaScript syntax and structural checks passed. Real desktop/mobile browser interaction testing remains pending.

Notable WizWallet implementation milestones. All versions remain pre-release until the school acceptance and security gates in [ROADMAP.md](ROADMAP.md) are satisfied. Dates are omitted where historical release dates have not been verified.

## V0.10.25 — Sidebar Avatar

- Show the saved profile avatar in the desktop sidebar account control for students and staff, and refresh it immediately after an avatar change.
- Keep the existing initial fallback when no avatar is selected. No database or permission changes.

## V0.10.24 — Profile Avatars

- Load each account's saved avatar through the authenticated `wiz_profiles` read policy and reuse it in the dashboard, settings profile, user directory, account details, student wallet directory, selected-wallet summary, group rewards and store checkout.
- Keep initials/WizWallet fallback when no avatar is selected. The WizCard continues using the same saved avatar; anonymous daily rankings and WizTalk aliases remain unchanged.
- No database schema, role, or permission changes.

## V0.10.23 — Academy Focus

- Replace stacked simulation panels with focused activity states, explicit phase indicators, compact wallet context and in-place completion. Keep the desktop lesson rail, add a mobile lesson chooser and contextual help with a wide-screen sidebar or responsive modal/sheet. Keep restart/help and the next-lesson action near the exercise; step-specific controls remain in the active panel.
- Preserve all 17 simulated lessons, role tracks, guided/quick settings and browser-local progress. Close and dispose Academy dialogs on session reset. Shared stylesheet and controller used by both Academy entry points.
- JavaScript syntax checked and 26 mock-DOM assertions passed, including six complete simulated workflows, opening all 17 lessons, incorrect wallet selection, batch back navigation, help and lesson selection, remount and role filtering. Real desktop/mobile browser layout, focus and interaction acceptance remain pending. No backend changes.

## V0.10.22 — Academy & Quick Guide Refresh

- Align staff quick guides and training with the current wallet directory, catalog checkout, product editor, staged rewards, user management tabs, report filters/details, sign-in and settings navigation.
- Add five guide topics and simulated lessons: product management, account management, password recovery, reports, and reading/accessibility. Total: 15 guide topics and 17 Academy lessons (teacher: 8; cashier: 10; administrator: 17).
- Replace unsupported participation reward category with Homework/Tarefa; simulate individual reward confirmation and the two-stage group workflow. Recovery training remains hypothetical and does not enable issuance. Existing browser-local training progress and role tracks retained.
- Static JavaScript syntax and guide-to-lesson role mappings checked. Authenticated and standalone browser interaction testing pending. No backend changes.

## V0.10.21 — Staff Workspace Refresh

- Focused staff wallets, staged group rewards, report filter modal and compact transaction records with detail dialogs. Existing backend rules preserved; browser validation pending.

## V0.10.20.1 — Account Management Tabs

- Separate profile, security, movements and audit tabs. Recovery issuance configuration unchanged.

## V0.10.20 — User Management Refresh

- Responsive user directory, focused account dialog and lazy history/recovery sections. Existing admin-only authorization and confirmation flows preserved. Browser validation pending.

## V0.10.19 — Login Experience Refresh

- Simplified responsive sign-in screen, expandable session guidance and clearer recovery/enrollment actions. Preserve Wally and existing authentication behavior. Browser validation pending.

## V0.10.18.1 — Product Editor Refresh

- Responsive product create/edit modal, live storefront preview and sticky actions. Existing save and inventory rules unchanged; browser validation pending.

## V0.10.18 — WizStore Retail Experience

- Redesigned catalog presentation, stock filtering and sorting, staff operations shortcuts, product management menu and live edit preview. Clearer checkout rows and cart quantities. Existing permissions and backend unchanged; browser validation pending.

## V0.10.17 — Settings Redesign

- Task-oriented settings navigation, six categories, responsive layouts, staff translations and mobile sign-out shortcut. Existing preference and security handlers preserved; browser validation pending.

## V0.10.16 — WizPlay Collection Library

- Responsive centered book picker, larger covers, numbered steps, contextual mascot and game-specific start labels. Browser validation pending.

## V0.10.12 — Wizard Typography

- Self-host Open Sans as the default font with regular and italic styles, bold uppercase module titles, and readable sentence-case learning content. Retain existing font overrides and accessibility settings. Browser validation pending.

## V0.10.11 — Readability & Accessibility Update

- Increase default body and supporting text sizes, improve line spacing, secondary text contrast and form typography across student and staff modules.
- Preserve existing accessibility preferences and responsive dashboard grids. Browser, zoom and contrast testing pending.

## V0.10.10 — Wizard Resources

- Add grouped official platform shortcuts to Learning Hub and Wiz.Me on student home, with external-tab navigation and no credential sharing. Browser and destination checks pending.

## V0.10.9.1 — Collection Counts

- Calculate book card counts dynamically from the eligible pool of each game.

## V0.10.9 — WizPlay Gameplay Update

- Added 275 original supplementary vocabulary and sentence entries across 11 book collections; 500 placements after per-collection deduplication for WizMatch and WizBuilder.
- Separate local non-repeating cycles for each free practice game and collection.
- Game-specific animations for typing, tile reveals, memory flips, matching, sentence selection and results; reduced motion retained.
- Daily server rules and five-letter answer pools unchanged. Browser and content alignment review pending.

## V0.10.8.1–V0.10.8.2 — Wally Containment

- Standardized contextual mascot sizes, replaced fragile float headings and versioned assets. Visual testing pending.

## V0.10.8 — Wally Comes Alive!

- Expand Wally into student and staff submenus, active games and embedded Academy missions.
- Trigger contextual finite mascot animations when visible, including dynamically generated SVGs; retain reduced-motion support.
- Responsive art within existing headings instead of new panels. No backend changes; browser/mobile testing pending.

## V0.10.7 — WizTalk Community Refresh

- Question-first layout, integrated composer, compact notification settings, community statistics and secondary archive controls. Existing functionality retained; visual acceptance pending.

## V0.10.6 — WizWallet in Motion

- Shared lightweight page, dialog, dashboard and onboarding animations, tactile button feedback, card hover and finite mascot greetings.
- Respect system and app reduced-motion settings. No backend changes or delayed actions. Visual regression testing pending.

## V0.10.5 — Wally's Guided Tour

- Eight bilingual student onboarding steps covering personalization, rewards, store, English games, community and school ID.
- Wally throughout the tour, contextual module previews, corrected progress layout and sticky mobile navigation.
- Keep optional avatar/book choices, skip and replay; allow retry after a save failure. Existing completed tours are not reset. Added wallet replay shortcut and a compact six-tile student dashboard. No backend changes; browser and save-flow testing pending.

## V0.10.4 — WizCard Refresh

- Redesigned the student credential with Wally, clearer identity hierarchy, white QR area and integrated manual ID copy button.
- Removed duplicate WizCard navigation entry from desktop and mobile; retained the wallet shortcut.
- QR payload, staff scanner and backend permissions unchanged. Visual and scanner regression tests pending.

## V0.10.3 — Meet Wally, Again!

- Keep Wally visible on compact mobile layouts, including login, wallet, store and Academy.
- Add contextual mascot poses to WizTalk, the community empty state, staff guide and settings help.
- Preserve original artwork, decorative accessibility semantics and responsive sizing. Visual regression testing pending; no backend changes.

## V0.10.2 — Notifications & Learning Support

### Added
- Three individually curated English–Brazilian Portuguese vocabulary entries for each of 365 daily prompts (1,095 entries).
- Question-pattern sentence starters and fallback support for manually published questions.
- Per-account/browser unread question indicator across desktop and mobile navigation.
- Optional per-device daily Web Push enrollment and cancellation controls.
- Service worker notification handling and WizTalk deep links.
- Server-side dispatcher, private subscription records, protected VAPID keys and scheduled delivery with retry limits.

### Verified / pending
- Prompt/vocabulary coverage checked; push service initialization returned HTTP 200 with no subscribed devices.
- Daily question and notification Cron jobs confirmed active.
- Actual notification delivery, device permissions, unsubscribe behavior, authenticated browser regression and security acceptance remain pending.

## V0.10.1 — Community Engagement
- Expanded the bank to 365 unique prompts across 15 categories, all translated into Brazilian Portuguese; database counts verified.
- Teacher's Pick for approved answers and private participation streaks based on consecutive days with approved answers.
- No competitive community ranking or WizDollar rewards.

## V0.10.0.1 — WizTalk Layout Refresh
- Two-column responsive conversation workspace, separate community feed, improved composer and Portuguese learning help.
- Translated the first 150 prompts.

## V0.10.0 — WizTalk Community Update
- Moderated shared daily English questions, automatic publication at 08:00 São Paulo and manual publishing for teachers/admins.
- Initial 150 prompts across 15 topics; unused-question tracking and topic variation.
- One answer per participant per day, staff approval, daily aliases, positive reactions, reporting, withdrawal and paginated recent archive.
- Admin automation control; no wallet rewards, private messages or media attachments.

## V0.9.17.2 — Directory Pagination
- Eight-record client-side pages for wallet, group rewards and account management.
- Preserve batch selection between pages and search across loaded records; server-side scaling remains planned.

## V0.9.17.1 — Wallet Action Polish
- Compact reward/purchase selector shared by teachers and administrators.

## V0.9.17 — Teacher Store Access
- Teachers can view visible catalog items and stock, and perform catalog checkout.
- Cashier/admin retain catalog management, stock adjustment and manual purchase access; admin-only reversals.
- SQL role checks passed; real checkout workflow tests pending.

## V0.9.16–V0.9.16.4 — Academy & Staff Help
- Twelve staff practice lessons, role tracks, guided and quick practice, local progress.
- Integrated Academy course layout and searchable role-aware Staff Help Center.
- Training remains simulated and separate from real balances.

## V0.9.15–V0.9.15.1 — WizPlay Expansion
- WizMatch English–Portuguese memory pairs and WizBuilder example sentence reconstruction.
- Compact book selection alongside WizWord and WizWord Daily.

## V0.9.13–V0.9.14 — Sessions & Installation
- Optional remembered student sessions on personal devices, up to seven days on compatible browsers.
- Device-specific PWA installation guidance and prominent shortcuts.
- Session and device acceptance tests pending.

## V0.9.11–V0.9.12 — Navigation Refresh
- Grouped desktop sidebar, account footer, breadcrumbs, responsive role navigation and layout refinements.
- Removed the visible pilot banner; pre-release restrictions remain in force.

## V0.1–V0.9.10.2 — Foundations
- Authentication, invitation enrollment, wallet ledger, individual and batch rewards, account administration, WizCard, WizPlay, WizProfile, reporting, support, PWA, accessibility preferences, school catalog and atomic stock-linked checkout.
- See [implementation history](ROADMAP.md#implementation-history) for detailed milestones and verification limitations.
