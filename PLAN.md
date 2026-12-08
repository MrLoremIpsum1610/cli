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

## TASK 1.1: Atomic Component — Bilingual Navbar with Language Switcher

> 🚦 **SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow` (also keep logical RTL/LTR rules from Task 0.1)
> - **DISABLED SKILLS:** ALL `antislop*` skills, global `stageshow`
> - **SKILL TRANSITION:** Switch primary focus from `modern-web-guidance` to `.agents/skills/stageshow` for product-grade UI spacing, visual hierarchy, and chrome polish.

### Allowed Scope
- CREATE: `src/components/layout/Navbar.tsx`
- EDIT: `src/app/layout.tsx` (mount Navbar only), `src/lib/i18n.ts` (add nav labels if missing)

### Exact Instructions
1. Build a sticky top navigation bar (`height: 64px`) with subtle backdrop blur and hairline bottom border.
2. Layout (using flexbox logical ordering so it mirrors automatically in RTL/LTR):
   - Start: Minimal geometric brand mark + brand name (`NexusAI` / `نکسوس ای‌آی`).
   - Center: 4 clean links (`Features`, `Pricing`, `Blog`, `Dashboard`) — hidden on mobile behind a clean menu button.
   - End: Compact `FA / EN` toggle pill + `Login` ghost button + `Get Started` primary button.
3. No bloated dropdown menus, no fake notification badges, no clutter.

### Hard Rules
- Do NOT touch `LanguageContext.tsx` or create the Hero section in this task.

### Verification
- Run `npm run build`.

---

## TASK 1.2: Atomic Component — Hero Section with Liquid Glass Accent

> 🚦 **SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow`
> - **DISABLED SKILLS:** ALL `antislop*` skills, `modern-web-guidance`
> - **SKILL TRANSITION:** Keep `.agents/skills/stageshow` active.

### Allowed Scope
- CREATE: `src/components/home/HeroSection.tsx`, `src/components/home/HeroGlassCard.tsx`
- EDIT: `src/app/page.tsx`, `src/lib/i18n.ts`

### Exact Instructions
1. Create `HeroGlassCard.tsx` as a Client Component (`'use client'`) that wraps a compact interactive AI prompt/metrics preview card using `react-webgl-liquid-glass`.
   - Wrap the WebGL glass component in a graceful fallback container (CSS glassmorphism fallback for devices without WebGL or mobile performance throttling).
   - Use ONLY ONE WebGL glass surface in the entire Hero to protect GPU performance.
2. Create `HeroSection.tsx`:
   - Crisp typographic hierarchy: single short badge, high-contrast H1 headline (max 2 lines), concise 1-sentence subtitle, and 2 CTAs (Primary + Secondary).
   - Place `HeroGlassCard` alongside (desktop 2-column grid) or below (mobile) with generous whitespace — NO cramped boxes, NO generic purple-blue AI gradients.
3. Mount `HeroSection` inside `src/app/page.tsx`.

### Hard Rules
- Do NOT invent custom WebGL shaders; import directly from `react-webgl-liquid-glass`.
- Do NOT build Features, Pricing, or Footer in this task.

### Verification
- Run `npm run build` and confirm clean compilation with SSR safety for the WebGL client component.

---

## TASK 1.3: Home Page — Bento Features Grid & Clean Footer

> 🚦 **SKILL GATE:**
> - **ACTIVE SKILL:** `.agents/skills/stageshow` + `~/.agents/skills/modern-web-guidance` (CSS Grid / Container Queries only)
> - **DISABLED SKILLS:** ALL `antislop*` skills
> - **SKILL TRANSITION:** Re-enable `modern-web-guidance` strictly for modern responsive CSS Grid & Container Queries alongside `stageshow`.

### Allowed Scope
- CREATE: `src/components/home/FeaturesBento.tsx`, `src/components/layout/Footer.tsx`
- EDIT: `src/app/page.tsx`, `src/lib/i18n.ts`

### Exact Instructions
1. Build `FeaturesBento.tsx` inspired by `dark-bento` product aesthetics:
   - Asymmetric 4-card Bento Grid (2 wide cards, 2 compact cards) on desktop; clean single-column stack on mobile.
   - Each card shows a realistic mini UI artifact (e.g., live token latency bar, bilingual prompt switch, API status indicator, team role badge) — NOT empty icon+text generic cards.
2. Build a minimal 3-column `Footer.tsx` with bilingual copyright and language toggle sync.
3. Mount both below `HeroSection` in `src/app/page.tsx`.

### Verification
- Run `npm run build`.