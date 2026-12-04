# WizWallet — authenticated pilot

Private testing with fictional accounts only. See [ROADMAP.md](../ROADMAP.md) for implementation status and pending work.

The pilot uses Supabase Auth password login with in-memory sessions by default, optional short-lived access token in sessionStorage for the current private tab and a publishable key; usernames map to internal addresses, not real inboxes. Role and transaction authorization is enforced in the database. Invitations, individual and group rewards, user management, avatars, and authenticated password changes are implemented. Administrative recovery by code is implemented but issuance is disabled pending native Auth configuration and end-to-end testing. See the roadmap. The original demo has been retired; the root redirects to the authenticated pilot. No real student data until school authorization and security review.


PWA: install from a supported browser. Offline fallback contains no account data; all wallet operations require internet.
