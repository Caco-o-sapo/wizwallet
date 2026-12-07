# WizWallet — Roadmap

**Current implementation milestone: V0.10.38 — Desktop Header Vertical Offset**

Private pilot; fictional accounts only. Implementation, database verification, browser acceptance and production approval are separate milestones.

## Current priorities

| Priority | Work | Status |
| --- | --- | --- |
| P0 | WizTalk device enrollment, actual push delivery, notification click, unsubscribe and denied permissions | Pending end-to-end test |
| P0 | Role authorization and moderation/reporting tests, student isolation, session expiry/revocation, privacy and safeguarding review | Release gate |
| P0 | Ledger/checkout concurrency, recovery restrictions, backup and restore drill, paper balance reconciliation | Release gate |
| P1 | Responsive and accessibility regression across all roles, PWA installation and update flow | Pending |
| P1 | Server-side student directory pagination and search for larger cohorts | Planned |
| P1 | Review prompt bank exhaustion, archive access and community/notification retention policy | Planned |
| P2 | Further learning and UX improvements based on pilot feedback | Backlog |

## Release milestones

- **V0.10.5 (implemented):** eight-step bilingual student onboarding with Wally and updated module introductions. Browser acceptance pending.

- **V0.10.4 (implemented):** refreshed WizCard design with Wally, dedicated QR and manual ID area, and wallet-only entry point. Visual and scanner regression tests pending.

- **V0.10.3 (implemented):** expanded mascot presence, compact mobile layouts and additional WizTalk/help appearances. Visual acceptance pending.

- **V0.10.2 (implemented):** WizTalk prompt bank, learning support, community interactions and notification infrastructure. Actual device delivery is not yet verified.
- **V1.0 RC (planned):** school authorization, fictional-account acceptance suite, security and privacy review, recovery validation, backup/restore and paper balance reconciliation.
- **V1.0 (planned):** launch only after school approval and release gates are satisfied. No real student data before approval.

## Implementation history

### V0.10.38 — Desktop Header Vertical Offset

- Move the desktop header brand, breadcrumb and action controls down together by 7px to correct the visible top-heavy alignment reported after screenshot review.
- Mobile rules remain untouched; update the stylesheet cache key.
- Source verification completed. Awaiting screenshot-based visual acceptance after deployment.

### V0.10.37 — Header Stylesheet Cache Bust

- Correct the stale stylesheet cache-busting URL in `index.html`, ensuring clients fetch the V0.10.36 desktop vertical-centering rules rather than the original V0.10.34 stylesheet response.
- Mobile rules remain unchanged. Source verification completed; visual browser acceptance and live Cloudflare Pages deployment confirmation remain pending.

### V0.10.36 — Desktop Header Vertical Alignment

- Vertically center the desktop header brand, breadcrumb and actions; normalize control heights and icon line boxes to prevent upward drift from inherited row/button styles.
- Leave mobile header styling unchanged.
- Static CSS review completed. Browser visual acceptance and live Cloudflare Pages deployment verification remain pending.

### V0.10.35 — Desktop Header Alignment

- Restore the WizWallet logo/wordmark as the leading desktop header element, with the workspace breadcrumb as secondary context and action buttons aligned to the right.
- Add compact desktop spacing for intermediate viewport widths; leave mobile styling and navigation behavior unchanged.
- Static source review completed. Visual browser acceptance and live Cloudflare Pages deployment verification remain pending.

### V0.10.34 — Global Header Refresh

- Refresh the shared top application header with a stronger WizWallet brand lockup, refined action controls and a clearer staff workspace breadcrumb.
- Preserve the existing PT Help, theme and install controls, their visibility rules, IDs and behavior. Keep student and staff navigation logic, role permissions, authentication and backend operations unchanged.
- Responsive treatment for desktop and narrow mobile screens; retain dark mode, high-contrast palette and reduced-motion support.
- Static source review completed. Desktop/mobile browser acceptance and live Cloudflare Pages deployment verification remain pending.


### Foundations (V0.1–V0.6a)
- V0.1–V0.3: wallet, authentication, invite-based enrollment, individual rewards and store purchases.
- V0.4: user management and administrative audit.
- V0.5: atomic group rewards, per-student amounts.
- V0.5.1: encrypted recoverable unused invitations and twelve preset avatars.
- V0.6a: authenticated own-password change, password visibility, account settings and school-assisted recovery information. Browser testing pending.

### V0.6b–V0.9.10.2
- V0.6b: student-only school-mediated native Supabase recovery: authenticated admin issuance, identity confirmation, audit, rate limits and native redemption implemented in code; issuance remains disabled pending authorized school review of the 900-second native OTP expiry, prior token invalidation, session revocation and end-to-end tests. Never expose service-role keys or a public privileged password-reset endpoint.
- V0.7: school-wide transaction history and filtered statistics, daily and category breakdowns, pagination, and current circulation; implemented, browser tests pending. Full reversal/reconciliation workflow remains a future task. Legacy demo retired; root redirects to the pilot.
- V0.8: WizCard, private student ID with local QR, manual card lookup and camera scanning for admin/cashier. Manual lookup validated in pilot; V0.8.1 replaces the mandatory native BarcodeDetector API with a locally bundled QR decoder, with camera permission/error guidance. Camera retest pending. Identification only, not payment authorization.
- V0.9: installable PWA with manifest, icons, standalone mode, install guidance, connection notice and network-only authenticated data. Static offline fallback only; no credentials, balances, transactions or queued writes in the service worker cache. Implementation pending device/browser verification; complete UI/UX polish remains V0.9.2.
- V0.9.1: optional five-step student first-access onboarding: welcome, existing profile overview, avatar choice, WizDollars and WizCard introduction. Skip and replay from the profile; completion preference stored per account; no extra personal data, photos or public profiles. Implemented; browser and device tests pending.
- V0.9.2: unified navigation for every role; student wallet/history/WizCard/settings; centralized profile and security; light/dark/system theme, reading font, text size, spacing, contrast and reduced-motion controls; wider desktop workspace, responsive grids, shared navigation icons and subtle animation. Optional private-tab access-token persistence for up to 30 minutes or native JWT expiry (no refresh token/password stored). Implemented, browser/device regression and accessibility checks pending. Review remaining screen polish after feedback.
- V0.9.2.1: mobile-first follow-up: bottom navigation by role, admin More menu, mobile dialogs, larger controls, responsive forms and lists, selected-account jump, safe-area/keyboard handling. Browser/device retest pending.
- V0.9.3: WizPlay student tab with WizWord, a five-letter English practice puzzle. Three approximate difficulty levels, 48 curated answers with Portuguese translations, English definitions and original example sentences; local practice dictionary, physical/on-screen keyboard, optional hints/reveal, accessible result symbols. No points, ranking, streak, timer or game data stored. Implemented; device testing pending. Word Scramble and Vocabulary Quiz remain planned.
- V0.9.3.1: expanded five-letter guess dictionary (15921 entries) derived from public-domain dwyl/english-words, 115 curated secret words, separate difficulty selection, responsive featured-game hub and puzzle workspace. No network calls or game data stored. Broad word list may contain rare terms; answer list is curated. Device checks pending.
- V0.9.3.2: ten initial book-inspired vocabulary collections (W2, W4, W6, W8, W12, Pre-Teens, Teens 2/4/6/8), 199 word placements across collections. Selected five-letter terms confirmed in teacher guides; original definitions/examples, no teacher materials distributed. W10 source was not supplied at the time. General modes remain available. Move current app to root; retain /pilot/ compatibility redirect and retire old scoped service worker. PWA migration/device checks pending.
- V0.9.3.3: added W10 collection with 30 verified five-letter terms from the supplied Checking Sentences guide, with original translations, definitions and example sentences; 11 collections, 229 total word placements. No teacher guide distributed. Browser/deploy verification pending.
- V0.9.3.4: replace WizWord collection dropdown with accessible radio-card categories, book-cover grids and difficulty cards; selected collection and word count shown before starting; preserve selections between rounds, reset on logout. Browser/device checks pending.
- V0.9.3.5: PT Help persists as a non-sensitive browser preference, synchronized header/settings controls, Portuguese guidance across login, enrollment, wallet, account settings, WizCard, staff tools and WizWord feedback. English remains primary. Coverage is contextual guidance, not complete UI translation; browser checks pending.
- V0.9.4a: administrator-only transaction reversals via a separate opposite ledger entry, mandatory reason visible to student, unique original link, active-student balance locking, idempotent retries, no negative balances, no reversal of reversals. Reports show reversal category, original references and gross credits/debits/purchases. Individual batch entries may be corrected; no bulk reversal. SQL rollback tests passed; browser checks pending. Password recovery issuance remains disabled pending review.
- V0.9.4b: recovery review and UI hardening. Verified database authorization denials and audit isolation; independent history/availability UI, clearer expiry and privacy guidance, explicit code dismissal. Issuance flag not changed. Native redemption, expiration, replaced code behavior and old session handling still require an approved isolated test; see ACCOUNT-RECOVERY.md. Not production-approved.
- V0.9.5: structured technical reports for signed-in users, own report history, admin inbox/status filters and status changes, per-account rate limits, no free text or attachments, reporter identity retained privately but not displayed. SQL rollback tests passed; browser checks pending. Backup/restore runbook in MAINTENANCE.md; no actual backup or restore executed.
- V0.9.6: initial security review: database role isolation and ledger integrity checks passed; advisor findings recorded; conservative Cloudflare security headers added. Auth configuration, session revocation, full teacher/cashier matrix, recovery, backup/restore, privacy approval and browser regression remain release gates. See SECURITY-REVIEW.md.
- V0.9.6.1: Portuguese-first shared sign-in and role-based staff localization (students remain English), core purchase controls and confirmations, Portuguese contextual staff guide with fictional examples. Localization coverage and browser regressions need review; no database or permission changes.
- V0.9.6.2: light default and reset, explicit theme choices retained; softer dark surfaces; visual theme cards, four optional color-vision palettes, font-size +/- and existing font/spacing/contrast/motion preferences. Key controls, charts and WizWord states recolored; not a certified accessibility audit. OpenDyslexic not bundled; font import unavailable. Browser/device checks pending.
- V0.9.6.3: WizWallet Academy, standalone Portuguese training simulation, five lessons for balance lookup, purchase, insufficient balance, simulated card lookup and error escalation. No backend requests, real accounts, free-text data or persisted progress. Local simulation only; browser checks pending.
- V0.9.6.4: smart invites, student-only multi-use (2–50), configurable 1/7/30-day validity, 32-word prefix and 12 random unambiguous characters (~64 bits), legacy-compatible normalization for existing Edge enrollment protocol, atomic row update + per-account redemption audit, encrypted reveal until exhausted/revoked, admin usage history and revoke/archive. SQL sequential rollback tests passed; no Edge function redeployed or auth settings changed. Actual simultaneous Auth/API enrollment and browser/deploy tests remain required. Share only in supervised enrollment; use short expiry and revoke remaining uses.
- V0.9.6.5: remove redundant student WizCard page and duplicate overview shortcut. Wallet button and desktop/mobile navigation open the existing student-only dialog directly, retaining the current page and restoring focus on close. No backend, QR payload or staff scanner changes. Browser/device retest pending.
- V0.9.7: WizProfile, optional current book selected in first-login tour or settings, 11 supported book IDs, student-only self update, approximate book color accents with accessibility palettes/high contrast taking precedence, automatic free-practice collection suggestion when no game is active. No change to enrollment endpoint; existing accounts may select later. SQL rollback tests passed; browser/deploy testing pending. Book is a self-reported preference, visible under existing profile read permissions, not official class placement.
- V0.9.8: WizWord Daily, student-only private server-selected puzzle per São Paulo calendar day, six validated guesses from the existing 15,921-word dictionary, 115 curated answer entries, exact-first duplicate letter scoring, resumable per-account state, request-ID retry and expected-attempt protection, answer/translation/definition/example only after completion. No hints, answer reveal, wallet rewards or visible countdown; server elapsed duration includes interruptions and is reserved for possible later optional ranking. SQL rollback tests passed for two fictional profiles, shared answer, six guesses, retry/resume, isolation and staff denial. Retention policy, browser/API/concurrency and midnight rollover tests pending.
- V0.9.8.1: compact WizPlay library with dedicated free-practice setup and collapsed planned games; optional daily leaderboard after completion. Only solved results explicitly shared per day appear, using randomly generated daily aliases; fewer attempts first, elapsed server seconds as tie-breaker (including breaks), equal scores share rank. Top 10 and own position; students can withdraw today's result. No real names, IDs, guesses or wallet rewards in leaderboard. SQL rollback tests passed; browser and deployment checks, simultaneous access and school approval/retention review pending.
- V0.9.8.2: Workspace Refresh across roles: student wallet quick cards, staff split student picker/work area, admin reward/purchase switch, collapsible staff guide/history, ten-row wallet history pagination, settings grouped into account/appearance/help, separate invite generation/history, report overview/history with collapsible filters, collapsible user audit/history and bounded directories. Existing RPCs and permissions unchanged; browser/mobile checks pending.
- V0.9.8.3: non-layout-shifting floating toast notifications, upper-right desktop and above mobile navigation, 5.5s success / 6.5s ordinary info, hover/focus/background pause, persistent warnings/errors and progress notices, dismiss control, reduced motion and session clear. Connectivity and update banners remain persistent actionable notices; inline form feedback unchanged. Native modal visibility and browser/device tests pending.
- V0.9.8.4: update availability uses a persistent floating notification in the shared toast stack. Update now retains the existing pending-action and dialog guards; Later minimizes to a floating reopen chip. No automatic reload on notification arrival. Browser/PWA waiting-worker tests pending.
- V0.9.9: Meet Wally — reusable original SVG mascot, six pose variations, shared vector coin/wallet/sparkle pattern; login, student wallet, onboarding, WizPlay results, empty student history, Academy and subtle WizCard/dashboard decoration. No new panels, external assets, tracking, backend or permission changes. Reduced-width layouts hide decorative art where space is limited; browser/device checks pending. See BRAND.md.
- V0.9.10: WizStore catalog and inventory. Authenticated students see visible products (Portuguese/English names, category, icon, W$ price and stock); active cashier/admin manage catalog, restocks, adjustments and audit. No online checkout or reservations; manual purchases do not change stock automatically yet. Private tables, RPC role checks, row locks and revision guards. Empty catalog by default. SQL rollback checks passed; browser/device and cashier workflow tests pending.
- V0.9.10.1: student-only private wishlist, saved per account, favorite heart and catalog/wishlist views, current own balance and per-product savings estimate, total for one of each visible saved item (including out-of-stock items). Hidden items are omitted; if republished, previous favorites reappear. No reservation, spending, stock change or staff access to individual wishes. Aggregate demand statistics deferred until school privacy review. SQL rollback tests passed; browser/device and end-to-end verification pending.
- V0.9.10.2: staff-only catalog checkout in selected student wallet, multi-item cart with revision checks and server-calculated price, atomic debit, stock deduction, sale item snapshots and audit. Same request ID retries safely within session. Admin full reversal restores stock through ledger trigger; confirm actual physical return before reversal. Legacy/manual purchase remains separate and does not update stock. SQL rollback tests passed for multi-item purchase, retry, stock and revision rejection, reversal and student denial. Browser, cashier role and concurrency verification pending.

### V0.9.11–V0.9.17.2 — Workspace and staff experience

- V0.9.11–V0.9.11.2: grouped role-specific navigation, collapsible full-height desktop sidebar, account footer, breadcrumb and mobile More menu; follow-up spacing and collapse refinements.
- V0.9.12: remove pilot banner from the interface without removing pre-release safety requirements.
- V0.9.13: optional remembered student sessions on compatible personal devices for up to seven days; staff remain limited to private-tab sessions. End-to-end session and revocation tests pending.
- V0.9.14: device-specific PWA installation guidance and installation shortcuts.
- V0.9.15–V0.9.15.1: WizPlay expands to WizMatch (English–Portuguese memory pairs) and WizBuilder (reconstruct original English example sentences), with compact book selection. No WizDollar rewards.
- V0.9.16–V0.9.16.4: staff Academy expanded to 12 lessons, role-specific tracks, guided/quick practice, local progress and integrated in-app course layout. Staff Help Center provides searchable role-aware procedures and practice links. Standalone Academy remains a simulation.
- V0.9.17: teachers can consult visible products and stock and perform stock-linked catalog checkout. Catalog editing, stock adjustments and manual purchases remain cashier/admin only; reversals admin only. SQL role checks passed; real checkout and browser tests pending.
- V0.9.17.1: shared compact reward/purchase selector for teachers and administrators.
- V0.9.17.2: client-side pagination for wallet, batch reward and user directories (eight records per page); search across loaded records and persistent batch selection, with a 50-student batch cap. Server-side pagination remains a scaling task.

### V0.10.0–V0.10.2 — WizTalk

- V0.10.0: moderated daily conversation wall for students, teachers and admins. Manual question publishing by teachers/admins; automatic publication at 08:00 São Paulo, admin-controlled, with unused-question selection and preference for topic variety. One answer per participant per day, maximum 300 characters, approval before public visibility, daily pseudonymous aliases, positive reactions, reporting, withdrawal and paginated recent archive. Initial 150 prompts in 15 categories. No wallet rewards.
- V0.10.0.1: responsive two-column conversation workspace, community feed, improved composer and Portuguese help. All initial prompts translated.
- V0.10.1: expand to 365 unique prompts across 15 categories, all translated into Brazilian Portuguese (database counts verified). Teacher's Pick for approved answers and personal streak based on consecutive days with approved answers. No competitive ranking.
- V0.10.2: question-pattern sentence starters, three curated bilingual vocabulary items for each bank question (1,095 total; coverage verified in repository), generic help for manual prompts, per-account/browser unread indicator, device-specific opt-in Web Push settings, service worker notification and deep link, server dispatcher with private subscription storage, protected keys and scheduled delivery. Initialization returned HTTP 200 with no subscribed devices; both Cron jobs confirmed active. Delivery, permissions, cancellation and browser/device acceptance remain unverified. This is an implementation milestone, not a production release.

### V0.10.3 — Meet Wally, Again!

- Expanded responsive mascot presence across login, balance, store, Academy, WizTalk, guide and help panels. Compact artwork replaces narrow-screen hiding rules; enlarged-text layouts wrap artwork to preserve content. Original six poses and decorative semantics retained. Browser/device acceptance pending; no backend changes.

### V0.10.4 — WizCard Refresh

- Responsive student identification card redesign, with Wally, clearer holder identity, isolated white QR area and integrated copy control. Removed duplicate desktop/mobile navigation entry; wallet button retained. QR generation, staff lookup and backend authorization unchanged. Browser/device and scanner regression tests pending.

### V0.10.5 — Wally's Guided Tour

- Eight-step student tour: welcome, avatar, book, WizDollars, WizStore, WizPlay, WizTalk and WizCard. Bilingual guidance, contextual mascot illustrations, module previews, adaptive progress segments and sticky mobile navigation. Existing optional profile choices, skip/replay and onboarding RPC retained; save failures remain retryable. No forced repeat for existing students. Browser/device and save-flow tests pending.

### V0.10.5 follow-up — Student home

- Six compact dashboard shortcuts in three desktop or two mobile columns; onboarding replay accessible directly from Wallet. Enlarged-text single-column layout retained.

### V0.10.6 — WizWallet in Motion

- Shared CSS/JS motion layer for page entry, dashboard tile stagger, dialog entry, button feedback, card hover, onboarding and finite Wally greetings. Honors system and app reduced-motion preferences; no navigation or transaction delays. Browser and mobile visual regression pending.

### V0.10.7 — WizTalk Community Refresh

- Question-first layout with integrated answer composer, compact notification preferences, community statistics and secondary archive controls. Existing RPCs unchanged; browser acceptance pending.

### V0.10.8 — Wally Comes Alive!

- Contextual mascot slots in student history, settings, active WizPlay games, staff invitation/history, user directory, group rewards, reports, support and Academy missions. Compact responsive artwork inside existing headings. Finite visibility-triggered greetings, thinking, celebration and gentle motion using existing SVG poses; system/app reduced-motion rules retained. No backend changes. Browser, mobile and game layout regression pending.

### V0.10.8.1–V0.10.8.2 — Mascot sizing

- Standardized contextual slots, bounded SVG dimensions and flex-based headings. Visual regression pending.

### V0.10.9 — WizPlay Gameplay Update

- Added 275 original thematic vocabulary/sentence entries across 11 book collections; 500 distinct placements within collections for matching/building. Supplementary material is not an official lesson glossary. Separate local rotation cycles for each free-practice game and collection. Added game-specific letter, reveal, flip, matching, retry and completion animations, including confirmed daily guesses. Five-letter bank and server daily schedule unchanged. Browser, mobile and pedagogical alignment tests pending.

### V0.10.9.1 — Collection counts

- Dynamic eligible-item counts per game and book, replacing hardcoded labels.

### V0.10.10 — Wizard Resources

- Compact responsive student-home shortcuts to Learning Hub and Wiz.Me. External navigation only; no account integration or data exchange. Browser and destination checks pending.

### V0.10.11 — Readability & Accessibility Update

- Shared typography stylesheet loaded after module styles; larger default body, supporting text, labels, buttons and game instructions, clearer light-theme secondary text and scalable font preferences. Responsive card grids retained. Visual regression, zoom and contrast acceptance pending; no backend changes.

### V0.10.12 — Wizard Typography

- Self-host Open Sans variable normal and italic fonts under SIL OFL. Bold uppercase module headings, sentence-case instructions and names, italic supplementary guidance; preserve font overrides and readability scale. Browser font loading and layout acceptance pending.

### V0.10.16 — WizPlay Collection Library

- Centered collection picker, larger book covers, numbered selection steps, contextual Wally, responsive book grid and game-specific start labels. Existing vocabulary pools and accessibility controls preserved. Browser acceptance pending.

### V0.10.17 — Settings Redesign

- Six task-oriented settings categories: profile, security, appearance, reading/accessibility, help, and app/device. Responsive navigation with desktop sidebar and mobile grid, preserved existing controls, staff translations and sign-out shortcut. Browser and role-specific acceptance pending.

### V0.10.18 — WizStore Retail Experience

- Responsive storefront with stock filters, sorting, available-first default order, compact metrics, stronger product imagery and stock indicators. Staff operations shortcuts, product management dialog, grouped product form with live preview and clearer checkout rows. Existing server permissions, stock/ledger atomicity and manual purchase safeguards unchanged. Browser and role-specific checkout validation pending.

### V0.10.18.1 — Product Editor Refresh

- Responsive create/edit dialog with grouped fields, live student-facing preview, visibility and stock guidance, and sticky header/actions. Existing product RPCs, revision checks and separate inventory adjustments preserved. Browser validation pending.

### V0.10.19 — Login Experience Refresh

- Compact responsive login layout, clear primary action, password recovery next to password controls, expandable session guidance, invitation explanation and desktop benefit panel with Wally. Header installation entry retained; duplicate login promo hidden. Existing authentication, registration and session handlers unchanged. Browser and mobile acceptance pending.

### V0.10.20 — User Management Refresh

- Responsive account directory with 12 accounts per page, grouped filters and focused account management dialog. Lazy loading of recovery and history sections. Existing admin-only RPCs, account protection, review confirmations and recovery identity verification unchanged. Browser and role-specific validation pending.

### V0.10.21 — Staff Workspace Refresh

- Focused staff wallet directory and student workspace, staged group rewards, compact reporting metrics, modal filters and transaction detail views. Existing authorization, ledger and stock operations, review confirmations and retry safeguards unchanged. Authenticated desktop/mobile regression testing pending.

### V0.10.22 — Academy & Quick Guide Refresh

- Align staff quick guides and training with the current wallet directory, catalog checkout, product editor, staged rewards, user management tabs, report filters/details, sign-in and settings navigation.
- Add five guide topics and simulated lessons: product management, account management, password recovery, reports, and reading/accessibility. Total: 15 guide topics and 17 Academy lessons (teacher: 8; cashier: 10; administrator: 17).
- Replace unsupported participation reward category with Homework/Tarefa; simulate individual reward confirmation and the two-stage group workflow. Recovery training remains hypothetical and does not enable issuance. Existing browser-local training progress and role tracks retained.
- Static JavaScript syntax and guide-to-lesson role mappings checked. Authenticated and standalone browser interaction testing pending. No backend changes.

### V0.10.23 — Academy Focus

- Replace stacked simulation panels with focused activity states, explicit phase indicators, compact wallet context and in-place completion. Keep the desktop lesson rail, add a mobile lesson chooser and contextual help with a wide-screen sidebar or responsive modal/sheet. Keep restart/help and the next-lesson action near the exercise; step-specific controls remain in the active panel.
- Preserve all 17 simulated lessons, role tracks, guided/quick settings and browser-local progress. Close and dispose Academy dialogs on session reset. Shared stylesheet and controller used by both Academy entry points.
- JavaScript syntax checked and 26 mock-DOM assertions passed, including six complete simulated workflows, opening all 17 lessons, incorrect wallet selection, batch back navigation, help and lesson selection, remount and role filtering. Real desktop/mobile browser layout, focus and interaction acceptance remain pending. No backend changes.

## Product decisions and safeguards

No real money or transfers. WizDollars remain fictional school reward points. No personal email required for students. Only authorized staff manage accounts. Keep credentials, invitation codes, push subscription endpoints and student information private. No public profiles, private messaging, attachments or monetary rewards in WizTalk. Community answers require staff approval. Notifications are optional, generic and device-specific; actual subscription ownership and cancellation behavior must be tested. The automatic question bank stops when unused prompts are exhausted; do not silently recycle them.

See [README](README.md), [Changelog](CHANGELOG.md), [Security review](SECURITY-REVIEW.md), [Account recovery](ACCOUNT-RECOVERY.md) and [Maintenance](MAINTENANCE.md).
