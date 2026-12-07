<div align="center">

<img src="assets/app-192.png" alt="WizWallet logo" width="104">

# WizWallet

**Your progress pays off.**

A digital school rewards wallet, physical school store companion, English practice hub and moderated school community.

[![Version](https://img.shields.io/badge/version-0.10.37-142e4b?style=flat-square)](ROADMAP.md)
[![Platform](https://img.shields.io/badge/platform-Web%20%7C%20PWA-087da9?style=flat-square)](https://wizwallet.pages.dev)
[![Backend](https://img.shields.io/badge/backend-Supabase-3ecf8e?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Status](https://img.shields.io/badge/status-Pre--release-eabf55?style=flat-square)](ROADMAP.md)

[**Open WizWallet**](https://wizwallet.pages.dev) · [Staff Academy](https://wizwallet.pages.dev/academy/) · [Roadmap](ROADMAP.md)

</div>

---

## About

The shared application header uses a consistent WizWallet brand treatment across sign-in and signed-in workspaces, with responsive PT Help, theme and installation controls. Role-specific navigation and permissions remain unchanged.


WizWallet brings a school's rewards program into a single digital experience. Students earn **WizDollars (W$)** through school activities, follow their progress, discover products available in the physical school store and practice English through interactive games.

Staff can manage rewards, purchases, accounts and inventory in a role-specific workspace.

> WizDollars are fictional educational reward points, not real money. WizWallet is not a bank, payment service or online marketplace.

## Explore the ecosystem

| Module | What it does |
| :--- | :--- |
| **WizWallet** | View balances, rewards, purchases and transaction history. |
| **WizCard** | Private student identification card with Wally, QR code and copyable ID for authorized staff lookup; opened directly from the wallet. |
| **WizStore** | Browse the school catalog, save favorites and estimate savings goals. Staff manage stock and record purchases. |
| **WizPlay** | Practice English with interactive games and book-inspired vocabulary collections. |
| **WizTalk** | Daily English conversation wall with bilingual learning support, moderated answers, positive reactions, teacher highlights and optional device notifications. |
| **WizProfile** | Personalize the experience with avatars, current book and appearance preferences. |
| **WizWallet Academy** | Practice staff procedures in a separate simulated training environment. |

## WizPlay

Learning doesn't have to end when class is over.

| Game | Challenge |
| :--- | :--- |
| **WizWord** | Discover a five-letter English word in six attempts, with optional hints. |
| **WizWord Daily** | Solve the shared daily puzzle, resume saved progress and optionally share a solved result on the daily leaderboard under a generated alias. |
| **WizMatch** | Flip cards and match English words with their Portuguese meanings. |
| **WizBuilder** | Arrange word tiles to reconstruct complete English example sentences. |

Practice collections include general English at three difficulty levels, Wizard W2–W12, Pre-Teens and Teens 2–8 (even-numbered volumes). Collections are book-inspired, not official glossaries. WizMatch and WizBuilder include 500 book-collection vocabulary placements after deduplication (275 supplementary original entries added); WizWord retains its five-letter pools. Free practice uses separate per-game/per-collection local rotation cycles and animated feedback. Games do not award WizDollars. Free-practice game scores are temporary; the daily challenge has separate saved progress.

## WizTalk

**One question a day. Everyone can join.**

- 365 original English prompts across 15 topics, each with a Brazilian Portuguese translation and three curated vocabulary items (1,095 entries in total).
- Shared daily question at 08:00 America/Sao_Paulo; automatic selection avoids previously used prompts and prefers a different topic from the preceding day. Teachers and administrators may publish manually; administrators control automation.
- Optional Portuguese help and sentence starters adapted to question patterns; manual prompts use fallback guidance.
- One answer per participant per day (up to 300 characters), staff approval before publication, generated daily aliases, positive reactions, reporting, withdrawal of today's answer and paginated archive of recent questions.
- Teacher's Pick highlights approved answers; personal participation streak counts consecutive days with approved answers. No WizDollar rewards, public ranking, private messages or image attachments.
- Unread indicator and optional Web Push notifications on compatible devices. Notifications contain only a generic bilingual reminder; no student content or wallet data.

Push infrastructure and scheduling are configured; successful service initialization is verified. Real device subscription, delivery, cancellation, browser compatibility and safeguarding acceptance tests remain pending. Notifications are opt-in per device and may require PWA installation (particularly on iOS).

## Designed for the school

| Role | Workspace |
| :--- | :--- |
| **Student** | Personal wallet, history, WizCard, store, wishlist, games, WizTalk and preferences. |
| **Teacher** | Individual and group rewards, student wallet lookup, visible catalog and stock consultation, catalog checkout, WizTalk publication/moderation and staff guidance. Catalog administration remains restricted. |
| **Reception / Cashier** | Student lookup, physical store purchases, catalog and inventory management. |
| **Administrator** | Account management, invitations, rewards, store, reports, audited corrections, WizTalk moderation and automation, and technical support. |

Permissions are enforced by the backend, not simply by hiding navigation items.

## Features

- **Rewards and ledger:** individual and group credits, purchases, transaction history and administrator-only reversals.
- **Inventory:** product catalog, categories, stock movements, audit records and atomic catalog checkout. Manual purchases remain separate from stock-linked purchases.
- **Access:** invitation-based registration, password authentication, account settings and optional remembered sessions.
- **Guided onboarding:** eight bilingual student steps with Wally, optional avatar/book choices, module previews and replay from Settings.
- **Personalization:** book-specific accents, avatars, light/dark/system themes, reading controls, high contrast, reduced motion and alternative color palettes.
- **Motion:** finite page, dialog, dashboard and onboarding transitions, tactile controls and mascot greetings with reduced-motion support.
- **Responsive experience:** collapsible desktop sidebar, mobile bottom navigation and contextual menus.
- **Language support:** English-first student experience, Portuguese staff interface and optional Portuguese learning guidance.
- **Support:** structured technical reports and an administrator inbox.
- **Wally:** the original wallet mascot, with contextual appearances and finite visibility-triggered animations across student and staff workspaces, active games, Academy lessons and help areas.

## Install WizWallet

WizWallet is a Progressive Web App (PWA). No app store download is required.

1. Open [wizwallet.pages.dev](https://wizwallet.pages.dev).
2. Select **Install app** on the sign-in screen, header or account settings.
3. Follow the instructions for your device, or use the native installation prompt when available.

| Device | Alternative installation method |
| :--- | :--- |
| Android | Chrome menu → Install app / Add to Home screen. |
| iPhone / iPad | Safari → Share → Add to Home Screen. |
| Computer | Chrome or Edge → installation icon or browser app menu. |

Installation depends on browser support. An internet connection is required to access accounts and perform wallet operations. Offline fallback does not contain account data.

On supported browsers, students may opt to remember their session on a personal device for up to seven days. Staff remembered sessions remain limited to a private tab for up to 30 minutes or token expiry. These flows still require device and end-to-end verification.

## Technology

| Layer | Technology |
| :--- | :--- |
| Frontend | HTML, CSS and vanilla JavaScript |
| Authentication | Supabase Auth |
| Database | PostgreSQL / Supabase, RLS and RPCs |
| Server-side operations | Supabase Edge Functions, Cron, pg_net and Vault |
| Hosting | Cloudflare Pages |
| Installation and notifications | Web App Manifest, Service Worker and Web Push |

The frontend is served as static files. Sensitive operations are authorized by the backend. No service-role or secret key belongs in client-side code.

### Repository guide

| Path | Purpose |
| :--- | :--- |
| `index.html` | Main authenticated application |
| `header-refresh.css` | Shared responsive application header styling |
| `pilot.js`, `polish.js`, `security.js` | Core app, session and account security logic |
| `mobile.js`, `mobile.css`, `workspace.js` | Navigation and workspace behavior |
| `store.js`, `checkout.js` | Catalog, inventory and purchase interface |
| `wizplay.js`, `wizwords.js`, `wizpacks.js`, `daily.js` | English practice and daily challenges |
| `wiztalk.js`, `wiztalk.css`, `wiztalk-questions.json` | Community wall, bilingual prompt bank and learning support |
| `supabase/functions/wiztalk-push/index.ts` | Server-side Web Push dispatcher |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | Installation, updates, notifications and offline fallback |
| `assets/`, `wally.js`, `brand.css` | Brand assets and mascot |
| `academy/` | Standalone staff training simulation |

## Security & release status

WizWallet is under active development. A feature being implemented does not mean it has passed all production acceptance tests.

- School authorization and privacy/safeguarding review are required before real student data is used.
- Role isolation, session renewal/revocation, browser/device regression, backup/restore and concurrency checks remain release gates.
- Administrative recovery-code issuance remains disabled pending native Auth configuration and end-to-end validation.
- WizTalk moderation, reporting, privacy, retention, notification consent and device unsubscribe behavior require school approval and authenticated end-to-end validation.
- Keep passwords, access codes and authentication tokens private. Remember sessions only on personal devices.

Do not publish credentials, personal student information or private school data in GitHub issues or commits.

## Documentation

| Document | Details |
| :--- | :--- |
| [Roadmap](ROADMAP.md) | Current priorities, implementation history and release criteria |
| [Changelog](CHANGELOG.md) | Versioned release notes |
| [Security review](SECURITY-REVIEW.md) | Initial security checks and outstanding risks |
| [Account recovery](ACCOUNT-RECOVERY.md) | Recovery workflow and release gates |
| [Maintenance](MAINTENANCE.md) | Support, backup and operational procedures |
| [Brand guidelines](BRAND.md) | Visual identity and Wally mascot |

---

<div align="center">

**Learn. Earn. Repeat.**

Built for school life, one achievement at a time.

[Back to top](#wizwallet)

</div>

### Official Wizard resources

Student home includes direct external shortcuts to [Learning Hub](https://wizardlearninghub.com/) (online classes) and [Wiz.Me](https://app.newwizme.com.br/) (school app), as supplied by school management. No SSO or data exchange is implemented.

### Readability

Shared typography defaults in `readability.css`: 16px body text, 14px supporting text, scalable type, clearer secondary text and responsive controls. Existing font, size, spacing, contrast and motion preferences remain available. Browser and accessibility acceptance pending.

Default typography is self-hosted Open Sans (regular and italic, SIL OFL), with bold uppercase module headings and sentence-case learning content. No external font requests; alternative reading fonts remain available.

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
