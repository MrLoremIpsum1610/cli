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