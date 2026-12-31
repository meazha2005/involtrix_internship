# Involtrix Technology Internship Portal

Internship platform for `internship.involtrix.com`, cloned from the `ztoi_internship` architecture and rebranded with the Involtrix Technology logo, color palette, typography (`Space Grotesk`, `Inter`, `JetBrains Mono`), and isolated database/cookie/storage namespaces.

## Database Tables

All tables use the `involtrix_internship_` prefix to stay completely isolated from the existing main-site `involtrix_*` tables (`involtrix_admins`, `involtrix_sessions`, `involtrix_enquiries`, etc.) and the ZTOI `internship_*` tables:

- `involtrix_internship_admins`
- `involtrix_internship_domains`
- `involtrix_internship_tasks`
- `involtrix_internship_students`
- `involtrix_internship_student_tasks`
- `involtrix_internship_task_submissions`
- `involtrix_internship_chat_messages`
- `involtrix_internship_payments`
- `involtrix_internship_certificates`
- `involtrix_internship_sessions`

## Setup

1. Environment variables are configured in `.env` (shared DB, SMTP, Razorpay, Vercel Blob credentials).
   - Optionally set `PUBLIC_URL=https://internship.involtrix.com` in production hosting so verification/reset links and sitemap always use the exact canonical origin.
2. Create tables (idempotent, never modifies other tables):
   ```bash
   npm run db:init
   ```
3. Create your admin login account:
   ```bash
   node scripts/seed-admin.mjs "Admin Name" "admin@example.com" "strong-password"
   ```
4. Run locally (port `3002` so it doesn't collide with `ztoi_internship` on `3001`):
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm run start
   ```

## Signature Placeholder

The certificate preview and PDF export leave a clean blank signature line above **Involtrix Technology Founder** (`app/page.tsx`, `app/student/certificate/page.tsx`, `components/student/InternshipCertificate.tsx`). Add your signature PNG when ready.
