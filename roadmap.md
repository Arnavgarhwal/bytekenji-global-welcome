# Migration tasks
- Pending: existing application/user exports and private document PDFs from the original project.
- Pending: imported-user email verification, password setup, MFA, document create/issue/download/delete and cross-user access checks.
- Pending: AI credits; chat reached the gateway but returned a credit-required response.
- Done: QR codes use the reachable public site; the real internship verification page was checked without sign-in.
- Pending: open each already-issued internship PDF with **Update QR**, then download and replace its old copy.

# Current updates
- Done: password recovery callbacks open the new-password page even when an email falls back to the homepage; reset links use the verified browser origin.
- Pending: owner completes a fresh emailed password reset and confirms admin sign-in.
- Done: landscape-default and portrait certificate layouts, new logo palette, shared QR records, public fields and admin booking removal.
- Done: 15 automated tests, both PDF orientations, shared-code database check, public verification and anonymous status-change denial.
- Pending: signed-in staff/admin creation and status-control checks; temporary account MFA enrollment was rejected by the authentication service.

# Admin MFA protection
- Done: recheck authenticator access after session changes; security-check failures keep tools locked.
- Done: five MFA gate tests and mobile preview checks for password-only, enrollment and failed-check states.
- Pending: owner verifies a real authenticator enrollment/sign-in; simulated checks do not validate real authenticator codes.

# Security review and approved safeguards
- Done: restricted staff role lookups, stopped revoked-document disclosure, validated chat roles, and made reset acknowledgements private.
- Done: custom admin sign-in limit of five attempts and a fifteen-minute cooldown; direct auth requests may bypass it. Verified failures, reload persistence, email normalization and expiry.
- Done: sixteen pages checked on desktop and mobile, mobile navigation fixed, all seven findings resolved or assessed; no known production dependency vulnerabilities.
- Pending: real owner MFA sign-in and signed-in document lifecycle checks; no owner credentials available.

# Performance and recommendation template
- Done: replaced continuous star drawing with static stars, removed homepage 3D scroll layers and artificial scroll delay, and stopped perpetual shared particle animation on other pages; desktop and phone navigation passed.
- Done: supplied recommendation letter is the built-in default; one-page A4 sample generated and visually inspected without overlap or clipping; 39 tests passed.
- Pending: compare published-site visitor performance after publishing; only 3–4 existing readings per metric, insufficient for a reliable speed comparison.
