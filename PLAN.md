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

## TASK 4.3: Bilingual Crypto Billing & Plan Upgrade UI (`/[locale]/dashboard/billing`)

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md` (Mode 1: DURING), `~/.agents/skills/modern-web-guidance`, `.agents/skills/stageshow/references/craft.md`
> - **DISABLED SKILLS:** `antislop-copywriting`, `antislop-pixel`, global `stageshow`

### Allowed Scope
- CREATE: `src/components/dashboard/crypto-billing-panel.tsx`, `src/app/[locale]/dashboard/billing/page.tsx`
- EDIT: `src/lib/i18n.ts` (add natural Persian & English crypto checkout copy)

### Exact Instructions
1. **Server Page (`src/app/[locale]/dashboard/billing/page.tsx`):** Verify `getCurrentUser()`, fetch user's active plan, quota, and `CryptoInvoice` history, and pass to `CryptoBillingPanel` inside `DashboardShell`.
2. **Crypto Checkout Flow (`crypto-billing-panel.tsx` — `'use client'`):**
   - Plan cards (`PRO` $49 / `ENTERPRISE` $199) + asset/network selector (`USDT · TRC-20` / `USDC · ERC-20`) with crisp Tether/USDC SVGs (referencing `.agents/skills/stageshow/kit/brands/` SVGs with explicit `width`/`height`).
   - Creating an invoice calls `POST /api/billing/crypto/checkout`, opens the live settlement box showing:
     * Deposit address & invoice code (`dir="ltr"` + `font-mono` + Copy button).
     * `QuixProgress` (`type="step-segments"`, `dir={dir}`, localized steps: Invoice Created -> Awaiting Transfer -> Signature Verified -> Plan Active).
     * In non-production (`process.env.NODE_ENV !== "production"`), render a clearly labeled Dev Webhook Test action using `QuixToggle` (`type="arrow-swipe"`) that triggers `POST /api/billing/crypto/simulate` to test real HMAC webhook settlement and watch the plan & progress bar upgrade live!
   - Responsive Invoice History table (`invoiceCode`, `plan`, `amount`, `asset/network`, `status`, `date`) with zero horizontal overflow at `375px`.

### Hard Rules
- NEVER run `npm install`. NEVER read or edit `src/components/vendor/**`.

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.

---

## TASK 4.4: Phase 4 User Dashboard & Billing Anti-Slop, RTL/Bidi & Mobile Audit

> 🚦 **MANAGED CUSTOM SKILL GATE:**
> - **ACTIVE SKILLS:** `.agents/skills/antislop-ui/SKILL.md`, `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`
> - **DISABLED SKILLS:** `stageshow`, `antislop-pixel`
> - **SKILL TRANSITION:** Start a FRESH chat. Automatically use **Mode 2 (AFTER)** — output prioritized numbered findings list for Phase 4 files ONLY, and wait for user approval before editing.

### Allowed Scope
- EDIT ONLY (after user approval): `src/components/dashboard/**`, `src/app/[locale]/dashboard/**`, `src/lib/i18n.ts`

### Verification
- Run `npm run typecheck` AND `npm run build`. Both must PASS.