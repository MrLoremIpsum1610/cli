# PROJECT PLAN: Bilingual AI SaaS Platform (FA/EN — RTL/LTR)
Stack: Next.js (App Router) + TypeScript + Tailwind CSS v4 + Lucide Icons + react-webgl-liquid-glass

---

# MASTER TOOLING & DEPENDENCY POLICY (JUST-IN-TIME)
Do NOT install all packages upfront. Install ONLY the packages explicitly listed in the active task:
- **Phase 0 (Backbone):** `lucide-react`, `clsx`, `tailwind-merge`, `zod`, `sonner`
- **Phase 1 (Home):** Use already-installed `react-webgl-liquid-glass` + `.agents/skills/stageshow/kit/` references
- **Phase 2 (DB & Auth):** `prisma`, `@prisma/client`, `bcryptjs`, `@types/bcryptjs`, `jose`, `react-hook-form`, `@hookform/resolvers`
- **Phase 3–4 (Dashboards & Crypto Billing):** Native Node `crypto` for webhooks + `stageshow/kit/brands/` SVGs (optional: `recharts` if needed)
- **Phase 5 (Blog):** `react-markdown`, `remark-gfm`, `rehype-sanitize`
- **Phase 6 (Audit):** Run `.agents/skills/stageshow/scripts/class-clash.mjs` & `layout.mjs` (Python `antislop-pixel` optional)

# MASTER TOOLING & VENDOR POLICY
- **NPM Packages:** All dependencies (Next.js, Tailwind v4, Lucide, Zod, Sonner, Prisma, Auth, Recharts, Markdown, `react-webgl-liquid-glass`) are ALREADY installed. NEVER run `npm install`.
- **Build Command:** Always verify with `npm run typecheck` AND `npm run build` (uses `--webpack`).
- **Quix Vendor Vault:** Check `VENDOR_INDEX.md` before building any loader, toggle, or progress bar; import directly from `@/components/vendor/quix` (read-only).
---

## TASK 0.1: Senior Full-Stack Backbone, Hygiene & Bilingual Core

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILL:** `~/.agents/skills/modern-web-guidance`
> - **DISABLED SKILLS:** ALL `antislop*` skills, `stageshow`
> - **SKILL TRANSITION:** Initial task. Load ONLY `modern-web-guidance` for modern CSS/HTML/Next.js standards.

### Allowed Scope
- Root config files (`.gitignore`, `.env.example`, `package.json`, `next.config.*`, `tsconfig.json`)
- `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`
- `src/lib/cn.ts`, `src/lib/env.ts`, `src/lib/i18n.ts`
- `src/context/LanguageContext.tsx`

### Exact Instructions
1. **Scaffold Safely:** Initialize Next.js (App Router, TypeScript, Tailwind CSS, `src/` directory) inside the workspace WITHOUT deleting or overwriting `AGENTS.md`, `PLAN.md`, `.agents/`, or `react-webgl-liquid-glass`.
2. **Install Phase 0 Dependencies ONLY:**
   `npm install lucide-react clsx tailwind-merge zod sonner`
3. **Repo & Secret Hygiene:**
   - Update `.gitignore` to ignore `.env`, `.env.local`, `*.db`, `*.db-journal`, `DEBUG.md`, and unused duplicate agent folders (`.adal/`, `.aider-desk/`, `.augment/`, `.roo/`, `.trae/`, `.windsurf/`, `.claude/`).
   - Create `.env.example` with placeholders: `DATABASE_URL="file:./dev.db"`, `JWT_SECRET="replace-with-32-char-secret"`, `NEXT_PUBLIC_APP_URL="http://localhost:3000"`.
   - Create `src/lib/env.ts` using `zod` to safely validate server/public environment variables with clear fallback defaults for local dev.
4. **Core Utilities:**
   - Create `src/lib/cn.ts` combining `clsx` and `tailwind-merge`.
5. **Bilingual Engine (FA RTL / EN LTR):**
   - In `src/app/layout.tsx`, load `Vazirmatn` (Persian) and `Inter` (English) via `next/font/google`, and mount `<Toaster />` from `sonner` with dynamic RTL/LTR direction.
   - Build strictly typed `src/lib/i18n.ts` (Nav + Hero placeholder keys for `fa` and `en`).
   - Build `src/context/LanguageContext.tsx` (`'use client'`) syncing `<html dir="rtl|ltr" lang="fa|en">` and active font variable, persisted in `localStorage`.
6. **Modern CSS Tokens (`src/app/globals.css`):**
   - Define dark-mode-first CSS variables (`--bg-canvas: #09090b`, `--bg-surface: #121215`, `--border-subtle`, `--accent-primary`) and enforce CSS logical properties (`margin-inline`, `padding-inline`, `ms-`, `me-`, `ps-`, `pe-`).
7. **Minimal Smoke Page (`src/app/page.tsx`):**
   - Render ONLY a clean test card with the FA/EN switch button and a test Toast button to prove fonts, RTL/LTR flipping, and `sonner` work cleanly.

### Hard Rules
- Do NOT install Prisma, Auth, or Markdown packages yet (those belong to Phases 2 & 5).
- Do NOT read any file inside `.agents/skills/antislop*` or `.agents/skills/stageshow/`.

### Verification
- Run `npm run typecheck` (add `"typecheck": "tsc --noEmit"` to `package.json` scripts if missing) AND `npm run build`. Both must pass with zero errors.

---

---

## TASK 1.1: Atomic Component — Product-Grade Bilingual Navbar

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow/SKILL.md` + `.agents/skills/stageshow/references/craft.md` ONLY (do NOT scan all `examples/` folders)
> - **DISABLED SKILLS:** ALL `antislop*` skills, `modern-web-guidance`, global `stageshow`
> - **SKILL TRANSITION:** Switch from `modern-web-guidance` to `.agents/skills/stageshow` for product-grade UI hierarchy and chrome polish.

### Allowed Scope
- CREATE: `src/components/layout/navbar.tsx`
- EDIT: `src/app/[locale]/layout.tsx` (mount Navbar above `{children}`), `src/lib/i18n.ts` (add nav & CTA keys for `fa` and `en`)

### Exact Instructions
1. Reuse the existing `src/components/locale-switcher.tsx` inside the Navbar (do NOT recreate locale switching logic).
2. Build `src/components/layout/navbar.tsx` (Client Component only for mobile drawer toggle; keep layout clean and lightweight):
   - Sticky top bar (`h-16`), `backdrop-blur-md`, translucent `#09090b/80` background, subtle hairline bottom border (`border-b border-white/10`).
   - Use logical CSS classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) so RTL (`/fa`) and LTR (`/en`) mirror automatically.
   - **Start:** Crisp geometric SVG brand logo + `NexusAI` / `نکسوس ای‌آی` linking to `/${locale}`.
   - **Center (desktop):** 4 clean links (`Features` / `امکانات`, `Pricing` / `تعرفه`, `Blog` / `بلاگ`, `Dashboard` / `داشبورد`) pointing to `/${locale}#features`, `/${locale}#pricing`, `/${locale}/blog`, `/${locale}/dashboard`.
   - **End:** Existing `<LocaleSwitcher />` + ghost `Login` / `ورود` link (`/${locale}/login`) + high-contrast primary `Get Started` / `شروع رایگان` button (`/${locale}/register`).
   - **Mobile (< md):** Clean hamburger toggle button that opens a minimal full-width dropdown panel containing the links, locale switcher, and auth buttons.
3. Mount `<Navbar locale={locale} dict={dict} />` inside `src/app/[locale]/layout.tsx` cleanly.

### Hard Rules
- NEVER run `npm install`.
- Do NOT touch `src/app/[locale]/page.tsx` yet (Hero is TASK 1.2).
- No bloated mega-menus, no fake notification bells, no rainbow gradients.

### Verification
- Run `npm run typecheck` AND `npm run build` (`next build --webpack`). Both must PASS.

---

## TASK 1.2: Atomic Component — Dark SaaS Hero with Liquid Glass Interactive Card

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow/references/craft.md` + `.agents/skills/stageshow/examples/dark-hero/hero.css` (reference for spacing/contrast/visual weight ONLY; write Tailwind CSS)
> - **DISABLED SKILLS:** ALL `antislop*` skills, `modern-web-guidance`, global `stageshow`
> - **SKILL TRANSITION:** Keep `.agents/skills/stageshow` active.

### Allowed Scope
- CREATE: `src/components/home/hero-section.tsx`, `src/components/home/hero-glass-card.tsx`
- EDIT: `src/app/[locale]/page.tsx` (replace smoke test card with `HeroSection`), `src/lib/i18n.ts` (add sharp, non-cliché Persian & English Hero copy)

### Exact Instructions
1. Create `src/components/home/hero-glass-card.tsx` (`'use client'`):
   - Dynamically load or safely mount `react-webgl-liquid-glass` on the client (avoid SSR `window`/`WebGL` crashes) with an ErrorBoundary or CSS `backdrop-blur` glass fallback if WebGL is unavailable.
   - Use ONLY ONE WebGL liquid-glass surface to protect mobile GPU performance.
   - Inside the showcase card, render a realistic AI Workspace preview artifact (not fake lorem ipsum): a live prompt/response status bar, model latency badge (`42ms`), token throughput meter, and a clean interactive toggle between 2 real use-case tabs (e.g., "Code Audit" / "تحلیل کد" and "API Pipeline" / "پایپ‌لاین API").
2. Create `src/components/home/hero-section.tsx`:
   - Asymmetric 2-column layout on desktop (`lg:grid-cols-12`, 7 cols copy + 5 cols `HeroGlassCard`), clean vertical stack on mobile, generous vertical breathing room.
   - Subtle architectural radial background glow (refined zinc/emerald or crisp neutral studio lighting — NO generic purple-pink AI slop gradients).
   - Hierarchy: 1 compact pill badge (e.g., `v2.4 Engine · Crypto & Global Billing`), bold high-contrast H1 (max 2 lines, tight tracking for EN, comfortable line-height for FA), crisp 1–2 sentence value proposition, 2 CTAs (Primary + Secondary), and a subtle trust strip showing supported settlement/ecosystem marks (reference `.agents/skills/stageshow/kit/brands/` SVGs such as Tether/USDC/GitHub).
3. Replace the temporary smoke test in `src/app/[locale]/page.tsx` with `<HeroSection locale={locale} dict={dict} />`.
4. Inspect `node_modules/react-webgl-liquid-glass` (`.d.ts` / `README.md`) first for exact props, and place a high-contrast architectural background layer behind the glass card so real WebGL optical refraction is visibly showcased.
5. Inside the Hero AI preview card, import `QuixLoader` (`type="dot-sparkle"`, compact size) from `@/components/vendor/quix` as the live engine indicator — do NOT code a custom spinner.

### Hard Rules
- NEVER run `npm install`.
- Do NOT write custom WebGL shaders from scratch; use the installed `react-webgl-liquid-glass` package.
- Do NOT build Features Bento, Pricing, or Footer in this task.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS with zero SSR/WebGL errors.

---

## TASK 1.3: Home Page — Dark Bento Features Grid, Pricing Teaser & Footer

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow/references/bento.md` + `.agents/skills/stageshow/examples/dark-bento/bento.css` + `~/.agents/skills/modern-web-guidance` (CSS Grid / Container Queries only)
> - **DISABLED SKILLS:** ALL `antislop*` skills, global `stageshow`
> - **SKILL TRANSITION:** Re-enable `modern-web-guidance` strictly alongside `stageshow/bento.md` for modern responsive grids.

### Allowed Scope
- CREATE: `src/components/home/features-bento.tsx`, `src/components/home/pricing-section.tsx`, `src/components/layout/footer.tsx`
- EDIT: `src/app/[locale]/page.tsx`, `src/app/[locale]/layout.tsx` (mount Footer), `src/lib/i18n.ts`

### Exact Instructions
1. Build `src/components/home/features-bento.tsx` (`id="features"`):
   - Asymmetric 4-card dark Bento Grid (12-column desktop: row 1 = `7 + 5`, row 2 = `5 + 7`; 1-column mobile) with crisp `1px` borders (`border-white/10`) and `#121215` elevated surfaces.
   - Every card must display a concrete mini UI artifact (e.g., bilingual RTL/LTR live diff preview, real-time API latency sparkline/bars, role-based access badges, instant USDT/USDC crypto checkout preview) — NO generic empty icon+paragraph boxes.
2. Build `src/components/home/pricing-section.tsx` (`id="pricing"`):
   - 3 clean tiers (Starter / Pro / Enterprise) with a monthly/annual toggle and clear badge indicating support for both Card & Crypto (`USDT` / `USDC`) billing.
3. Build `src/components/layout/footer.tsx`:
   - Minimal 3-column architectural footer with links, locale sync, and bilingual copyright.
4. Mount `FeaturesBento` and `PricingSection` below `HeroSection` in `src/app/[locale]/page.tsx`, and mount `Footer` in `src/app/[locale]/layout.tsx`.
5. In `FeaturesBento`, use `QuixProgress` (`type="step-segments"` or `type="timeline"`, passing `dir={dir}` and localized `steps`) from `@/components/vendor/quix` inside one Bento card to visualize the live AI/crypto workflow.
6. In `PricingSection`, use `QuixToggle` (`type="gradient-dot"`, controlled via `checked` + `onChange`) from `@/components/vendor/quix` for the Monthly/Annual billing switch instead of building a custom toggle.

### Hard Rules
- NEVER run `npm install`.
- Do NOT modify `Navbar` or `HeroSection`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 1.4: Home Page Anti-Slop, Persian Copy & RTL/Bidi Audit

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH Antigravity chat for this audit. Audit ONLY Home Page files; do NOT touch `src/components/vendor/**`.

### Allowed Scope
- EDIT ONLY: `src/components/layout/navbar.tsx`, `src/components/layout/footer.tsx`, `src/components/home/hero-section.tsx`, `src/components/home/hero-glass-card.tsx`, `src/components/home/features-bento.tsx`, `src/components/home/pricing-section.tsx`, `src/lib/i18n.ts`

### Exact Audit Checklist
1. **Eliminate AI-Slop Visual Clichés (`antislop-ui`):**
   - Remove redundant pulsing/static green status dots repeated across badges and rows (keep at most 1 meaningful live indicator where truly relevant).
   - Ensure Hero H1 stays crisp at max 2 lines on desktop with disciplined typographic weight and spacing.
2. **Fix Natural Persian & English Copy (`antislop-copywriting`):**
   - Replace literal robotic Persian translations in `src/lib/i18n.ts` (e.g., rewrite «استقرار لبه», «زیرساخت استنتاج هوشمند», «تطبیق امن تایید شد» into natural, sharp Persian SaaS product language).
3. **Fix RTL/Bidi Text Corruption:**
   - Wrap mixed LTR technical tokens (`42ms`, `P95`, `POST /api/webhooks/crypto`, `HMAC-SHA256`, `1,420 tok/s`, `12.4 ms`) inside `<span dir="ltr" className="inline-block tabular-nums">` or `<bdi>` so numbers/units never scramble next to Persian text.
   - Do NOT render Persian sentences in monospace code font; apply `font-mono` strictly to the English HTTP/endpoint tokens.
4. **Mobile & Code Hygiene (`antislop-layoutmobile` & `antislop-code`):**
   - Verify zero horizontal overflow at `375px` width in both `/fa` (RTL) and `/en` (LTR), and remove any dead CSS/unused props.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.


---

## TASK 2.1: Database Layer — Prisma SQLite Schema, Client Singleton & Seed

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure backend/database task)
> - **DISABLED SKILLS:** ALL custom skills (`stageshow`, `modern-web-guidance`, `antislop*`)
> - **SKILL TRANSITION:** Entering Phase 2 (Backend & Auth). Do NOT load UI or copywriting skills.

### Allowed Scope
- CREATE: `prisma/schema.prisma`, `prisma.config.ts` (ONLY if installed Prisma version requires it), `prisma/seed.mjs`, `src/lib/db.ts`
- EDIT: `.env` (ensure `DATABASE_URL="file:./dev.db"` and `JWT_SECRET` exist locally; NEVER commit `.env`), `.env.example` (if missing keys)

### Exact Instructions
1. **Inspect Installed Prisma Version FIRST:** Read `node_modules/prisma/package.json` and `node_modules/@prisma/client/package.json` before writing config so `prisma/schema.prisma` matches the exact installed major version (no legacy syntax or unrequested packages).
2. **Define Minimal Phase 2 Schema (`prisma/schema.prisma`):**
   - SQLite datasource (`url = env("DATABASE_URL")` or version-appropriate config).
   - Model `User`:
     * `id` (`String @id @default(cuid())`)
     * `email` (`String @unique`)
     * `name` (`String`)
     * `passwordHash` (`String`)
     * `role` (`String @default("USER")`) — values: `"USER"` | `"ADMIN"`
     * `plan` (`String @default("STARTER")`) — values: `"STARTER"` | `"PRO"` | `"ENTERPRISE"`
     * `tokenQuota` (`Int @default(100000)`)
     * `tokensUsed` (`Int @default(0)`)
     * `createdAt` (`DateTime @default(now())`)
     * `updatedAt` (`DateTime @updatedAt`)
3. **Create Singleton Client (`src/lib/db.ts`):** Export a hot-reload-safe PrismaClient singleton using `globalThis` (Next.js dev best practice).
4. **Create Pure ESM Seed (`prisma/seed.mjs`):**
   - Plain Node.js ESM (do NOT require `tsx` or `ts-node`). Uses `bcryptjs` + `@prisma/client`.
   - Upserts 2 deterministic dev accounts:
     * Admin: `admin@nexusai.dev` / `Admin1234!` (`role: "ADMIN"`, `plan: "ENTERPRISE"`, `tokenQuota: 50000000`, `tokensUsed: 12450000`)
     * User: `user@nexusai.dev` / `User1234!` (`role: "USER"`, `plan: "PRO"`, `tokenQuota: 5000000`, `tokensUsed: 1840000`)
5. **Initialize Local SQLite DB:** Run `npx prisma generate`, `npx prisma db push`, and `node prisma/seed.mjs` to prove the local database is live and seeded.

### Hard Rules
- NEVER run `npm install`.
- Do NOT touch any UI components or `src/components/vendor/**`.
- Do NOT build Auth API routes or Login UI yet (those are TASK 2.2 and TASK 2.3).

### Verification
- Run `node prisma/seed.mjs`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 2.2: Auth Engine — Password Hashing, JWT Cookie Session, API Routes & RBAC Proxy

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure backend/security task)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/auth.ts`, `src/lib/validators/auth.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/me/route.ts`
- EDIT: `src/proxy.ts` (add edge-compatible JWT verification & RBAC route protection)

### Exact Instructions
1. **`src/lib/validators/auth.ts`:** Strict `zod` schemas for `registerSchema` (`name`, `email`, `password` min 8 chars) and `loginSchema` (`email`, `password`).
2. **`src/lib/auth.ts`:**
   - Password hashing & timing-safe comparison via `bcryptjs` (cost factor 12).
   - Stateless JWT signing & verification via `jose` (`HS256`, 7-day expiry, payload: `sub`, `email`, `role`, `name`) reading `JWT_SECRET` with a clear dev fallback warning if unset.
   - Cookie helpers setting `nexus_session` with `httpOnly: true`, `sameSite: "lax"`, `secure: process.env.NODE_ENV === "production"`, `path: "/"`.
   - `getCurrentUser()` helper for Server Components / API routes that verifies the cookie and fetches safe user fields (NEVER select or return `passwordHash`).
3. **API Routes:**
   - `POST /api/auth/register`: validates body, normalizes email lowercase, checks duplicate email, hashes password, creates `User` (`role: "USER"` hardcoded — NEVER accept `role` from request body), sets session cookie, returns `201` with safe user JSON.
   - `POST /api/auth/login`: validates body, verifies password, returns generic `401` ("Invalid credentials") on either missing user or wrong password (no user enumeration), sets session cookie.
   - `POST /api/auth/logout`: clears `nexus_session` cookie.
   - `GET /api/auth/me`: returns `{ user }` or `401`.
4. **RBAC Protection in `src/proxy.ts`:**
   - Preserve existing locale redirect logic intact.
   - Verify `nexus_session` with `jose` (`jwtVerify`, Edge/Proxy compatible):
     * Unauthenticated access to `/${locale}/dashboard(.*)` or `/${locale}/admin(.*)` -> redirect to `/${locale}/login`.
     * Authenticated `USER` accessing `/${locale}/admin(.*)` -> redirect to `/${locale}/dashboard`.
     * Authenticated user accessing `/${locale}/login` or `/${locale}/register` -> redirect to `/${locale}/dashboard` (or `/${locale}/admin` if `ADMIN`).

### Hard Rules
- NEVER run `npm install`.
- NEVER expose `passwordHash` in any API response or JWT payload.
- NEVER trust `role` from client input during registration.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 2.3: Bilingual Auth UI — `/login`, `/register` & Live Navbar Auth State

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`
> - **SKILL TRANSITION:** Entering Phase 2 UI. Keep `antislop-ui` (Mode 1) and `modern-web-guidance` active from line 1.

### Allowed Scope
- CREATE: `src/components/auth/auth-shell.tsx`, `src/components/auth/login-form.tsx`, `src/components/auth/register-form.tsx`, `src/app/[locale]/login/page.tsx`, `src/app/[locale]/register/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English auth labels/errors), `src/components/layout/navbar.tsx`, `src/app/[locale]/layout.tsx` (pass current session user safely to Navbar)

### Exact Instructions
1. Build `auth-shell.tsx`: clean, distraction-free dark surface (`#121215`, `border-white/10`), crisp typography, zero decorative gradients or pulsing dots, fully responsive at `375px` with `min-h-11` inputs and buttons.
2. Build `login-form.tsx` and `register-form.tsx` (`'use client'`):
   - Use `react-hook-form` + `@hookform/resolvers/zod` bound to `src/lib/validators/auth.ts`.
   - On submit, call `/api/auth/login` or `/api/auth/register`, show compact `<QuixLoader type="dot-sparkle" size={20} />` from `@/components/vendor/quix` while submitting, display localized errors via inline field messages + `sonner` toast, and redirect via `router.push` + `router.refresh()` to `/${locale}/dashboard` (or `/${locale}/admin` for `ADMIN`).
   - Add a subtle, clearly labeled "Dev Demo Accounts" helper box ONLY in `process.env.NODE_ENV !== "production"` (or subtle hint) showing the seeded credentials? Skip hardcoded passwords in client bundle — just keep the form clean and real.
   - Ensure email and password inputs use `dir="ltr"` with logical padding so typing English emails in `/fa` never scrambles.
3. Update `src/app/[locale]/layout.tsx` and `src/components/layout/navbar.tsx`:
   - Read current user server-side via `getCurrentUser()` and pass a minimal safe `user` prop (`name`, `role`) to `Navbar`.
   - When logged in: replace Login / Create Account buttons with a clean link to Dashboard (and Admin link if `role === "ADMIN"`) plus a Logout button calling `POST /api/auth/logout`.
   - Note: Because `layout.tsx` reads cookies, verify static/dynamic rendering compiles cleanly with `npm run build`.

### Hard Rules
- NEVER run `npm install`.
- NEVER read or edit `src/components/vendor/**` (check `VENDOR_INDEX.md` only).
- Write natural, idiomatic Persian (zero literal translations).

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.