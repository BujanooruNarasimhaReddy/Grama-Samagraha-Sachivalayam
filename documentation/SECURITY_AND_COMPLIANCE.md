# Security, Privacy & Government Compliance Policy

## 1. Aadhaar Data Minimization (UIDAI Compliance)
- **Zero Biometric Storage**: Fingerprints, iris scans, or biometric templates are strictly never collected, processed, or persisted by this application (`stripFullAadhaarFromObject()` actively strips any biometric keys).
- **No Full 12-Digit Aadhaar Numbers**: Any Aadhaar reference field is automatically masked/truncated to the last 4 digits (`XXXX-XXXX-1234`) before database insertion.
- **Authorized Channels Only**: All official Aadhaar enrolment, authentication, and biometric/demographic updates must occur at authorized UIDAI Seva Kendras or `https://myaadhaar.uidai.gov.in/`.

## 2. Assisted Government Workflows
- Where official government APIs are not locally integrated, applications are explicitly logged as **Assisted Applications** and provide direct links to authorized portals (`myaadhaar.uidai.gov.in`, `epds1.ap.gov.in`, `meebhoomi.ap.gov.in`, `pmkisan.gov.in`, `sspensions.ap.gov.in`, `ysraarogyasri.ap.gov.in`, `pmayg.nic.in`, `nrega.nic.in`, `jnanabhumi.ap.gov.in`, `egramswaraj.gov.in`).
- Emergency requests clearly instruct citizens to dial **108** / **104** directly.

## 3. Application Security Controls
- **Authentication**: JWT (`HS256`, 24h expiry) + bcryptjs password hashing (10 salt rounds) + 6-digit OTP verification + reset token flow.
- **Authorization**: Fine-grained RBAC middleware across 14 village governance roles.
- **Audit Trail**: Every login, registration, application submission/update, complaint, GIS update, and alert broadcast is recorded in `audit_logs`.
- **Upload Protection**: Multer MIME whitelist (`JPG`, `PNG`, `WEBP`, `PDF`, `TXT`) with 5 MB cap and randomized filenames.
