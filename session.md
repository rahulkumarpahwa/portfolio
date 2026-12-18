# Portfolio Development Session

## Status
Branch: `portfolio` (created from `main`)
Build: ✅ passes (`npm run build`)
Typecheck: ✅ clean (`tsc --noEmit`)
Lint: ✅ clean

## Stack
- Next.js 15.5.29 (App Router)
- TypeScript
- Tailwind CSS v3.4.19 (NOT v4)
- React 19.3.1
- react-icons 5.7.0
- lucide-react

## Key files
- `src/app/layout.tsx` — root layout, ThemeProvider, Header, Footer, metadata
- `src/app/page.tsx` — Home (Intro + Video + Education + Work + Projects)
- `src/app/about/page.tsx` — About page
- `src/app/generate-code/page.tsx` — Generate Code page
- `src/app/mcp/route.ts` — MCP endpoint (JSON-RPC 2.0 / Streamable HTTP)
- `src/app/api/introduction/route.ts`
- `src/app/api/projects/route.ts`
- `src/app/api/work/route.ts`
- `src/app/api/profile/route.ts`
- `src/app/api/code/generate/route.ts`
- `src/app/api/code/verify/route.ts`
- `src/lib/codes.ts` — secure code store (SHA-256, single-use, 10-min TTL)
- `src/lib/security.ts`, `src/lib/rate-limit.ts`, `src/lib/data.ts`, `src/lib/mcp.ts`, `src/lib/utils.ts`
- `src/components/layout/theme-provider.tsx` — dark mode (localStorage)
- `src/components/layout/theme-toggle.tsx`
- `src/components/layout/footer.tsx`
- `src/components/navigation/header.tsx` — fixed nav, Alt+1..6 shortcuts, tooltips
- `src/components/ui/tooltip.tsx` — reusable tooltip
- `src/components/ui/button.tsx`
- `src/components/home/introduction.tsx`
- `src/components/home/education.tsx`
- `src/components/video/verification-video.tsx` — circular video, gated behind verification, plays once
- `src/components/projects/projects.tsx`
- `src/components/work/work.tsx`

## Public data (never imported directly into components)
- `public/data/introduction.json`
- `public/data/projects.json`
- `public/data/work.json`
- `public/data/profile.json`
- `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`

## Education/work extracted from `main`
Education: MCA (Panjab University, Sept 2024–Present), P.G.D.C.A. (Punjabi University 2020–2021), B.Sc. CS (Punjabi University 2017–2020)
Work: Salesine, The Sparks Foundation, TECH-A-INTERN, Bharat Intern, MCA Student

## Next steps / remaining
1. Add actual video file at `public/videos/intro.mp4` (currently missing placeholder)
2. MCP client connection documentation (per spec section 11)
3. Manual testing: keyboard shortcuts, theme toggle, video verify flow, rate limiting
4. Deploy / verify external URLs work

## Notes
- `next.config.mjs` deleted, using `next.config.ts`
- `src/` was reset (old `app-versions` removed)
- `package.json` scripts: `dev`, `build`, `start`, `lint`, `typecheck`
- Videos must not autoplay until verification succeeds; single-play enforced in component state
