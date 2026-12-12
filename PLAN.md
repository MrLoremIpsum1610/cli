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

---

## TASK 3.0b: Vendor Charts Integration — Quix Canvas Charts + BeUI Charts Index

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure TypeScript/component migration & indexing)
> - **DISABLED SKILLS:** ALL custom skills (`stageshow`, `modern-web-guidance`, `antislop*`)
> - **SKILL TRANSITION:** One-time vendor migration task authorized under `AGENTS.md` §3.

### Allowed Scope
- CREATE: `src/components/vendor/quix-charts-register.ts`, `src/components/vendor/quix-charts.tsx`
- REMOVE: `src/components/vendor/charts.tsx` (after migration)
- EDIT: `VENDOR_INDEX.md`, `src/app/globals.css` (ONLY if `beui` `theme.json` tokens conflict with dark `#09090b` canvas), and minimal import/directive fixes on installed `beui.dev` files ONLY if `tsc --noEmit` flags an error

### Exact Instructions
1. **Migrate `src/components/vendor/charts.tsx` (`<lp-chart>`):**
   - Create `src/components/vendor/quix-charts-register.ts` (`'use client'`) exporting idempotent `registerQuixCharts()` guarded by `if (typeof window === "undefined") return;`.
   - Deduplicate the 5x boilerplate into ONE `LPChart` class while preserving all 5 chart renderers verbatim: `income-expense`, `spend-doughnut`, `market-pie`, `savings-ring`, `portfolio-donut`.
   - Apply ONLY 3 surgical upgrades:
     a) Prepend `Vazirmatn, Inter, ` to Canvas `FONT`.
     b) Respect `prefers-reduced-motion: reduce` (render steady frame `t = 2.5` when reduced motion is preferred).
     c) Support an optional `data` JSON attribute so title, subtitle, total, labels, and slice/series values can be overridden cleanly per instance (falling back to original demo values if omitted).
   - Create `src/components/vendor/quix-charts.tsx` (`'use client'`) exporting typed `QuixChart` (`type`, `color?`, `size?`, `speed?`, `paused?`, `data?`, `className?`), registering in `useEffect` (SSR-safe).
   - Delete raw `src/components/vendor/charts.tsx`.
2. **Inspect & Verify Installed `beui.dev` Charts (READ-ONLY visuals):**
   - Locate where `shadcn` installed the 5 `beui.dev` chart components (`line-chart`, `bar-chart`, `sparkline`, `status-bar`, `volume-profile` and their sub-modules).
   - Do NOT redesign or rewrite them. Verify their exact TypeScript props (especially `series`/`data`, `labels`, `formatValue`, `className`) and check `globals.css` so dark mode tokens stay intact.
3. **Update `VENDOR_INDEX.md`:**
   - Append compact, exact API entries for `QuixChart` and all 5 `beui.dev` chart components (exact import path, exported symbol names, required data shapes, and `labels`/`formatValue` props) so Phases 3 & 4 NEVER read vendor source code again.

### Hard Rules
- NEVER run `npm install`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.1: Phase 3 Database Expansion — Telemetry, API Keys, Crypto Invoices & Seed

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure Prisma 6 schema, seed & backend query layer)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- EDIT: `prisma/schema.prisma`, `prisma/seed.mjs`
- CREATE: `src/lib/admin-metrics.ts`

### Exact Instructions
1. **Expand `prisma/schema.prisma` (Prisma 6 SQLite, keeping existing `User` fields intact):**
   - Add model `ApiKey`:
     * `id` (`String @id @default(cuid())`), `userId` (`String`), `user` (`User @relation(fields: [userId], references: [id], onDelete: Cascade)`), `name` (`String`), `keyPrefix` (`String`), `keyHash` (`String @unique`), `scope` (`String @default("INFERENCE")`), `isActive` (`Boolean @default(true)`), `lastUsedAt` (`DateTime?`), `createdAt` (`DateTime @default(now())`)
   - Add model `UsageLog`:
     * `id` (`String @id @default(cuid())`), `userId` (`String`), `user` (`User @relation(...)`), `endpoint` (`String`), `region` (`String`), `tokens` (`Int`), `latencyMs` (`Int`), `statusCode` (`Int`), `createdAt` (`DateTime @default(now())`)
   - Add model `CryptoInvoice`:
     * `id` (`String @id @default(cuid())`), `invoiceCode` (`String @unique`), `userId` (`String`), `user` (`User @relation(...)`), `plan` (`String`), `amountUsd` (`Int`), `asset` (`String` — `"USDT"` | `"USDC"`), `network` (`String` — `"TRC-20"` | `"ERC-20"`), `depositAddress` (`String`), `status` (`String @default("PENDING")` — `"PENDING"` | `"CONFIRMED"` | `"EXPIRED"`), `txHash` (`String?`), `confirmedAt` (`DateTime?`), `createdAt` (`DateTime @default(now())`)
   - Add model `SystemFlag`:
     * `key` (`String @id`), `enabled` (`Boolean @default(true)`), `updatedAt` (`DateTime @updatedAt`)
2. **Update `prisma/seed.mjs` (idempotent ESM):**
   - Preserve the 2 existing users (`admin@nexusai.dev`, `user@nexusai.dev`) and upsert 2 additional realistic sample team users so the Admin table has meaningful rows.
   - Seed realistic 14-day `UsageLog` records across endpoints (`/v1/audit`, `/v1/pipeline`, `/v1/embed`) and regions (`EU-Central`, `US-East`, `ME-Edge`, `AP-South`), 3–4 `CryptoInvoice` rows (`USDT`/`USDC`, confirmed & pending), 2 hashed `ApiKey` rows for `user@nexusai.dev`, and 2 `SystemFlag` toggles (`crypto_webhooks_enabled`, `edge_autoscaling`).
3. **Create `src/lib/admin-metrics.ts`:**
   - Pure server-side Prisma aggregation helpers returning typed data shaped cleanly for the Admin Dashboard (total users, MRR/crypto revenue, total tokens, 14-day volume series, latency distribution bins for `VolumeProfile`, 30-period uptime history for `StatusBar`, payment asset share for `QuixChart`, user list, and system flags).
4. **Sync DB:** Run `npx prisma generate`, `npx prisma db push`, and `node prisma/seed.mjs`.

### Hard Rules
- NEVER run `npm install`. NEVER store plaintext API keys in DB.

### Verification
- Run `node prisma/seed.mjs`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 3.2: Admin Backend — Server-Enforced RBAC API Routes

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure security & API layer)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/validators/admin.ts`, `src/app/api/admin/overview/route.ts`, `src/app/api/admin/users/[id]/route.ts`, `src/app/api/admin/flags/route.ts`

### Exact Instructions
1. **Strict Server-Side Admin Guard:** Every handler MUST call `getCurrentUser()` and immediately return `401` if unauthenticated or `403` if `user.role !== "ADMIN"` (defense-in-depth independent of `src/proxy.ts`).
2. **`src/lib/validators/admin.ts`:** Strict `zod` schemas for:
   - `updateUserSchema`: optional `role` (`"USER" | "ADMIN"`), `plan` (`"STARTER" | "PRO" | "ENTERPRISE"`), `tokenQuota` (positive int bounded `10000`–`500000000`).
   - `toggleFlagSchema`: `key` (allowed enum: `"crypto_webhooks_enabled" | "edge_autoscaling"`), `enabled` (`boolean`).
3. **API Routes:**
   - `GET /api/admin/overview`: returns aggregated metrics from `src/lib/admin-metrics.ts`.
   - `PATCH /api/admin/users/[id]`: validates body, prevents an admin from demoting their own `role` (lockout guard), updates user safely, returns updated safe user fields (NEVER `passwordHash`).
   - `PATCH /api/admin/flags`: upserts the requested `SystemFlag` and returns updated flags.

### Hard Rules
- NEVER run `npm install`. NEVER expose `passwordHash`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.3: Bilingual Admin Dashboard UI (`/[locale]/admin`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`
> - **SKILL TRANSITION:** Entering Phase 3 UI. Consult `VENDOR_INDEX.md` ONLY — NEVER read vendor source files.

### Allowed Scope
- CREATE: `src/components/admin/admin-shell.tsx`, `src/components/admin/admin-charts.tsx`, `src/components/admin/users-table.tsx`, `src/components/admin/system-controls.tsx`, `src/app/[locale]/admin/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English admin copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/admin/page.tsx`):**
   - Verify `getCurrentUser()` and `role === "ADMIN"` server-side (redirect to `/${locale}/dashboard` or `/${locale}/login` if unauthorized).
   - Fetch real aggregated metrics from `src/lib/admin-metrics.ts` and pass serialized props to Client panels.
2. **Chart Composition (`src/components/admin/admin-charts.tsx` — `'use client'`):**
   - Import directly from paths listed in `VENDOR_INDEX.md`:
     * `beui` **`BarChart`**: Daily token & request throughput across the last 14 days (passing localized `labels` and `formatValue`).
     * `beui` **`StatusBar`**: 30-slot infrastructure & crypto webhook uptime bar (with localized status labels).
     * `beui` **`VolumeProfile`**: Request density by latency bucket (ms) showing Point of Control & Value Area (passing localized `labels`).
     * `QuixChart` (`type="income-expense"` and `type="market-pie"`): Feed real DB revenue/settlement breakdown via `data` prop so zero demo strings ("New car fund", "Food", etc.) ever appear.
   - Wrap numeric chart SVGs cleanly so RTL (`/fa`) keeps axes readable while card headers, legends, and tooltips show natural Persian.
3. **Interactive Admin Controls (`system-controls.tsx` & `users-table.tsx`):**
   - In `system-controls.tsx`, use `QuixToggle` (`type="carbon"`, controlled via `checked` + `onChange`) wired to `PATCH /api/admin/flags` with optimistic UI + `sonner` toast feedback.
   - In `users-table.tsx`, render a responsive table (horizontally scrollable container with `min-w-0` so `375px` never overflows) allowing the admin to change a user's `plan` (`STARTER` / `PRO` / `ENTERPRISE`) or `role` via `PATCH /api/admin/users/[id]` with live toast confirmation and `router.refresh()`.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.
- Use `min-h-11` on interactive controls and `<span dir="ltr" className="inline-block tabular-nums">` for mixed technical tokens/emails in Persian.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 3.4: Phase 3 Admin Dashboard Anti-Slop, RTL/Bidi & Mobile Audit

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH chat. Automatically use **Mode 2 (AFTER)** — produce a prioritized numbered findings list for Admin Dashboard files ONLY, and wait for user approval before editing.

### Allowed Scope
- EDIT ONLY (after user approval): `src/components/admin/**`, `src/app/[locale]/admin/page.tsx`, `src/lib/i18n.ts`

### Audit Focus
- Verify zero hardcoded English demo strings leaked inside `beui` or `QuixChart` widgets on `/fa/admin`.
- Verify zero `375px` horizontal page overflow on `/fa/admin` and `/en/admin`.
- Verify natural Persian copy, clean Bidi isolation on emails/metrics/ms, and reduced-motion compliance.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.1: User Workspace APIs & Real HMAC-Signed Crypto Webhook Engine

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure backend, crypto security & Prisma transactions)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/crypto-billing.ts`, `src/lib/validators/dashboard.ts`, `src/app/api/dashboard/overview/route.ts`, `src/app/api/dashboard/keys/route.ts`, `src/app/api/dashboard/keys/[id]/route.ts`, `src/app/api/billing/crypto/checkout/route.ts`, `src/app/api/webhooks/crypto/route.ts`, `src/app/api/billing/crypto/simulate/route.ts`
- EDIT: `.env` & `.env.example` (add `CRYPTO_WEBHOOK_SECRET="replace-with-webhook-hmac-secret"`)

### Exact Instructions
1. **API Keys Management (`/api/dashboard/keys` & `/api/dashboard/keys/[id]`):**
   - `GET`: returns current user's keys (`id`, `name`, `keyPrefix`, `scope`, `isActive`, `lastUsedAt`, `createdAt` — NEVER `keyHash`).
   - `POST`: validates `name` & `scope` via `zod`, generates 32 random bytes via Node `crypto.randomBytes`, formats `nx_live_<hex>`, stores ONLY `keyPrefix` (first 12 chars) and SHA-256 `keyHash`, and returns the plaintext key **ONCE** in the `201` JSON response.
   - `PATCH` / `DELETE` (`[id]`): strictly scoped to `where: { id, userId: currentUser.id }` (prevents IDOR across users) to toggle `isActive` or revoke a key.
2. **Crypto Checkout & HMAC Webhook (`src/lib/crypto-billing.ts`, `/api/billing/crypto/checkout`, `/api/webhooks/crypto`):**
   - `POST /api/billing/crypto/checkout`: creates a `PENDING` `CryptoInvoice` for `PRO` ($49 / 5M quota) or `ENTERPRISE` ($199 / 50M quota) in `USDT` (`TRC-20`) or `USDC` (`ERC-20`), returning invoice code, deposit address, and exact amount.
   - `POST /api/webhooks/crypto`:
     * Reads raw request text (`await req.text()`).
     * Verifies `x-nexus-signature` header using `crypto.createHmac("sha256", secret).update(rawBody).digest("hex")` compared with `crypto.timingSafeEqual` (returns `401` on mismatch).
     * Runs an **idempotent `prisma.$transaction`**: if invoice is already `CONFIRMED`, returns `200 { idempotent: true }` without double-crediting; otherwise marks invoice `CONFIRMED` with `txHash` + `confirmedAt` and upgrades user's `plan` and `tokenQuota`.
   - `POST /api/billing/crypto/simulate`: **STRICTLY gated** by `if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Forbidden" }, { status: 403 })`; requires authenticated owner of the invoice, internally signs a valid HMAC payload using `CRYPTO_WEBHOOK_SECRET`, and executes the exact same settlement logic so local E2E testing verifies real signature + transaction flow.
3. **`GET /api/dashboard/overview`:** Returns current user's quota, daily token series (for `beui` `LineChart`), KPI sparkline arrays (for `beui` `Sparkline`), endpoint distribution (for `QuixChart`), keys count, and recent invoices.

### Hard Rules
- NEVER run `npm install`. NEVER skip `userId` ownership checks (zero IDOR). NEVER skip `timingSafeEqual` on webhook verification.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.2: Bilingual User Dashboard & Scoped API Keys UI (`/[locale]/dashboard`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`
> - **SKILL TRANSITION:** Consult `VENDOR_INDEX.md` ONLY — NEVER read vendor source files.

### Allowed Scope
- CREATE: `src/components/dashboard/dashboard-shell.tsx`, `src/components/dashboard/usage-overview.tsx`, `src/components/dashboard/api-keys-panel.tsx`, `src/app/[locale]/dashboard/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English user dashboard copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/dashboard/page.tsx`):** Verify `getCurrentUser()` server-side, load user's real usage, keys, and invoices directly from Prisma, and render `DashboardShell` (clean navigation tabs between Overview `/${locale}/dashboard` and Crypto Billing `/${locale}/dashboard/billing`).
2. **Usage Telemetry (`usage-overview.tsx` — `'use client'`):**
   - 3 KPI summary cards (Tokens Used, Avg Latency, Active Keys), each featuring a compact `beui` **`Sparkline`** (`VENDOR_INDEX.md`).
   - Primary consumption chart using `beui` **`LineChart`** with localized `labels` and `formatValue`.
   - Plan quota & endpoint breakdown side-by-side using `QuixProgress` (`type="half-arc"`, real percentage value) and `QuixChart` (`type="spend-doughnut"`, real endpoint share via `data` prop — zero hardcoded demo copy).
3. **Scoped API Keys Panel (`api-keys-panel.tsx` — `'use client'`):**
   - Create-key form (`name` + `scope`), calling `POST /api/dashboard/keys`, showing a one-time reveal banner with Copy button (key string strictly `dir="ltr"` + `font-mono` + `select-all`).
   - Key list with `QuixToggle` (`type="power-gradient"`, controlled `checked` + `onChange`) wired to `PATCH /api/dashboard/keys/[id]` to enable/disable keys, plus a Revoke button (`DELETE`) with `sonner` confirmation feedback.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

---

## TASK 5.1: Portable File-Based Blog — Content Structure, Template & Pre-Build Validator

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure content scaffolding & Node ESM validator)
> - **DISABLED SKILLS:** ALL custom skills (`stageshow`, `modern-web-guidance`, `antislop*`)
> - **SKILL TRANSITION:** Entering Phase 5 (File-Based Portable Blog). Zero UI skills needed yet.

### Allowed Scope
- REMOVE (if present): legacy blog attempts (`src/content/blog/**`, old `src/components/blog/**`, old `src/app/[locale]/blog/**`, old `src/lib/blog*.ts`)
- CREATE: `content/blog/categories.json`, `content/blog/README.md`, `content/blog/_template/fa.md`, `content/blog/_template/en.md`, `content/blog/how-this-blog-works/fa.md`, `content/blog/how-this-blog-works/en.md`, `content/blog/bilingual-rtl-ltr-direction/fa.md`, `content/blog/bilingual-rtl-ltr-direction/en.md`, `scripts/check-blog.mjs`
- EDIT: `package.json` (wire `check:blog` script and run it before `next-build.mjs` inside `build`, preserving `prisma generate`)

### Exact Instructions
1. **Clean Legacy Attempt:** Remove any previous `src/content/blog/*.ts`, old blog components, old blog routes, or old `src/lib/blog.ts` so zero dead code remains.
2. **Categories Single Source of Truth (`content/blog/categories.json`):**
   - Define categories ONLY here as an array of `{ id, label: { fa, en }, color }` where `color` is strictly one of `"emerald" | "sky" | "violet" | "amber"`. Never hardcode categories anywhere in code.
3. **Authoring Guide & Template:**
   - `content/blog/README.md`: short, practical Persian guide explaining folder structure (`content/blog/<slug>/fa.md` and/or `en.md`), folders prefixed with `_` being ignored, required/optional YAML frontmatter fields, drafts, and running `npm run check:blog`.
   - `content/blog/_template/fa.md` and `en.md`: copy-ready starter files showing all required and optional frontmatter keys and clean `##` / `###` body structure.
4. **Two Honest Sample Articles ONLY (`fa.md` + `en.md`):**
   - Article 1 (`how-this-blog-works`): briefly explains how this file-based Markdown blog template works (adding files = publishing, frontmatter validation, zero DB). Tagged `"نمونه"` / `"Sample"`. Set `featured: true`.
   - Article 2 (`bilingual-rtl-ltr-direction`): briefly explains the Persian RTL + English LTR mixed text-direction problem with a small code block and table. Tagged `"نمونه"` / `"Sample"`.
   - Zero NexusAI branding, zero invented metrics/customers/benchmarks, zero copied external text, zero em dashes (`—`), natural Persian.
   - Frontmatter rules:
     * Required: `title`, `summary`, `date` (`YYYY-MM-DD`), `category` (valid id from `categories.json`), `tags` (1 to 4 non-empty strings).
     * Optional: `updated` (`YYYY-MM-DD`), `author`, `featured` (boolean), `draft` (boolean), `sourceName`, `sourceUrl` (http/https), `license`.
     * Body: `##` and `###` only; NEVER `# H1` in body; NEVER place headings inside blockquotes (`> ## ...`).
5. **Validator Script (`scripts/check-blog.mjs` — pure Node ESM, under ~200 lines):**
   - Parse frontmatter with pre-installed `gray-matter` (normalize YAML unquoted `Date` objects to UTC `YYYY-MM-DD` strings).
   - Ignore directories starting with `_`.
   - Validate: `categories.json` schema, every article's required/optional fields, valid `YYYY-MM-DD` dates, existing `category` id, tag count 1..4, valid `sourceUrl` if present, NO `# H1` in body (outside fenced code blocks), NO `##`/`###` inside blockquotes, and max ONE `featured: true` among **published (`draft !== true`)** articles per language (`fa` and `en` checked separately).
   - Print clear, plain English error messages naming the exact file path and exit with code `1` on any failure.
6. **Wire `package.json`:** Add `"check:blog": "node scripts/check-blog.mjs"` and run it inside `"build"` right before `node scripts/next-build.mjs` (keep `prisma generate` intact).

### Hard Rules
- `gray-matter` is ALREADY installed. NEVER run `npm install`.
- NEVER touch `src/components/vendor/**`. Keep every file under ~200 lines.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 5.2: Portable Blog Library (`src/lib/blog*`) & Vercel Serverless File Tracing

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** NONE (pure TypeScript library, Bidi parser & Next.js config)
> - **DISABLED SKILLS:** ALL custom skills

### Allowed Scope
- CREATE: `src/lib/blog.ts` (and modular helpers under `src/lib/blog-*.ts` if needed to keep every file under ~200 lines), temporary minimal `src/app/[locale]/blog/page.tsx`
- EDIT: `next.config.ts` (add Next.js file-tracing config ONLY — preserve existing `webpack` and `turbopack.resolveAlias` intact)

### Exact Instructions
1. **Modular Portable Library (`src/lib/blog.ts` + helpers like `src/lib/blog-schema.ts`, `src/lib/blog-bidi.ts`):**
   - ZERO NexusAI brand strings anywhere so the module is 100% reusable across projects.
   - Read from `path.join(process.cwd(), "content", "blog")` via `node:fs`, parse with `gray-matter`, validate with `zod`, normalizing YAML `Date` objects to UTC `YYYY-MM-DD` strings.
   - Hide drafts (`draft: true`) everywhere when `process.env.NODE_ENV === "production"`: index list, slug lookup (return `null`), `otherLocales`, `getAdjacentPosts`, and `getAllBlogSlugs`.
   - Reading time computed automatically (`Math.max(1, Math.ceil(words / 200))`).
   - Export:
     * `getCategories(locale)`
     * `getBlogPosts(locale)` (sorted newest first by `date`)
     * `getBlogPostBySlug(locale, slug)` (includes `headings` and `otherLocales`)
     * `getAdjacentPosts(locale, slug)` (newer / older)
     * `getAllBlogSlugs()`
     * `extractMarkdownHeadings(markdown)`: ignore fenced code blocks (` ``` ` / `~~~`), parse `##` and `###` only, strip inline Markdown (`**`, `*`, `` ` ``, `[label](url)`) **without gluing adjacent Persian/English words together**, and generate Unicode-safe (`\p{L}\p{N}`) unique deduplicated IDs. This is the **ONLY** place that creates heading IDs.
     * `segmentBidiText(text)`: return `{ text: string; isLtr: boolean }[]`. Group consecutive Latin words, digits, dots, hyphens, slashes, and version strings into ONE unified LTR run (e.g., `"Next.js App Router"`, `"Tailwind CSS v4"`, `"HMAC-SHA256"`). Joining `segments.map(s => s.text).join("")` MUST reproduce the exact input string verbatim.
2. **Vercel Serverless File Tracing (`next.config.ts`):**
   - Inspect `node_modules/next/dist/server/config-shared.d.ts` FIRST to confirm the exact Next.js 16 option name (`outputFileTracingIncludes`) and shape. Do NOT guess; if unclear, stop and write `DEBUG.md`.
   - Include `./content/blog/**/*` for `/[locale]/blog` and `/[locale]/blog/[slug]` routes while STRICTLY preserving the existing `webpack` and `turbopack.resolveAlias` (`html2canvas` -> `html2canvas-pro`) configuration.
3. **Temporary Build-Green Route (`src/app/[locale]/blog/page.tsx`):**
   - Add a minimal plain server list page calling `getBlogPosts(locale)` so the build proves end-to-end compilation and filesystem reads before UI work begins.

### Hard Rules
- NEVER run `npm install`. NEVER touch `src/components/vendor/**`. Keep every file under ~200 lines.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 5.3: Portable Blog Index UI (`/[locale]/blog`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-layoutmobile`, `antislop-code`, `antislop-pixel`, other `stageshow` files
> - **SKILL TRANSITION:** Start a FRESH chat for Phase 5 UI. Apply `antislop-ui` Mode 1 automatically without asking.

### Allowed Scope
- CREATE: `src/components/blog/messages.ts`, `src/components/blog/category-styles.ts`, `src/components/blog/bidi-text.tsx`, `src/components/blog/blog-index.tsx`
- EDIT: `src/app/[locale]/blog/page.tsx` (replace temporary plain list with full Blog Index)

### Exact Instructions
1. **Self-Contained Portable Modules (ZERO NexusAI branding, every file under ~200 lines):**
   - `src/components/blog/messages.ts`: portable FA/EN UI copy for both Index and Reader (natural Persian, zero em dashes `—`). Do NOT dump portable blog strings into project-specific `src/lib/i18n.ts`.
   - `src/components/blog/category-styles.ts`: static literal Tailwind v4 class dictionary mapping `"emerald" | "sky" | "violet" | "amber"` to complete badge/border/pill classes (NEVER interpolate `` `bg-${color}-500` `` dynamically — Tailwind v4 drops dynamic classes!).
   - `src/components/blog/bidi-text.tsx`: renders `segmentBidiText(text)` wrapping LTR segments in `<bdi dir="ltr" className="inline-block">`. Pass ALL titles, summaries, and tags through `<BidiText/>`.
2. **Blog Index (`src/components/blog/blog-index.tsx` & `src/app/[locale]/blog/page.tsx`):**
   - Match the site's dark architectural system (`#09090b` canvas, `#121215` elevated cards, `border-white/10`, `min-h-11` tap targets, `min-w-0` shrink guards, zero horizontal overflow at `375px`, no stock images, no glowing blobs, no eyebrow pill above `<h1>`).
   - NEVER apply `tracking-*` (`tracking-tight`, `tracking-wide`, etc.) or `font-mono` to Persian text.
   - **Featured Card:** Render ONLY when no category filter and no search query are active; NEVER duplicate it in the card grid below. Use a balanced asymmetric 2-part dark card (`lg:grid-cols-12`: 8-col headline/summary/read cue + 4-col metadata/tags sidebar separated by `border-t lg:border-t-0 lg:border-s border-white/10`).
   - **Filters & Search:** Category pills with live counts (colors strictly from `categories.json` via `category-styles.ts`) + instant search input normalizing Arabic `ي`/`ك` to Persian `ی`/`ک` (with working Clear button).
   - **Counter:** Live `"Showing X of N"` / `"نمایش X از N مقاله"` readout that counts the featured article as well.
   - **2-Column Card Grid (`md:grid-cols-2 gap-6`, 1-col on mobile):** Each card is ONE single `<Link>` surface with NO nested `<button>` or `<a>` inside (tags are plain `<span>` elements).
   - **Dates & Empty States:** Format dates with Persian calendar (`fa-IR-u-ca-persian`) for `fa` and Gregorian for `en`. Provide clean empty states for both "no results matching filter/search" (with working Reset button) and "zero articles published".

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`. Keep every file under ~200 lines.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 5.4: Portable Article Reader UI (`/[locale]/blog/[slug]`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-layoutmobile`, `antislop-code`, `antislop-pixel`, other `stageshow` files

### Allowed Scope
- CREATE: `src/components/blog/code-block.tsx`, `src/components/blog/markdown-article.tsx`, `src/components/blog/article-toc.tsx`, `src/components/blog/reading-progress.tsx`, `src/components/blog/article-reader.tsx`, `src/app/[locale]/blog/[slug]/page.tsx`
- EDIT: `src/components/blog/messages.ts` (if any reader string needs refinement)

### Exact Instructions
1. **Route & 404 Safety (`src/app/[locale]/blog/[slug]/page.tsx`):**
   - Validate `locale` and call `getBlogPostBySlug(locale, slug)`; if `null` (unknown slug or production draft), call `notFound()`.
   - Export `generateMetadata` with the post's title and summary.
2. **Sanitized Markdown Renderer (`markdown-article.tsx` & `code-block.tsx`, under ~200 lines each):**
   - Use pre-installed `react-markdown`, `remark-gfm`, and `rehype-sanitize` (default schema).
   - **Strict-Mode Safe Heading ID Assignment:** `h2` and `h3` components MUST NOT generate IDs themselves; instead instantiate a fresh per-render local cursor (`let headingCursor = 0;`) inside the render body (NEVER `useRef` or module-level state) and assign `id={headings[headingCursor++]?.id}` in order, with `scroll-mt-24` on every `<h2>`/`<h3>`.
   - **Subtle Readable Inline Code:** Style inline `<code>` lightly WITHOUT clunky heavy bordered boxes (`dir="ltr" className="inline-block rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.875em] text-emerald-300"`) so Persian paragraphs read smoothly.
   - **Fenced Code Blocks (`code-block.tsx`):** Strictly `dir="ltr"`, clean dark surface (`bg-[#0d0d10] border border-white/10 rounded-xl`), language label, and working Copy button (`min-h-11`, `aria-live="polite"` feedback).
   - Wrap GFM `<table>` inside a horizontally scrollable container (`overflow-x-auto`); set `max-w-full h-auto rounded-xl` on images.
3. **Article Layout & Interactive Chrome (`article-reader.tsx`, `article-toc.tsx`, `reading-progress.tsx`):**
   - **Header:** Back to blog link, category badge (`category-styles.ts`), single `<h1>` (`<BidiText/>`, zero `tracking-*` on Persian), formatted date (and optional `updated`), reading time, optional `author`, tags, `"Also available in"` link when `otherLocales` is non-empty, and a clean source/license attribution line when `sourceName`/`sourceUrl`/`license` exist.
   - **Reading Progress Bar (`reading-progress.tsx`):** Thin top bar tracking scroll progress, respecting `prefers-reduced-motion: reduce`.
   - **Reading Column + Sticky TOC (`article-toc.tsx`):** Main reading column constrained to `max-w-[68ch]`, paired with a sticky desktop TOC sidebar highlighting the active section via `IntersectionObserver`. All TOC labels pass through `<BidiText/>`.
   - **Footer Navigation:** Newer / Older article navigation cards at the bottom (`getAdjacentPosts`).
   - **Verification Check:** Confirm programmatically or by inspection that for every TOC link in `post.headings`, a rendered `<h2>`/`<h3>` with the exact matching `id` exists on the page.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`. Keep every file under ~200 lines. ZERO NexusAI branding inside `src/components/blog/**`.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

---

## TASK 5.4b: Blog UX Redesign — Sidebar Filter/Sort, Thumbnail Cards (`cover`) & Visual Fixes

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-layoutmobile`, `antislop-code`, `antislop-pixel`, other `stageshow` files

### Allowed Scope
- CREATE: `public/blog/how-this-blog-works.svg`, `public/blog/bilingual-rtl-ltr.svg`, `src/components/blog/blog-sidebar.tsx`, `src/components/blog/blog-card.tsx`, `src/components/blog/cover-frame.tsx`
- EDIT: `scripts/check-blog.mjs`, `content/blog/README.md`, `content/blog/_template/fa.md`, `content/blog/_template/en.md`, `content/blog/how-this-blog-works/fa.md`, `content/blog/how-this-blog-works/en.md`, `content/blog/bilingual-rtl-ltr-direction/fa.md`, `content/blog/bilingual-rtl-ltr-direction/en.md`, `src/lib/blog-schema.ts`, `src/lib/blog.ts`, `src/components/blog/category-styles.ts`, `src/components/blog/messages.ts`, `src/components/blog/blog-index.tsx`, `src/components/blog/article-reader.tsx`, `src/components/blog/article-toc.tsx`, `src/app/[locale]/blog/page.tsx`, `src/app/[locale]/blog/[slug]/page.tsx`

### Exact Instructions
1. **Add Portable Optional `cover` Thumbnail Support:**
   - Add optional `cover` (`string`, must start with `/blog/` or `https://`) to frontmatter validation in `scripts/check-blog.mjs` and `src/lib/blog-schema.ts`, plus `content/blog/_template/*.md` and `content/blog/README.md`.
   - Create two crisp, restrained dark architectural SVG cover thumbnails in `public/blog/` (`1200x750`, matching `#0d0d10`/`#121215` dark aesthetic with subtle geometric/code-diagram motifs — zero cheesy clipart or glowing blobs) and wire them to the 2 sample posts (`how-this-blog-works` and `bilingual-rtl-ltr-direction`).
   - Create `cover-frame.tsx`: renders a `16:10` (`aspect-[16/10]`) thumbnail frame at the top of every card (and optionally in the article header when `post.cover` is set). If `cover` is omitted on future posts, render a clean, quiet architectural dark fallback frame with subtle grid lines so cards ALWAYS maintain uniform, substantial proportions.
2. **Fix Sticky Navbar Overlap on `/[locale]/blog` and `/[locale]/blog/[slug]`:**
   - Inspect how the global sticky/fixed `Navbar` offsets page content on other pages (`dashboard`, `admin`) and apply the exact top spacing (`pt-24` / `pt-28`) so the blog `<h1>` and header are NEVER hidden behind the navbar.
3. **Redesign `/[locale]/blog` to Sidebar Filter/Sort + Substantial Thumbnail Card Grid:**
   - Replace the horizontal pill bar and separate cramped text boxes with a clean 12-column editorial layout (`grid-cols-1 lg:grid-cols-12 gap-8 items-start`):
     * **Sidebar (`lg:col-span-3 lg:sticky lg:top-24 space-y-5` — appears on the RIGHT in RTL `/fa` and LEFT in LTR `/en`):**
       1. **Search Box Card** (`#121215`, `border border-white/10 rounded-2xl p-4`): instant search input normalizing Arabic `ي/ك` to Persian `ی/ک`, with Clear button (`min-h-11`).
       2. **Categories Checklist Card** (`دسته‌بندی` / `Categories`): vertical list of categories from `categories.json` with clean checkboxes (multi-select toggle; empty selection = all), subtle count on the inline-end side, and a quiet Reset button when active. ZERO clunky pill cloud.
       3. **Sort Card** (`مرتب‌سازی` / `Sort by`): vertical radio group with honest, real sorting options: `newest` (`جدیدترین‌ها`), `oldest` (`قدیمی‌ترین‌ها`), `shortest` (`کوتاه‌ترین زمان مطالعه`) — NEVER fabricate fake view counts.
     * **Main Content Column (`lg:col-span-9 min-w-0`):**
       - Compact top bar showing live `"Showing X of N"` counter + active filter clear action when filtered.
       - Uniform, substantial card grid (`grid-cols-1 md:grid-cols-2 gap-6`) using `blog-card.tsx`.
       - Each card (`rounded-2xl border border-white/10 bg-[#121215] overflow-hidden flex flex-col justify-between transition-colors hover:border-white/25`) is ONE single `<Link>` wrapper (zero nested buttons/links) containing:
         a) Top `CoverFrame` (`aspect-[16/10]`) with a subtle frosted dark corner label (`bg-zinc-950/80 backdrop-blur-sm border border-white/10 text-zinc-200`) containing ONLY a small 6px semantic color dot (from static `category-styles.ts`) + category name — NO loud blue/green AI pill above the title!
         b) Card body (`p-5 sm:p-6 flex-1 flex flex-col`): generous `<h2>` title (`<BidiText/>`), 2-line muted summary (`line-clamp-2`, `<BidiText/>`), subtle separator (`border-t border-white/10 pt-4 mt-5`), and a clean metadata row separating Author (with subtle `User` icon), Date (`Calendar` icon, Persian calendar in `fa`), and Reading Time (`Clock` icon) with generous `gap-4` so dates and reading times NEVER visually collide (`۱۴۰۵ ۲`).
         c) Clean full-width bottom action strip (`rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-300 group-hover:bg-emerald-500 group-hover:text-zinc-950 py-2.5 text-center text-sm font-medium transition-colors`) showing `"مطالعه مقاله"` / `"Read article"`.
       - If a post has `featured: true` and no sort override is chosen, pin it first cleanly with a quiet text indicator rather than breaking grid rhythm with an oversized text-only box.
4. **Clean Up Article Page Header & Fix TOC Glued Word (`عنصرbdi`):**
   - In `article-reader.tsx`: REMOVE the floating blue/colored AI pill above `<h1>`. Replace it with a clean typographic breadcrumb/meta line (`بلاگ / مهندسی`) using a tiny 6px semantic dot, followed by `<h1>`, summary, clean icon-separated Date / Reading Time / Author row (`gap-4`, NEVER smashed together), optional `"Also available in"` switch, and optional `CoverFrame` if `post.cover` exists.
   - In `article-toc.tsx` and `src/lib/blog.ts`: fix the glued word bug (`ایزوله‌سازی با عنصرbdi` -> `ایزوله‌سازی با عنصر bdi`). Ensure BOTH (a) `extractMarkdownHeadings` preserves spaces when stripping inline code backticks, AND (b) TOC `<a>` links wrap `<BidiText/>` inside a regular inline `<span>` (NEVER direct children of a `display: flex` container, which collapses whitespace around `<bdi>`!).

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.
- Keep NexusAI brand strings OUT of `src/lib/blog*` and `src/components/blog/**`.
- Keep every file under ~200 lines. ZERO em dashes (`—`), ZERO `tracking-*` or `font-mono` on Persian text.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.


## TASK 5.5: Phase 5 Visual Check & Anti-Slop Audit (`/[locale]/blog` & `/[locale]/blog/[slug]`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH chat. Automatically use **Mode 2 (AFTER)** — output prioritized numbered findings list ONLY for Phase 5 files and wait for Architect approval before editing.

### Allowed Scope
- EDIT ONLY (after approval): `content/blog/**`, `src/lib/blog*.ts`, `src/components/blog/**`, `src/app/[locale]/blog/**`

### Audit Focus
- Verify zero Bidi phrase reversals (`Next.js App Router`, `Tailwind CSS v4`, `HMAC-SHA256`), zero glued TOC words, zero dynamic Tailwind color drops, 100% TOC-to-heading ID match, zero `375px` horizontal overflow, and natural Persian copy.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.
---

## TASK 6.1: Social Auth UI (Google & GitHub Preview Buttons on Login & Register)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-layoutmobile`, `antislop-code`, `antislop-pixel`, other `stageshow` files

### Allowed Scope
- CREATE: `src/components/auth/social-auth-buttons.tsx`
- EDIT: existing login & register form components under `src/components/auth/` (and/or `src/app/[locale]/login/page.tsx`, `src/app/[locale]/register/page.tsx` ONLY if needed to pass props), `src/lib/i18n.ts` (add natural FA/EN labels for Google/GitHub buttons, divider, and preview toast)

### Exact Instructions
1. **Inspect Existing Auth UI First:** Read the existing login and register components to match their exact dark card geometry (`#09090b` / `#121215`, `border-white/10`, `min-h-11`, RTL/LTR spacing, `sonner` toast usage).
2. **Create `src/components/auth/social-auth-buttons.tsx` (`'use client'`, under ~150 lines):**
   - Render two clean, balanced buttons (`grid grid-cols-1 gap-3 sm:grid-cols-2`):
     * **Google** (`ورود با گوگل` / `ثبت‌نام با گوگل` — `Continue with Google`) with crisp inline official 4-color Google `"G"` SVG (`width="18" height="18"`, `aria-hidden="true"`).
     * **GitHub** (`ورود با گیت‌هاب` / `ثبت‌نام با گیت‌هاب` — `Continue with GitHub`) with crisp inline GitHub mark SVG (`width="18" height="18"`, `aria-hidden="true"`).
   - Styling: restrained dark control (`min-h-11 w-full cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-[#16161a] px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400`).
   - **Honest Non-Dead Interaction (Zero OAuth / Zero DB Changes):**
     * Clicking either button MUST NOT be a dead click and MUST NOT fake authentication.
     * Show a clean, polite `toast.info(...)` via `sonner` (e.g., in `fa`: `"ورود با حساب گوگل در این نسخه آزمایشی فعال نیست؛ لطفاً با ایمیل و رمز عبور ادامه دهید."` and matching GitHub/English copy), and invoke an optional `onFallbackToEmail?.()` callback that focuses the email `<input>` smoothly.
   - Include a crisp horizontal divider below (`یا ادامه با ایمیل` / `Or continue with email`) using subtle `border-white/10` hairlines.
3. **Wire Into Both Login & Register:**
   - Place `<SocialAuthButtons mode="login" ... />` on `/[locale]/login` and `<SocialAuthButtons mode="register" ... />` on `/[locale]/register` above the email/password fields, keeping the card balanced and overflow-free at `375px`.
4. **Strict Typography & Hygiene:**
   - ZERO em dashes (`—`), ZERO `tracking-*` or `font-mono` on Persian text, ZERO `npm install`, ZERO Prisma/schema edits, ZERO changes to `src/components/vendor/**`.

### Verification
- Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All must PASS.

---

## TASK 6.2: Phase 6 Final Production Audit, `stageshow` Checks & Launch Readiness

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/stageshow/scripts/class-clash.mjs`, `.agents/skills/stageshow/scripts/layout.mjs` (inspection & execution only), `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `antislop-pixel`, global `stageshow` prose docs

### Allowed Scope
- EDIT ONLY IF REAL DEFECTS ARE FOUND: affected files under `src/**` (STRICTLY EXCLUDING `src/components/vendor/**`), `next.config.ts`, `package.json`, `.env.example`
- REMOVE (if any stray temp files exist in root): `audit-*.mjs`, `check-details*.mjs`, `verify-*.mjs`, `*.png`, `DEBUG.md`

### Exact Instructions
1. **Run Stageshow Class-Clash Check:**
   - Inspect `.agents/skills/stageshow/scripts/class-clash.mjs` first to confirm its CLI usage, then run it across `src/` (excluding `src/components/vendor/**`). Fix any conflicting Tailwind utility classes found in app code.
   - Inspect `.agents/skills/stageshow/scripts/layout.mjs`; run it ONLY if it executes cleanly against a local build without needing manual setup (if it requires unavailable deps, note it briefly and do not stall).
2. **Verify Production & Vercel Deployment Invariants:**
   - **`next.config.ts`:** Confirm BOTH (a) `outputFileTracingIncludes` includes `./content/blog/**/*` for blog routes AND (b) `html2canvas` -> `html2canvas-pro` aliasing is preserved in BOTH `webpack` and `turbopack.resolveAlias`.
   - **`package.json`:** Confirm `"postinstall": "prisma generate"` and `"build"` runs `prisma generate`, `npm run check:blog`, and `node scripts/next-build.mjs`.
   - **`.env.example`:** Confirm all 4 required environment variables are cleanly documented (`DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CRYPTO_WEBHOOK_SECRET`) with zero real secrets committed.
   - **Security Quick Check:** Confirm zero `passwordHash` or `keyHash` leaks in API responses/props, `/api/billing/crypto/simulate` strictly blocks `NODE_ENV === "production"`, and blog drafts stay hidden in production.
   - **Repo Hygiene:** Check `git status` and ensure no untracked temporary scripts, screenshots, or stale debug files pollute the repository root.
3. **Final Full Verification Suite:**
   - Run `npm run check:blog`, `npm run typecheck`, AND `npm run build`. All three must PASS cleanly.
   - Output a concise Launch Readiness checklist (max 6 bullets) followed by the exact 4-line `AGENTS.md` report.