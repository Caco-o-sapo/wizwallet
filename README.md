# WizWallet — authenticated app

WizWallet is a school rewards and learning companion. See [ROADMAP.md](ROADMAP.md) for implementation status, release criteria and pending work.

The app uses Supabase Auth password login with in-memory sessions by default, optional short-lived access token in sessionStorage for the current private tab and a publishable key; usernames map to internal addresses, not real inboxes. Role and transaction authorization is enforced in the database. Invitations, individual and group rewards, user management, avatars, and authenticated password changes are implemented. Administrative recovery by code is implemented but issuance is disabled pending native Auth configuration and end-to-end testing. See the roadmap. The authenticated app now lives at `/`. Legacy `/pilot/` links redirect to the root. The old manifest identity is retained to support migration of installed PWAs. No real student data until school authorization and security review.


PWA: install from a supported browser. Offline fallback contains no account data; all wallet operations require internet.
