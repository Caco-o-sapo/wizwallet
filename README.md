# WizWallet

**Your progress pays off.**

Internal school rewards wallet for WizDollars (W$). No real money, online store, or peer transfers.

## V0.1 — Foundation

Responsive, dependency-free interface. Student wallet, transaction history, teacher rewards, physical cashier and administration previews. English by default, optional Portuguese help, light/dark themes.

### Run locally
Serve the repository root with any static server, for example `python -m http.server 8000`, then open http://localhost:8000. No build step or credentials required.

### Demo only
All students and transactions are fictional. Role switching is a preview, not authentication. Changes are held in memory and reset on reload. Do not enter real student data, passwords or registration codes. No database or external requests are used.

### Roadmap
- V0.2: server-side authentication with username/password, single-use enrollment codes, staff-only recovery and role enforcement.
- V0.3: persistent wallet and append-only transaction history.
- V0.4: teacher rewards, including batch awards, arbitrary positive integer amounts and categories.
- V0.5: physical store cashier, atomic balance checks, duplicate-request prevention.
- V0.6: admin, audit, reversals and account management.
- V0.7: PWA, digital card, notifications.
- V1.0: accessibility/security testing, school approval and paper migration.

Production requires school-controlled hosting and database, privacy review, appropriate enrollment safeguards, least-privilege access, secure password recovery, backups, and server-side authorization and transaction validation. Branding is provisional. Never commit secrets or student records.
