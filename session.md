# Portfolio Development Session

## Status
Branch: `portfolio` (tracking `origin/portfolio`)
Build: ✅ passes (`npm run build`)
Typecheck: ✅ clean (`tsc --noEmit`)
Lint: ✅ clean (`next lint`)

## Stack
- Next.js 15.5.29 (App Router)
- TypeScript 5.7.2
- Tailwind CSS v3.4.19 (NOT v4)
- React 19.3.1 / React DOM 19.3.1
- react-icons 5.7.0, lucide-react 0.469.0
- zod 3.24.1, clsx, tailwind-merge
- drizzle-orm, @neondatabase/serverless (Database)
- cloudinary, @cloudinary/url-gen (Video delivery)
- mailgun.js (Email delivery via HTTP API, not official SDK — uses fetch + Basic Auth)
- dotenv (runtime env loading)
- ESLint 9 (eslint-config-next), PostCSS, Autoprefixer

## New dependencies
- drizzle-orm ^0.45.4
- @neondatabase/serverless ^1.2.2
- cloudinary ^2.12.0
- @cloudinary/url-gen ^1.22.1
- mailgun.js ^14.1.2
- dotenv ^18.0.10

## Dev dependencies
- drizzle-kit

## Scripts (`package.json`)
- `dev` — `next dev`
- `build` — `next build`
- `start` — `next start`
- `lint` — `next lint`
- `typecheck` — `tsc --noEmit`

## Remote
- origin: `https://github.com/rahulkumarpahwa/portfolio.git` (fetch + push)

## Database (Drizzle ORM + Neon PostgreSQL)
Schemas: `src/db/schema/`
- `visitors` — visitor registration info (name, email, normalizedEmail [unique+indexed], company, designation, purpose, linkedin [nullable], message [nullable], emailVerified [default false], createdAt, updatedAt)
- `verifications` — OTP verification records (visitorId FK cascade, codeHash HMAC-SHA256, expiresAt, attempts [max 5], consumedAt, createdAt; indexes on visitorId, expiresAt)
- `video_sessions` — authenticated visitor sessions (visitorId FK cascade, tokenHash [unique+indexed], expiresAt, revokedAt [nullable], createdAt; indexes on visitorId, tokenHash, expiresAt)
- `video_access_logs` — video access audit trail (visitorId FK cascade, sessionId FK cascade, videoId, accessedAt; indexes on visitorId, sessionId, videoId)

Connection: `src/db/index.ts` (Neon serverless driver + drizzle)
Migrations: `drizzle/migrations/` (generated via `drizzle-kit generate`, applied via `drizzle-kit migrate`)

## Changes summary

### New API routes
- `src/app/api/visitors/register/route.ts` — Visitor registration + OTP generation (Steps 1-6): Zod validation → rate limit → store visitor → generate HMAC-SHA256 OTP → send via Mailgun
- `src/app/api/verifications/verify/route.ts` — OTP verification + session creation (Steps 7-11): validate OTP via constant-time compare → atomic transaction (consume OTP + create session + mark email verified) → set HTTP-only cookie
- `src/app/api/verifications/resend/route.ts` — OTP resend with 1-minute cooldown
- `src/app/api/video/playback/route.ts` — Validate session → rate limit → log access → generate signed Cloudinary URL
- `src/app/api/video/session/route.ts` — Session status check

### New dynamic page
- `src/app/projects/[slug]/page.tsx` — Dynamic project pages with metadata, 404 via `notFound()`, project details, technologies, links, and embedded ProtectedVideo for architecture walkthrough

### New library files
- `src/lib/crypto.ts` — OTP/session token generation, HMAC-SHA256 hashing, constant-time compare
- `src/lib/email.ts` — Mailgun HTTP API email service (HTML + plain-text templates)
- `src/lib/session.ts` — Server-side session validation and revocation
- `src/lib/cloudinary.ts` — Signed, time-limited Cloudinary video URLs (authenticated delivery)
- `src/lib/video-config.ts` — Server-side video configuration (Cloudinary public IDs kept server-side)
- `src/lib/validations.ts` — Zod schemas for visitor registration, OTP verify, resend
- `src/lib/email-helpers.ts` — Email normalization

### New components
- `src/components/video/protected-video.tsx` — Verification form → OTP entry → video player flow
- `src/components/video/visitor-registration-form.tsx` — Visitor info form (required: name, email, company, designation, purpose; optional: LinkedIn, message)
- `src/components/video/otp-verification-form.tsx` — OTP entry with resend cooldown

### Modified files
- `src/app/page.tsx` — Homepage now uses `ProtectedVideo` instead of old `VerificationVideo`
- `src/app/generate-code/page.tsx` — Updated to use `ProtectedVideo`
- `src/components/projects/projects.tsx` — Project cards now link to `/projects/[slug]`

### Removed files (insecure / replaced)
- `src/components/video/verification-video.tsx` — replaced by `protected-video.tsx` (old flow exposed codes in API responses)
- `src/app/api/code/generate/route.ts` — insecure (returned code in response), replaced by `/api/visitors/register`
- `src/app/api/code/verify/route.ts` — insecure, replaced by `/api/verifications/verify`
- `src/lib/codes.ts` — insecure (plain SHA-256, in-memory Map), replaced by `src/lib/crypto.ts`
- `src/lib/security.ts` — duplicate of codes.ts, removed

## Project routes
`/projects/[slug]` — dynamic routes for all 7 projects:
- fuzzy-logic, task-manager, swiggy-app, wanderlust, portfolio, typing-master, hangman
Invalid slugs return 404 via `notFound()`.
Project cards on homepage link to their individual pages.

## Video verification
Protected videos (require verification):
- introduction
- fuzzy-logic-architecture
- task-manager-architecture
- swiggy-app-architecture

Flow: registration form → Mailgun OTP email → OTP verification → session → signed Cloudinary URL
Sessions persist across videos (no re-registration needed while session valid).
Project pages without an architecture video remain fully public.

## Security measures
- OTPs hashed with HMAC-SHA256 + server-secret (not plain SHA-256)
- OTP single-use (consumedAt set on verify), 5-minute TTL, max 5 attempts
- Session tokens hashed before storage (never raw tokens)
- HTTP-only, Secure (production), SameSite=Lax session cookies
- Constant-time hash comparison
- Atomic DB transaction for OTP consumption + session creation
- No email enumeration (generic errors regardless of whether email exists)
- OTP values never logged or returned in API responses
- Drizzle ORM parameterized queries (SQL injection protection)
- Rate limiting on registration, OTP generation, OTP resend, OTP verification, video URL generation
- Cloudinary credentials never exposed to frontend
- Signed, time-limited Cloudinary URLs (1-hour expiration)
- Public pages remain fully accessible (home, about, projects, education, work)

## Environment variables (`.env.example`)
```
DATABASE_URL=postgresql://...
MAILGUN_API_KEY=...
MAILGUN_DOMAIN=...
MAILGUN_FROM_EMAIL=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
OTP_SECRET=...
SESSION_SECRET=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
- `.env` is gitignored (placeholder values for local build only)
- `.env.example` committed with placeholders only

## Public data (unchanged)
- `public/data/introduction.json`
- `public/data/profile.json`
- `public/data/projects.json` — 7 projects
- `public/data/work.json`
- `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`

## Shortcomings and limitations

### 1. Mailgun and Cloudinary not tested with real credentials
- Mailgun email delivery implemented via fetch + Basic Auth but not validated against a real Mailgun account
- Cloudinary video delivery implemented but not validated; videos not yet uploaded as authenticated assets
- The build requires `.env` placeholder values; actual credentials needed for runtime testing

### 2. Cloudinary time-limited URL enforcement depends on account configuration
- Signed URLs with `expires_at` are generated, but Cloudinary's enforcement of expiration requires authenticated asset delivery to be enabled on the account
- If unavailable, URLs will still work but expiration may not be enforced at the CDN edge
- The implementation does not silently make assets public — it uses `type: 'authenticated'` + `sign_url: true`

### 3. In-memory rate limiting (not distributed)
- `src/lib/rate-limit.ts` uses in-memory `Map` stores
- In serverless deployments with multiple instances, rate limits won't be shared across instances
- Redis-backed or database-backed rate limiting would be needed for multi-instance production

### 4. Browser video download cannot be fully prevented
- A browser must receive video data to play it, so download/screen-recording prevention is impossible at the application layer
- Mitigations in place: no download controls, short-lived signed URLs, no permanent public URLs exposed

### 5. CSRF protection relies on SameSite=Lax cookies
- SameSite=Lax provides CSRF protection for same-origin state-changing requests
- Cross-origin POST requests are not protected by SameSite=Lax alone
- No additional CSRF token implementation

### 6. Database not yet provisioned
- Neon PostgreSQL database not created; `DATABASE_URL` is a placeholder
- Migrations not yet run against a real database
- `drizzle-kit generate` produces migration files in `drizzle/migrations/` but they are untested

### 7. No actual video files uploaded to Cloudinary
- `CLOUDINARY_*_PUBLIC_ID` env vars not configured
- Videos will fall back to placeholder public IDs until actual assets are uploaded

### 8. Email templates are static HTML strings
- No templating engine; email content is embedded as template literals
- Suitable for current needs but less maintainable for future email variations

## Next steps / remaining
1. Provision Neon PostgreSQL database and set `DATABASE_URL`
2. Run migrations: `npx drizzle-kit generate` then `npx drizzle-kit migrate`
3. Upload videos to Cloudinary as authenticated assets; set `CLOUDINARY_*_PUBLIC_ID` env vars
4. Configure Mailgun domain and set `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `MAILGUN_FROM_EMAIL`
5. Generate strong `OTP_SECRET` and `SESSION_SECRET`
6. Manual testing with real credentials: OTP flow, video playback, session persistence
7. MCP client connection documentation (per spec section 11)
8. Deploy and verify external URLs work

## Notes
- `.env` is gitignored (contains placeholder values for local build only)
- `.env.example` committed with placeholders only
- Mailgun and Cloudinary integrations implemented but not tested with real credentials
- Cloudinary authenticated delivery requires account-level configuration for time-limited signed URLs
- Rate limiting is in-memory; not suitable for multi-instance serverless without modification
