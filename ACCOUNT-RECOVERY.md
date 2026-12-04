# Account recovery — release gate

Status: V0.9.4b preparation. Not approved for school production. Only fictional test accounts until authorized school review.

## Verified by code and database checks
- Edge function wiz-recovery version 1 is active and JWT verification is enabled. Its code checks active administrator role and uses a server-only issuance flag. The actual value of the flag was not inspected or changed in this review.
- The request RPC requires an active administrator and a matching existing Auth session, active student target and confirmed synthetic email. Rate limit checks exist (one request per target per minute, ten per administrator per fifteen minutes); concurrency and boundary behavior have not been tested end to end.
- SQL tests using fictional account identifiers: student request and history rejected; administrator with nonexistent session rejected; student cannot finalize issuance; administrator can read recovery history; no new audit rows.
- Anonymous execution of request/history denied; authenticated direct SELECT/INSERT on private audit denied; authenticated finalization denied.
- No credentials generated, passwords changed or sessions revoked during this review.

## Findings and required verification
The recovery credential is a native account-access credential, not just a password-change PIN. It must be treated as confidential. The current audit records a password change after issuance, not proof that the code was redeemed. The application requests global sign-out after successful password change; previously issued access JWTs may remain valid until expiry. See Supabase Auth session and sign-out documentation. A matching auth.sessions row is not by itself a complete validity guarantee.

The Edge function still contains the legacy /pilot/ redirect; review the configured Auth redirect allowlist and root migration before approval. The actual Auth OTP expiry, prior-code invalidation behavior and password update restrictions are not verified in this review.

## Required release tests
A school-authorized administrator should review the workflow using isolated fictional test accounts, not student accounts, and only in an approved test environment. Record pass/fail without recording passwords, codes or tokens.
- Confirm actual OTP and JWT expiry and sign-up settings.
- Verify authorization for every role, including disabled accounts and revoked sessions.
- Verify one-time redemption, expired/replaced credential rejection, mismatched account handling, invalid attempts and rate limits, including concurrent requests.
- Verify successful password update and previous password rejection, global sign-out, old access-token behavior and post-recovery role restrictions.
- Verify failed/ambiguous requests and UI cleanup without duplicate issue or leaked codes.
- Confirm the current root redirect, mobile layout, PT Help and audit history.
- Review school safeguarding, privacy, identity confirmation procedure and staff account recovery separately.
- Keep issuance disabled until school approval and recorded end-to-end results. Do not treat this document as approval or as evidence that the feature is enabled.
