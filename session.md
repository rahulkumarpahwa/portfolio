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
- mailgun.js (Email delivery via HTTP API)
- ESLint 9 (eslint-config-next), PostCSS, Autoprefixer

## New dependencies (dev)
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
- `visitors` — visitor registration info (name, email, company, designation, purpose, linkedin, message)
- `verifications` — OTP verification records (HMAC-SHA256 hashed code, attempts, expiry)
- `video_sessions` — authenticated visitor sessions (hashed token, expiry, revocation)
- `video_access_logs` — video access audit trail

Connection: `src/db/index.ts` (Neon serverless driver + drizzle)
Migrations: `drizzle/migrations/` (generated via `drizzle-kit`)

## Key files
- `src/app/layout.tsx` — root layout, ThemeProvider, Header, Footer, metadata
- `src/app/page.tsx` — Home (Intro + ProtectedVideo + Education + Work + Projects)
- `src/app/globals.css` — global styles
- `src/app/about/page.tsx` — About page
- `src/app/generate-code/page.tsx` — Video Verification page (ProtectedVideo)
- `src/app/mcp/route.ts` — MCP endpoint (JSON-RPC 2.0 / Streamable HTTP)
- `src/app/projects/[slug]/page.tsx` — Dynamic project page with metadata + 404 + architecture video
- `src/app/api/introduction/route.ts`
- `src/app/api/profile/route.ts`
- `src/app/api/projects/route.ts`
- `src/app/api/work/route.ts`
- `src/app/api/visitors/register/route.ts` — Visitor registration + OTP generation (Steps 1-6)
- `src/app/api/verifications/verify/route.ts` — OTP verification + session creation (Steps 7-11)
- `src/app/api/verifications/resend/route.ts` — OTP resend with cooldown
- `src/app/api/video/playback/route.ts` — Signed Cloudinary URL after session validation
- `src/app/api/video/session/route.ts` — Session status check
- `src/lib/crypto.ts` — OTP/session token generation, HMAC-SHA256 hashing, constant-time compare
- `src/lib/email.ts` — Mailgun HTTP API email service (HTML + plain-text)
- `src/lib/session.ts` — Server-side session validation and revocation
- `src/lib/cloudinary.ts` — Signed, time-limited Cloudinary video URLs
- `src/lib/video-config.ts` — Server-side video configuration (Cloudinary public IDs kept server-side)
- `src/lib/validations.ts` — Zod schemas for visitor registration, OTP verify, resend
- `src/lib/email-helpers.ts` — Email normalization
- `src/lib/rate-limit.ts` — In-memory rate limiting (reused, improved)
- `src/lib/data.ts` — Public JSON file reader
- `src/lib/mcp.ts` — MCP server tools
- `src/lib/utils.ts` — jsonResponse, errorResponse, cn helpers
- `src/components/layout/theme-provider.tsx` — dark mode (localStorage)
- `src/components/layout/theme-toggle.tsx`
- `src/components/layout/footer.tsx`
- `src/components/navigation/header.tsx` — fixed nav, Alt+1..6 shortcuts, tooltips
- `src/components/ui/tooltip.tsx` — reusable tooltip
- `src/components/ui/button.tsx`
- `src/components/home/introduction.tsx`
- `src/components/home/education.tsx`
- `src/components/video/protected-video.tsx` — Verification form → OTP → video player flow
- `src/components/video/visitor-registration-form.tsx` — Visitor info form (required + optional fields)
- `src/components/video/otp-verification-form.tsx` — OTP entry with resend cooldown
- `src/components/projects/projects.tsx` — Project cards linking to `/projects/[slug]`
- `src/components/work/work.tsx`

## Removed files
- `src/components/video/verification-video.tsx` — replaced by `protected-video.tsx` (old flow exposed codes in API responses)
- `src/app/api/code/generate/route.ts` — insecure (returned code in response), replaced by `/api/visitors/register`
- `src/app/api/code/verify/route.ts` — insecure, replaced by `/api/verifications/verify`
- `src/lib/codes.ts` — insecure (plain SHA-256, in-memory Map), replaced by `src/lib/crypto.ts`
- `src/lib/security.ts` — duplicate of codes.ts, removed

## Public data
- `public/data/introduction.json` — Rahul Kumar Pahwa, Full Stack Web Developer, Chandigarh, India
- `public/data/profile.json` — biography, skills, education, social links
- `public/data/projects.json` — 7 projects (Fuzzy Logic, Task Manager, Swiggy App, WanderLust, Portfolio, Typing Master, HangMan)
- `public/data/work.json` — MCA Student, Salesine, The Sparks Foundation, TECH-A-INTERN, Bharat Intern
- `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`

## Project routes
`/projects/[slug]` — dynamic routes for all 7 projects:
- fuzzy-logic, task-manager, swiggy-app, wanderlust, portfolio, typing-master, hangman
Invalid slugs return 404 via `notFound()`.

## Video verification
Protected videos: introduction, fuzzy-logic-architecture, task-manager-architecture, swiggy-app-architecture
Flow: registration form → Mailgun OTP email → OTP verification → session → signed Cloudinary URL
Sessions persist across videos (no re-registration needed while session valid).

## Environment variables (`.env.example`)
DATABASE_URL, MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_FROM_EMAIL,
CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET,
OTP_SECRET, SESSION_SECRET, NEXT_PUBLIC_APP_URL

## Next steps / remaining
1. Add actual video files to Cloudinary as authenticated assets
2. Set CLOUDINARY_*_PUBLIC_ID env vars for each video
3. Configure Neon PostgreSQL database and run migrations (`npx drizzle-kit migrate`)
4. Manual testing with real Mailgun and Cloudinary credentials
5. MCP client connection documentation (per spec section 11)
6. Deploy / verify external URLs work

## Notes
- `.env` is gitignored (contains placeholder values for local build only)
- `.env.example` committed with placeholders only
- Mailgun and Cloudinary integrations implemented but not tested with real credentials
- Cloudinary authenticated delivery requires account-level configuration for time-limited signed URLs
