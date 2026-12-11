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

Execute ONLY **TASK 4.3: Bilingual Crypto Billing & Plan Upgrade UI (`/[locale]/dashboard/billing`)** from `PLAN.md`.

### SESSION & SKILL DIRECTIVES (STRICT)
- **antislop mode:** Explicit session override -> use **Mode 1: DURING** immediately without asking the mode question. Announce `antislop active: during (session override).` once before the first edit and omit it from the final 4-line report.
- **Active Managed Custom Skills ONLY:**
  1. `.agents/skills/antislop-ui/SKILL.md`
  2. `~/.agents/skills/modern-web-guidance`
  3. `.agents/skills/stageshow/references/craft.md`
- **Disabled Skills:** Do NOT load `antislop-copywriting`, `antislop-layoutmobile`, `antislop-code`, `antislop-pixel`, or any other `stageshow` files/examples.
- **Read-Only Vault & Packages:**
  - NEVER run `npm install`.
  - NEVER read or edit `src/components/vendor/**`. Consult ONLY `VENDOR_INDEX.md` for component props.
  - NEVER edit any file outside the `Allowed Scope` below.

### ALLOWED SCOPE (ONLY THESE 3 FILES)
1. **CREATE:** `src/app/[locale]/dashboard/billing/page.tsx`
2. **CREATE:** `src/components/dashboard/crypto-billing-panel.tsx`
3. **EDIT:** `src/lib/i18n.ts` (append `dashboard.billing` typed schema and natural FA/EN copy ONLY; do not rewrite unrelated sections)

### EXACT ARCHITECTURE & IMPLEMENTATION SPEC

#### 1. Server Page (`src/app/[locale]/dashboard/billing/page.tsx`)
- Follow the exact server pattern of `src/app/[locale]/dashboard/page.tsx`:
  - Validate `locale` with `isValidLocale(locale)` (call `notFound()` if invalid).
  - Export `generateMetadata` returning `{ title: dict.dashboard.billing.metaTitle }`.
  - Call `getCurrentUser()` from `@/lib/auth`; if null, `redirect(\`/${locale}/login\`)`.
  - Query ONLY the current user's crypto invoices directly from Prisma (do NOT call `getUserDashboardOverview`, to keep Neon queries minimal):
    ```ts
    const rawInvoices = await prisma.cryptoInvoice.findMany({
      where: { userId: currentUser.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    ```
  - Serialize with `serializeCryptoInvoice` from `@/lib/crypto-billing`.
  - Compute `usagePct = currentUser.tokenQuota > 0 ? Math.min(100, Math.round((currentUser.tokensUsed / currentUser.tokenQuota) * 100)) : 0`.
  - Compute `const allowWebhookSimulation = process.env.NODE_ENV !== "production";` on the server and pass it as a boolean prop.
  - Render `<DashboardShell locale={locale} dir={dir} dict={dict} user={{ name: currentUser.name, email: currentUser.email, role: currentUser.role, plan: currentUser.plan, usagePct }} activeTab="billing">` wrapping `<CryptoBillingPanel ... />`.

#### 2. Client Component (`src/components/dashboard/crypto-billing-panel.tsx` — `'use client'`)
Design Read (internalize): Operational dark billing workspace (`#09090b` canvas, `#121215` cards, `border-white/10`, single emerald/sky operational accents) matching `usage-overview.tsx` and `api-keys-panel.tsx`, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

Props passed from server page:
- `locale: Locale`
- `dir: Direction`
- `copy: Dictionary["dashboard"]["billing"]`
- `planNames: Dictionary["dashboard"]["shell"]["plans"]`
- `currentUser: { plan: string; tokenQuota: number; tokensUsed: number }`
- `initialInvoices: SerializedCryptoInvoice[]`
- `allowWebhookSimulation: boolean`

Implement these exact 4 interactive blocks:

**A. Active Plan & Quota Strip (Top Context)**
- Show user's live `plan` state (`currentPlan`, initialized from `currentUser.plan`), monthly `tokenQuota`, and `tokensUsed` formatted with `Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US")`.
- Note: Do NOT add decorative glowing dots or fake metrics.

**B. Plan & Stablecoin Checkout Builder**
- Two selectable billable plan cards matching `CRYPTO_PLAN_CONFIG` in `src/lib/crypto-billing.ts`:
  - `PRO`: `$49` / `5,000,000` tokens monthly quota.
  - `ENTERPRISE`: `$199` / `50,000,000` tokens monthly quota.
  - Mark the user's currently active plan with a functional status tag (never disable upgrading or generating a renewal invoice, just indicate current plan clearly).
- Asset/Network selector buttons (each `min-h-11`, `aria-pressed`):
  - `USDT` · `TRC-20` with inline Tether SVG (`width="20" height="20"`, `aria-hidden="true"` — reuse the exact SVG geometry from `src/components/home/hero-section.tsx`, do NOT edit `hero-section.tsx`).
  - `USDC` · `ERC-20` with inline USDC SVG (`width="20" height="20"`, `aria-hidden="true"` — reuse the exact SVG geometry from `src/components/home/hero-section.tsx`).
- Submit button (`min-h-11`, disabled while creating, `aria-busy={isCreating}`) calls:
  - `POST /api/billing/crypto/checkout` with JSON body `{ plan: selectedPlan, asset: selectedAsset, network: selectedAsset === "USDT" ? "TRC-20" : "ERC-20" }`.
  - Expect `201` with `{ invoice: SerializedCryptoInvoice }`.
  - On success: prepend `payload.invoice` to `invoices` state, set it as `activeInvoice`, show `toast.success(...)`, and call `router.refresh()`.
  - On failure: set inline `role="alert"` error message + `toast.error(...)`.

**C. Live Settlement Box (Active Invoice)**
- Initialize `activeInvoice` to the most recent `PENDING` invoice in `initialInvoices` (if any), otherwise `initialInvoices[0] ?? null`. Users can also click an inspect button on any row in the Invoice History table to load that invoice into the Settlement Box.
- If `activeInvoice` is null, render a clear empty state explaining how to generate an invoice above (satisfies R-27).
- When an `activeInvoice` is selected, render:
  1. **Settlement Stepper (`QuixProgress` from `@/components/vendor/quix`):**
     - `type="step-segments"`
     - `dir={dir}` (NEVER wrap `QuixProgress` in `dir="ltr"`)
     - `steps={copy.steps}` (exact 4 localized steps: Invoice Created, Awaiting Transfer, Signature Verified, Plan Active)
     - `current`: 0-indexed matching `features-bento.tsx` (`activeInvoice.status === "CONFIRMED" ? 3 : isSimulating ? 2 : 1`)
     - `color={activeInvoice.status === "CONFIRMED" ? "#10b981" : "#38bdf8"}`
     - `paused={prefersReducedMotion}` (detect via `window.matchMedia("(prefers-reduced-motion: reduce)")` in `useEffect`)
     - Container: `w-full min-w-0 overflow-x-auto`.
  2. **Invoice Details & Copy Controls:**
     - `invoiceCode`, exact payable amount (`$49` / `$199` + asset/network e.g. `49 USDT · TRC-20`), `depositAddress`, and (when `CONFIRMED`) `txHash`.
     - Wrap ALL technical strings (`invoiceCode`, `depositAddress`, `txHash`, asset/network, `$amount`) strictly in `<bdi dir="ltr" className="inline-block font-mono tabular-nums">` or `<code dir="ltr" className="font-mono ... select-all">`.
     - Real working Copy buttons (`min-h-11`, `aria-label`, clipboard + textarea fallback matching `api-keys-panel.tsx`, `aria-live="polite"` copied announcement) for both `depositAddress` and `invoiceCode`.
  3. **Dev-Only Signed Webhook Simulator (STRICTLY gated by `allowWebhookSimulation`):**
     - Render ONLY when `allowWebhookSimulation === true` AND `activeInvoice.status === "PENDING"`.
     - Clearly label it as a local development HMAC-SHA256 webhook test control (never pretend it is a real mainnet transaction).
     - Use `QuixToggle` from `@/components/vendor/quix` with exact controlled props:
       ```tsx
       <QuixToggle !="=" "CONFIRMED"} "PENDING"} activeInvoice.status ariaBusy="{isSimulating}" ariaLabel="{copy.simulateToggleAria}" checked="{isSimulating" color="#10b981" disabled="{isSimulating" onChange="{(nextChecked)" paused="{prefersReducedMotion}" size="{68}" type="arrow-swipe" ||> {
           if (nextChecked) void handleSimulateWebhook(activeInvoice);
         }}
       />
       ```
     - `handleSimulateWebhook`: calls `POST /api/billing/crypto/simulate` with `{ invoiceId: activeInvoice.id }`.
     - On `200` response (`{ ok: true, invoice, user? }`):
       - Update `activeInvoice` and matching item in `invoices` with `payload.invoice`.
       - If `payload.user` is present, update local `currentPlan` and `currentQuota` state immediately.
       - Show `toast.success(copy.simulateSuccess)` and call `router.refresh()` so `DashboardShell` refreshes live.
     - On failure: revert toggle state, show inline error + `toast.error(...)`.

**D. Responsive Invoice History Table**
- Match `src/components/admin/users-table.tsx` responsive table pattern:
  - Scroll container: `tabIndex={0}`, `role="region"`, `aria-labelledby={captionId}`, `aria-describedby={hintId}`, `min-w-0 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#09090b]`.
  - Mobile scroll hint (`sm:hidden`).
  - Columns: `invoiceCode`, `plan`, `amount`, `asset / network`, `status`, `date`, and an Inspect button (`min-h-11`) that selects that invoice in the Live Settlement Box (highlighting the active row).
  - Format dates with `Intl.DateTimeFormat(locale === "fa" ? "fa-IR-u-ca-persian" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })`.
  - Empty state row when `invoices.length === 0`.

#### 3. Strict RTL, Bidi & Anti-Slop Rules
- **ZERO em dashes (`—`)** anywhere in `src/lib/i18n.ts` or JSX (`R-02` Hard Gate). Never use `—` for empty placeholders or titles; use `:`, `,`, `·`, or explicit text.
- **NO `tracking-tight` / `tracking-wide` / `tracking-wider` or `font-mono` on Persian text:** conditionally apply `locale === "en" && "tracking-tight"` on headings so Persian letters never distort or detach.
- **Natural Persian copy:** Use clean product Persian (e.g., `صورتحساب رمزارزی`, `ارتقای پلن`, `صدور فاکتور`, `آدرس واریز`, `تاییدشده`, `در انتظار واریز`, `منقضی‌شده`, `آزمایش وب‌هوک امضاشده (محیط توسعه)`). No buzzwords (`AI Powered`, `Seamless`, `Revolutionary`, etc.).
- **Zero horizontal page overflow at `375px`** on both `/fa/dashboard/billing` and `/en/dashboard/billing`.

### VERIFICATION
Run BOTH commands and confirm zero errors:
1. `npm run typecheck`
2. `npm run build`

Stop immediately after verification and output ONLY the exact 4-line report specified in `AGENTS.md` §5.

Execute **TASK 4.4 (Step 1 — AUDIT ONLY, NO FILE EDITS)**: Phase 4 User Dashboard & Crypto Billing Anti-Slop, Modern Web, RTL/Bidi & Mobile Audit.

### SESSION & SKILL DIRECTIVES (STRICT)
- **antislop mode:** Explicit session override -> use **Mode 2 (AFTER)** immediately without asking the mode question. Because this step is strictly READ-ONLY, place `antislop active: after (session override).` ONLY at the very start of your final answer (never in progress messages).
- **Active Managed Custom Skills (LOAD ALL OF THESE):**
  1. `.agents/skills/antislop/SKILL.md` (Core filter & rules R-01..R-40)
  2. `.agents/skills/antislop-ui/SKILL.md`
  3. `.agents/skills/antislop-copywriting/SKILL.md`
  4. `.agents/skills/antislop-layoutmobile/SKILL.md`
  5. `.agents/skills/antislop-code/SKILL.md`
  6. `~/.agents/skills/modern-web-guidance` (Architect override: ENABLED for this audit)
- **Disabled Skills:** Do NOT load `stageshow`, `antislop-pixel`, or any global duplicate of `antislop*`.
- **STRICT READ-ONLY LOCK FOR STEP 1:**
  - Do NOT edit, create, or delete ANY file yet.
  - Do NOT run `npm install`.
  - Do NOT read or touch `src/components/vendor/**` (strictly read-only vault; consult `VENDOR_INDEX.md` only).

### AUDIT SCOPE (INSPECT ONLY THESE PHASE 4 FILES)
1. `src/app/[locale]/dashboard/page.tsx`
2. `src/app/[locale]/dashboard/billing/page.tsx`
3. `src/components/dashboard/dashboard-shell.tsx`
4. `src/components/dashboard/usage-overview.tsx`
5. `src/components/dashboard/api-keys-panel.tsx`
6. `src/components/dashboard/crypto-billing-panel.tsx`
7. `src/lib/i18n.ts` (ONLY the `dashboard` namespace in both `fa` and `en`)

### MANDATORY ARCHITECT REVIEW POINTS (MUST INSPECT & INCLUDE IN FINDINGS)
In addition to your full audit across all active skills, explicitly inspect and grade these known defects observed in live browser review (`/fa/dashboard` and `/fa/dashboard/billing`):

1. **AI-Slop KPI Icon Boxes & Header Eyebrow Badges (`R-04`, `R-09`, `R-14`, `R-20`):**
   - In `usage-overview.tsx`, the 3 identical KPI cards use rounded colored icon squares (including a blue square with the generic `Zap` lightning icon — textbook AI-slop signature).
   - In `dashboard-shell.tsx`, the row of pill/box badges stacked above `<h1>` (including the blue `فضای کاری API` badge) duplicates heading context (`R-09`).
   - Propose replacing these with clean typographic hierarchy / architectural dividers (no generic `Zap` icon boxes, no decorative eyebrow pill stack above `<h1>`).

2. **Endpoint Distribution Doughnut Chart Quality & Duplication (`usage-overview.tsx` — `R-05`, `R-20`, `R-25`, `C-3`):**
   - The `QuixChart` (`type="spend-doughnut"`) renders uneven, sharp/stepped slice edges where the primary arc meets adjacent arcs, creates a nested double-card layout, duplicates the chart title and legend right next to the custom list, and displays English numerals (`51%`) inside the canvas next to Persian numerals (`۵۱٪`).
   - Because `src/components/vendor/**` is READ-ONLY, propose replacing this specific `QuixChart` instance inside `usage-overview.tsx` with a crisp, single-surface responsive SVG (or `recharts`) donut with uniform ring thickness, clean slice separation (`padAngle`), smooth anti-aliased rendering, localized Persian/English digits, and one unified legend.

3. **Zero-Data / Empty States & Em Dash Violations (`R-02`, `R-27`):**
   - Check every em dash (`—`) in Phase 4 JSX and `i18n.ts` (including `usage-overview.tsx` sparkline fallback `—` and `fa.dashboard.keys.revealTitle`). Flag as **HIGH** (`R-02` Hard Gate).
   - Inspect zero-usage state on `/fa/dashboard`: the empty `LineChart` currently renders meaningless `0.5` / `1` axis ticks instead of a real empty state with a clear next action, and the Latency KPI card misaligns vertically when sparkline data is empty.

4. **Persian RTL, Typography & Bidi Hygiene (`R-03`, `R-06`, `modern-web-guidance`):**
   - Flag any `tracking-tight`, `tracking-wide`, `tracking-wider`, or `font-mono` applied to Persian text across all Phase 4 components (headings must apply `tracking-tight` conditionally for `locale === "en"` only).
   - Verify every mixed technical token (`USDT`, `USDC`, `TRC-20`, `ERC-20`, `invoiceCode`, `depositAddress`, `txHash`, `nx_live_...`, emails, `$49`, `$199`, API endpoint paths) is isolated in `<bdi dir="ltr">` or `<code dir="ltr">`.
   - Verify `QuixProgress` (`step-segments` / `half-arc`) and `QuixToggle` (`power-gradient` / `arrow-swipe`) respect `dir`, compact `size`, controlled `checked` + `onChange`, and `prefers-reduced-motion`.

5. **Visual Focal Point, Mobile `375px`, Accessibility & Copy (`R-03`, `R-15`, `R-16`, `R-25`, `R-26`, `R-32`, `R-39`, `modern-web-guidance`, `antislop-code`):**
   - Check competing solid white buttons between Navbar and `DashboardShell` active tab.
   - Check `crypto-billing-panel.tsx` and `billing/page.tsx` end-to-end for mobile overflow at `375px`, tap targets (`min-h-11`), keyboard focus rings, contrast, natural Persian copy, and `antislop-code` comment hygiene.

### REQUIRED OUTPUT FORMAT (STOP AFTER THIS LIST)
Output a single prioritized numbered findings list grouped by severity:
- **HIGH** (Hard Gate rules, broken RTL/Bidi, `R-02` em dashes, `R-27` missing states, `R-03` mobile overflow, `R-39` a11y)
- **MEDIUM** (Purpose-Gate / AI-slop visuals, KPI icon boxes, doughnut chart quality/duplication, focal point, `modern-web-guidance` upgrades)
- **LOW** (Quality Locks, micro-copy polish, code comments)

For each numbered item include ONLY:
`N. [HIGH|MEDIUM|LOW] (Rule ID / Skill) — path/to/file.tsx: concise 1-line defect + 1-line exact fix.`

Do NOT modify any files. End by asking which item numbers are approved to fix, and STOP.

Execute ONLY **TASK 4.4b: Zero-Latency Dashboard Tab Switching & Neon Query Deduplication**.

### SESSION & SKILL DIRECTIVES (STRICT)
- **Active Managed Custom Skills:** NONE (pure Next.js App Router architecture, React `cache`, Prisma query deduplication, and shared client workspace context).
- **Disabled Skills:** Do NOT load `antislop*`, `stageshow`, or `modern-web-guidance`.
- **Hard Rules:**
  - NEVER run `npm install`.
  - NEVER read or edit `src/components/vendor/**`.
  - Preserve ALL existing RTL/Bidi rules, zero em dashes (`—`), dark palette (`#09090b` / `#121215`), and accessibility attributes.
  - NEVER expose `passwordHash` or `keyHash` in context or client props.

### ALLOWED SCOPE (ONLY THESE FILES)
- **EDIT:** `src/lib/auth.ts`
- **EDIT:** `src/lib/crypto-billing.ts`
- **CREATE:** `src/components/dashboard/dashboard-workspace-context.tsx`
- **CREATE:** `src/app/[locale]/dashboard/layout.tsx`
- **CREATE:** `src/app/[locale]/dashboard/loading.tsx`
- **EDIT:** `src/components/dashboard/dashboard-shell.tsx`
- **EDIT:** `src/app/[locale]/dashboard/page.tsx`
- **EDIT:** `src/app/[locale]/dashboard/billing/page.tsx`
- **EDIT:** `src/components/dashboard/usage-overview.tsx`
- **EDIT:** `src/components/dashboard/api-keys-panel.tsx`
- **EDIT:** `src/components/dashboard/crypto-billing-panel.tsx`

### EXACT ARCHITECTURAL IMPLEMENTATION SPEC

#### 1. Deduplicate Per-Request Auth Lookup (`src/lib/auth.ts`)
- Import `{ cache } from "react"`.
- Wrap `getCurrentUser` with `cache(async (): Promise<SafeUser | null> => { ... })` so `src/app/[locale]/layout.tsx` and `src/app/[locale]/dashboard/layout.tsx` execute at most **ONE** `prisma.user.findUnique` per HTTP request.

#### 2. Single Round-Trip Workspace Loader (`src/lib/crypto-billing.ts`)
- Keep `getUserDashboardOverview(userId: string)` exported and fully backward-compatible for `GET /api/dashboard/overview`.
- Add and export `UserWorkspaceBundle` and `getUserWorkspaceBundle(user: SafeUser): Promise<UserWorkspaceBundle>`:
  - Do **NOT** query `prisma.user.findUnique` again (use the passed `user: SafeUser`).
  - Run **ONE** `Promise.all` with ONLY 3 parallel indexed queries:
    1. `prisma.usageLog.findMany({ where: { userId: user.id, createdAt: { gte: windowStart } }, select: { endpoint: true, tokens: true, latencyMs: true, createdAt: true }, orderBy: { createdAt: "asc" } })`
    2. `prisma.apiKey.findMany({ where: { userId: user.id }, select: SAFE_API_KEY_SELECT, orderBy: { createdAt: "desc" } })`
    3. `prisma.cryptoInvoice.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 25 })`
  - Compute `activeApiKeys` (`keys.filter((k) => k.isActive).length`) and `totalApiKeys` (`keys.length`) in memory instead of running 2 extra `prisma.apiKey.count` queries.
  - Reuse the exact same aggregation logic to return `{ overview: UserDashboardOverview, keys: SafeApiKeyRecord[], invoices: SerializedCryptoInvoice[] }`.

#### 3. Shared Workspace Context (`src/components/dashboard/dashboard-workspace-context.tsx` — `'use client'`)
- Export `DashboardWorkspaceProvider` and `useDashboardWorkspace()`.
- Props:
  - `initialOverview: UserDashboardOverview`
  - `initialKeys: SafeApiKeyRecord[]`
  - `initialInvoices: SerializedCryptoInvoice[]`
  - `allowWebhookSimulation: boolean`
  - `children: ReactNode`
- Maintain reactive client state for `userPlan` / `tokenQuota` / `tokensUsed`, `keys`, and `invoices`, syncing cleanly via `useEffect` whenever fresh server props arrive (e.g. after `router.refresh()`).
- Derive live `overview` in `useMemo` from `initialOverview`, live `keys` counts (`activeApiKeys`, `totalApiKeys`), live `userPlan` / `tokenQuota` / `usagePct`, and live `invoices` (`recentInvoices`), so ANY mutation in one tab is reflected instantaneously in the other tab AND in `DashboardShell` without waiting for a server round-trip.
- Expose clean updaters in context: `setKeys`, `setInvoices`, `applyPlanUpgrade(next: { plan: string; tokenQuota: number })`.

#### 4. Persistent Dashboard Layout (`src/app/[locale]/dashboard/layout.tsx` & `loading.tsx`)
- Create `src/app/[locale]/dashboard/layout.tsx` (Server Component):
  - Validate `locale` via `isValidLocale(locale)` (`notFound()` if invalid).
  - Call `getCurrentUser()` (hits `React.cache` -> 0 extra DB round-trip); if null, `redirect(\`/${locale}/login\`)`.
  - Call `getUserWorkspaceBundle(currentUser)` once.
  - Compute `const allowWebhookSimulation = process.env.NODE_ENV !== "production";`.
  - Render `<DashboardWorkspaceProvider ...><DashboardShell locale={locale} dir={dir} dict={dict}>{children}</DashboardShell></DashboardWorkspaceProvider>`.
- Create `src/app/[locale]/dashboard/loading.tsx`:
  - Lightweight dark skeleton (`#121215` cards with `border-white/10`, `motion-safe:animate-pulse`) matching the dashboard content area below `DashboardShell` so initial navigation never appears frozen.

#### 5. Persistent Client-Aware `DashboardShell` (`src/components/dashboard/dashboard-shell.tsx` — `'use client'`)
- Convert `DashboardShell` to `'use client'` so it lives inside `dashboard/layout.tsx`, stays mounted across tab switches, and detects the active tab instantaneously via `usePathname()`:
  - `isBilling = pathname === \`/${locale}/dashboard/billing\` || pathname.startsWith(\`/${locale}/dashboard/billing/\`)`.
  - Read live `overview.user` (name, email, role, plan, usagePct) from `useDashboardWorkspace()`.
  - Add `prefetch={true}` on BOTH tab `<Link>` components (`/${locale}/dashboard` and `/${locale}/dashboard/billing`).
  - Keep an optimistic `pendingTab` state (`"overview" | "billing" | null`) set on tab click and cleared in `useEffect` when `pathname` changes, so the active tab visual highlight responds in 0ms.
  - Preserve the exact refined header styling from TASK 4.4 (no eyebrow pills, clean metadata row below subtitle, segmented dark tab rail).

#### 6. Zero-DB Leaf Pages (`src/app/[locale]/dashboard/page.tsx` & `src/app/[locale]/dashboard/billing/page.tsx`)
- Both leaf pages must remain lightweight Server Components that:
  - Export `generateMetadata` (using synchronous `getDictionary(locale)` — zero DB calls).
  - Validate `locale` (`isValidLocale`), read `dict` and `dir`, and render ONLY their tab components WITHOUT calling `getCurrentUser()`, WITHOUT querying Prisma, and WITHOUT wrapping in `<DashboardShell>` (because `dashboard/layout.tsx` already handles auth, single data load, provider, and shell!).
  - Result: switching between `/[locale]/dashboard` and `/[locale]/dashboard/billing` triggers **ZERO database queries** and switches instantaneously!

#### 7. Wire Tab Components to Shared Context + Micro-Fix
- **`usage-overview.tsx`:** Read `overview` from `useDashboardWorkspace()` (no `overview` prop needed). **Micro-fix:** Format the top percentage badge on the first KPI card (`توکن مصرف‌شده`) using `numberFormatter.format(overview.summary.usagePct)` + `percentSymbol` (`۳۷٪` in `fa`, `37%` in `en`) instead of raw English `37%` so all 3 KPI cards have consistent Persian digits.
- **`api-keys-panel.tsx`:** Read `keys` and `setKeys` from `useDashboardWorkspace()` (no `initialKeys` prop needed). Keep `router.refresh()` after mutations to sync the server layout in the background.
- **`crypto-billing-panel.tsx`:** Read `overview.user`, `invoices`, `setInvoices`, `applyPlanUpgrade`, and `allowWebhookSimulation` from `useDashboardWorkspace()` (keep `locale`, `dir`, `copy`, `planNames` props). On webhook simulation or checkout success, update context state immediately AND call `router.refresh()` in the background.

### VERIFICATION
Run BOTH commands and confirm zero TypeScript or build errors:
1. `npm run typecheck`
2. `npm run build`

Stop after verification and output ONLY the exact 4-line report specified in `AGENTS.md` §5.
Execute ONLY **TASK 5.1: Bilingual Markdown Blog Content Layer, Heading/TOC Extractor & `PLAN.md` Phase 5 Sync**.

### SESSION & SKILL DIRECTIVES (STRICT)
- **Active Managed Custom Skills:** NONE (pure TypeScript content layer, Markdown utilities, and `PLAN.md` update — NO UI components or pages in this task).
- **Disabled Skills:** Do NOT load `antislop*`, `stageshow`, or `modern-web-guidance`.
- **Hard Rules:**
  - NEVER run `npm install` (do NOT import `gray-matter` or any uninstalled package).
  - NEVER read or edit `src/components/vendor/**`.
  - NEVER edit any file outside the `Allowed Scope` below.
  - **Strict Copy Hygiene (Even in Content Modules):** ZERO em dashes (`—`) anywhere in Persian or English prose, titles, excerpts, or comments (`R-02`). Use `:`, `؛`, `,`, `.`, or parentheses `()`. ZERO AI buzzwords ("AI Powered", "Revolutionary", "Seamless", "Next Generation", "Cutting Edge") and ZERO fabricated customer/performance claims (`R-16`, `R-17`, `R-36`).

### ALLOWED SCOPE (ONLY THESE 6 FILES)
1. **EDIT:** `PLAN.md` (append Phase 5 tasks `TASK 5.1`, `TASK 5.2`, `TASK 5.3`, `TASK 5.4` at the bottom without modifying or deleting Phases 0–4)
2. **CREATE:** `src/content/blog/hmac-crypto-webhooks.ts`
3. **CREATE:** `src/content/blog/rtl-bidi-engineering.ts`
4. **CREATE:** `src/content/blog/scoped-api-keys-security.ts`
5. **CREATE:** `src/content/blog/zero-latency-app-router-neon.ts`
6. **CREATE:** `src/lib/blog.ts`

### EXACT ARCHITECTURE & IMPLEMENTATION SPEC

#### 1. Update `PLAN.md`
Append a concise `## Phase 5: Bilingual Technical Markdown Blog` section documenting:
- `TASK 5.1`: Content modules (`src/content/blog/*.ts`) + `src/lib/blog.ts` (pure TS Markdown store, zero `fs`/Serverless `ENOENT` risk, Unicode-safe TOC heading extractor).
- `TASK 5.2`: Editorial Blog Index UI (`/[locale]/blog`) with asymmetric featured editorial block, architectural linear index list, live category filter & instant search (`antislop-ui` Mode 1 + `modern-web-guidance` + `stageshow/references/craft.md`).
- `TASK 5.3`: Editorial Article Reader UI (`/[locale]/blog/[slug]`) using `react-markdown`, `remark-gfm`, `rehype-sanitize`, `max-w-[68ch]` reading column, sticky TOC, reading progress bar, and LTR copyable code blocks.
- `TASK 5.4`: Phase 5 Anti-Slop, Copywriting, RTL/Bidi & Mobile Audit (Fresh chat, Mode 2 AFTER).

#### 2. Bilingual Technical Articles (`src/content/blog/*.ts`)
Why TypeScript modules containing raw Markdown strings: `[locale]/layout.tsx` reads session cookies, making child routes dynamic on Vercel Serverless. Bundled TS modules avoid runtime `fs.readFileSync` `ENOENT` issues and require zero extra packages while preserving 100% genuine Markdown parsed by `react-markdown` + `remark-gfm` + `rehype-sanitize` in `TASK 5.3`.

Each of the 4 files must export a typed `BilingualBlogSource` object with:
- `slug` (URL-safe kebab-case string matching the filename)
- `publishedAt` (ISO date string: `2026-12-08`, `2026-11-29`, `2026-11-18`, `2026-11-04`)
- `updatedAt?` (optional ISO date)
- `category`: one of `"architecture" | "security" | "frontend" | "billing"`
- `featured?: boolean` (set `true` ONLY on `hmac-crypto-webhooks`)
- `author`: `{ name: string; role: { fa: string; en: string } }` (use honest NexusAI engineering roles like `"تیم مهندسی نکسوس ای‌آی"` / `"NexusAI Engineering"`, NEVER fictional personas like "Sarah Chen")
- `locales`: `{ fa: LocalizedPostContent; en: LocalizedPostContent }` where `LocalizedPostContent` has:
  - `title: string`
  - `excerpt: string` (1–2 concrete sentences, no fluff)
  - `tags: readonly string[]` (2–3 concrete technical tags)
  - `bodyMarkdown: string` (genuine, deep, grounded technical Markdown based on real NexusAI engineering patterns — 350 to 550 words per language)

**Mandatory Markdown richness in EVERY article (both `fa` and `en`):**
- At least 3 level-2 headings (`## ...`) and 1–2 level-3 headings (`### ...`) — NEVER include `# H1` inside `bodyMarkdown` (the page template renders the single `<h1>`).
- At least one GFM Markdown table (`| ... | ... |`) with real engineering comparison data (not fake benchmark claims).
- At least one fenced code block with a language identifier (e.g., ```` ```ts ````, ```` ```http ````, ```` ```css ````, ```` ```sql ````).
- At least one Markdown blockquote (`> ...`) highlighting an architectural constraint or security invariant.
- Natural, idiomatic Iranian engineering Persian for `fa` (NO robotic translations like "استقرار لبه" or "استنتاج هوشمند").

**Exact 4 Article Topics (grounded in NexusAI's real codebase):**
1. `hmac-crypto-webhooks` (`category: "billing"`, `featured: true`, `publishedAt: "2026-12-08"`): Designing idempotent USDT (TRC-20) and USDC (ERC-20) settlement webhooks with raw-body `HMAC-SHA256`, `crypto.timingSafeEqual`, and atomic `prisma.$transaction` guards.
2. `rtl-bidi-engineering` (`category: "frontend"`, `publishedAt: "2026-11-29"`): Building a true bilingual FA/EN interface in Next.js App Router and Tailwind CSS v4 using logical properties (`ps-`, `pe-`, `start-`), `<bdi dir="ltr">` isolation for technical tokens, and avoiding `tracking-tight` distortion on `Vazirmatn`.
3. `scoped-api-keys-security` (`category: "security"`, `publishedAt: "2026-11-18"`): Implementing one-time reveal API keys (`nx_live_...`) with 256-bit `crypto.randomBytes`, SHA-256 hashing at rest, `INFERENCE`/`AUDIT`/`READ_ONLY` scopes, and ownership-scoped `userId` queries against IDOR.
4. `zero-latency-app-router-neon` (`category: "architecture"`, `publishedAt: "2026-11-04"`): Eliminating multi-second tab switching delays in Next.js App Router + Neon Serverless PostgreSQL via `React.cache`, persistent nested layouts, parallel `Promise.all` bundling, and shared client workspace context.

#### 3. Blog Data & Markdown Heading Engine (`src/lib/blog.ts`)
Export clean, strictly typed structures and pure functions:
- Types:
  - `BlogCategory = "architecture" | "security" | "frontend" | "billing"`
  - `BLOG_CATEGORIES = ["architecture", "security", "frontend", "billing"] as const`
  - `BlogHeading = { id: string; text: string; level: 2 | 3 }`
  - `BlogPostSummary = { slug: string; publishedAt: string; updatedAt?: string; category: BlogCategory; featured: boolean; authorName: string; authorRole: string; title: string; excerpt: string; tags: readonly string[]; readingTimeMinutes: number }`
  - `BlogPost = BlogPostSummary & { bodyMarkdown: string; headings: BlogHeading[] }`
- Functions:
  1. `slugifyHeading(text: string): string`:
     - MUST preserve Unicode letters and digits (including Persian/Arabic characters) using `/[^\p{L}\p{N}\s-]/gu`, lowercasing Latin chars, collapsing spaces/hyphens into `-`, and trimming edges. If the result is empty, return `"section"`.
     - Provide a deterministic deduplicator helper `createHeadingIdResolver()` that returns `(text: string) => string`, appending `-2`, `-3`, etc. if duplicate headings appear. This exact resolver will be shared by `extractMarkdownHeadings` AND the Markdown heading renderer in `TASK 5.3` so anchor links NEVER mismatch!
  2. `extractMarkdownHeadings(markdown: string): BlogHeading[]`:
     - Ignore lines inside fenced code blocks (```` ``` ```` or `~~~`) so `#` comments in bash/python/yaml snippets are NEVER extracted as headings.
     - Extract `##` (`level: 2`) and `###` (`level: 3`) headings, strip inline Markdown formatting (backticks, `**`, `*`, links `[label](url)` -> `label`), and assign IDs via `createHeadingIdResolver()`.
  3. `estimateReadingTime(markdown: string): number`:
     - Strip code fences and Markdown symbols, count words, divide by `200`, return `Math.max(1, Math.ceil(words / 200))`.
  4. `getBlogPosts(locale: Locale): BlogPostSummary[]` (sorted newest first by `publishedAt`).
  5. `getBlogPostBySlug(locale: Locale, slug: string): BlogPost | null`.
  6. `getAllBlogSlugs(): string[]`.
  7. `getAdjacentPosts(locale: Locale, slug: string): { prev: BlogPostSummary | null; next: BlogPostSummary | null }`.

### VERIFICATION
Run BOTH commands and confirm zero errors:
1. `npm run typecheck`
2. `npm run build`

Stop after verification and output ONLY the exact 4-line report specified in `AGENTS.md` §5.