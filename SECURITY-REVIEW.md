# Security review — V0.9.6
Status: initial review completed; release remains blocked until school authorization and remaining tests. No production approval.

## Verified in database
- All ten application tables have RLS enabled (two public and eight private). No anonymous SELECT on these tables or balance view. No direct authenticated insert/update/delete; private tables have no direct authenticated SELECT.
- Balance view uses security_invoker. Public application RPC wrappers are security invoker, and none are executable by anon. Enrollment preflight and recovery finalization are not executable by authenticated.
- Actual SQL role-switch test using existing fictional student/admin profiles: student sees only own profile, balance and ledger; student denied list_users, school_report and post_transaction; administrator sees expected profiles and list_users. This is a database role test with simulated claims, not a real login or JWT/session test.
- Aggregate integrity checks: zero negative balances, reversal amount/student mismatches or reversal-of-reversal links, nonstudent transaction targets, Auth users without profiles, username/synthetic-email mismatches.
- Prior rollback tests covered reversal, recovery denial, support and group rewards; those results are not a substitute for browser and concurrent request tests.
- Advisor returned eight informational RLS-without-policy notices on private tables (intentional deny-by-default) and a warning for disabled leaked-password protection.

## Improvements in this release
Cloudflare Pages _headers adds nosniff, framing protection, no-referrer, restricted microphone/geolocation, same-origin camera, limited CSP (frame-ancestors, object-src, base-uri, form-action), and noindex/nofollow. This is not a full script/content allowlist. Cloudflare deployment and browser compatibility are unverified. Review deployed headers, scanner, forms, PWA and login before release. No Auth settings, passwords, live sessions, flags, or ledger data changed.

## Remaining release gates
- Confirm Auth signup restrictions, synthetic-account enrollment, invitation expiry/revocation, actual JWT/OTP settings and session revocation with school-authorized fictional test accounts. Old tokens may remain valid until expiry; current role checks do not generally validate auth.sessions. Review access to inactive student transaction history by teachers/cashiers (current read policy includes all student transactions for active staff). Decide and test least-privilege policy with school.
- Complete teacher and cashier authorization matrix and real browser/API testing; no active cashier account available in this audit. Test inactive accounts, cross-account reads, concurrent operations, failed requests, recovery, and role isolation.
- Recovery issuance remains a release gate; do not enable without authorized review and end-to-end testing. See ACCOUNT-RECOVERY.md.
- Resolve leaked-password protection warning: the native feature is available on Supabase Pro and above; confirm plan and school budget, do not assume a paid upgrade. Agree appropriate password safeguards; enable MFA for school administrators' infrastructure accounts.
- Confirm backup and restore drill and ownership/retention policy, incident response, privacy safeguards, and school authorization, including handling of minors' data. See MAINTENANCE.md.
- Confirm Cloudflare deployment, browser/mobile/PWA regressions, security headers, accessibility, QR scanning and operational reconciliation before launch. Keep private testing notice and fictional accounts only.

References: https://supabase.com/docs/guides/auth/password-security ; https://supabase.com/docs/guides/auth/sessions ; https://supabase.com/docs/guides/security/production-checklist ; https://developers.cloudflare.com/pages/configuration/headers/
