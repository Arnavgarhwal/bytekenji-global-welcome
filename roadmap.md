# Migration tasks
- Pending: existing application/user exports and private document PDFs from the original project.
- Pending: imported-user email verification, password setup, MFA, document create/issue/download/delete and cross-user access checks.
- Pending: AI credits; chat reached the gateway but returned a credit-required response.
- Pending: publish and verify auth redirects, custom domains, and legacy certificate-link continuity.

# Current updates
- Done: password recovery callbacks open the new-password page even when an email falls back to the homepage; reset links use the verified browser origin.
- Pending: owner completes a fresh emailed password reset and confirms admin sign-in.
- Done: landscape-default and portrait certificate layouts, new logo palette, shared QR records, public fields and admin booking removal.
- Done: 15 automated tests, both PDF orientations, shared-code database check, public verification and anonymous status-change denial.
- Pending: signed-in staff/admin creation and status-control checks; temporary account MFA enrollment was rejected by the authentication service.
