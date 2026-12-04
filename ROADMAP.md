# WizWallet — Roadmap

Private pilot, fictional accounts only. A feature implemented in code is not necessarily verified in a browser or ready for production.

## Implemented
- V0.1–V0.3: wallet, authentication, invite-based enrollment, individual rewards and store purchases.
- V0.4: user management and administrative audit.
- V0.5: atomic group rewards, per-student amounts.
- V0.5.1: encrypted recoverable unused invitations and twelve preset avatars.
- V0.6a: authenticated own-password change, password visibility, account settings and school-assisted recovery information. Browser testing pending.

## Next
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
- V0.9.5 (planned): support, backup and recovery procedures.
- V0.9.6 (planned): security and privacy review, regression tests.
- V1.0 RC (planned): school approval, fictional account verification and paper balance reconciliation.
- Backlog: optional privacy-preserving bug report flow without student records or credentials.
- V1.0: school approval, privacy and safeguarding review, test role isolation and session revocation, verify public signup restrictions, compromised password protection, production readiness, deployment and launch.

## Decisions
No real money or transfers. No personal email required for students. Keep credentials and invitation codes private. Only authorized school staff manage accounts; no production data until school approval and security review.
