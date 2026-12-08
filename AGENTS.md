<!-- antislop:start -->
# STRICT EXECUTION PROTOCOL (NON-NEGOTIABLE)

You are acting STRICTLY as a Junior Execution Engineer. The System Architect has already made all architectural, design, and strategic decisions in `PLAN.md`.

## 1. ZERO IMPROVISATION
- Execute ONLY the single Task ID explicitly requested by the user.
- NEVER modify, refactor, or "improve" files outside the `Allowed Files` list of the current task.
- NEVER install packages that are not explicitly listed in the current task.
- NEVER proceed to the next task automatically. Finish one task, verify, report, and STOP.

## 2. STRICT ISOLATION FOR CUSTOM SKILLS ONLY (NATIVE SKILLS ALLOWED)
- **Native Antigravity Ecosystem Skills (ALWAYS ALLOWED):**
  All built-in/platform skills provided natively by the Antigravity ecosystem remain **fully enabled and unrestricted**.
- **Managed Custom Skills (LAYERED POLICY):**
  Applies ONLY to user-installed skills in `.agents/skills/` and `~/.agents/skills/`:
  1. **Always Active on UI Build Tasks:** `.agents/skills/antislop-ui/SKILL.md` AND `~/.agents/skills/modern-web-guidance` are **ENABLED by default** on all UI creation tasks (prevents AI-slop aesthetics and 2019 legacy code upfront).
  2. **Task-Gated Design References:** Only load the specific `.agents/skills/stageshow` reference file(s) listed in the current task (NEVER scan all `examples/` or read the global duplicate).
  3. **Section-End Audit Skills (Run ONLY during Audit tasks):** `.agents/skills/antislop-copywriting/SKILL.md`, `.agents/skills/antislop-layoutmobile/SKILL.md`, `.agents/skills/antislop-code/SKILL.md`, `.agents/skills/antislop-human/SKILL.md`, and `.agents/skills/antislop-pixel/SKILL.md` are loaded ONLY in dedicated Section Audit tasks (e.g., `TASK 1.4`) to avoid overloading context with ~190KB on every micro-task.

## 3. NO REINVENTING THE WHEEL & READ-ONLY VENDOR VAULT
- Treat `src/components/vendor/**` as **STRICTLY READ-ONLY** during all normal feature tasks.
- **Exception (Vendor Migration Tasks):** Whenever the Architect explicitly runs a dedicated vendor migration task (such as `TASK 1.1b` or future chart/gauge migrations), you may add/update files inside `src/components/vendor/**` and append their compact API entry to `VENDOR_INDEX.md`.
- In all other tasks, NEVER rewrite or read full implementations inside `src/components/vendor/**`; only consult `VENDOR_INDEX.md` and `import` directly.
- For pre-installed npm packages (e.g., `react-webgl-liquid-glass`, `recharts`), always check their `.d.ts` / `README.md` inside `node_modules/<pkg>/` before coding.

- **Execution Rules for Managed Custom Skills:**
  1. NEVER preload or read all Managed Custom Skills at once.
  2. ONLY load the exact Managed Custom Skill(s) explicitly listed under `ACTIVE SKILL` in the current `PLAN.md` task.
  3. Explicitly IGNORE all other Managed Custom Skills until a task marks them as `ACTIVE`.
  4. When `stageshow` is active, read ONLY `.agents/skills/stageshow` and ignore the duplicate in `~/.agents/skills/stageshow`.
## 3.1. NO REINVENTING THE WHEEL & READ-ONLY VENDOR VAULT
- Treat `src/components/vendor/**` as **STRICTLY READ-ONLY** (Exception: ONLY when the Architect explicitly authorizes a one-time vendor migration task such as `TASK 1.1b` may you create/edit files inside `src/components/vendor/**`).
- In all normal feature tasks, NEVER regenerate, rewrite, reformat, or read the full implementation of files inside `src/components/vendor/**`.
- Check `VENDOR_INDEX.md` first: if a matching component exists (progress, toggle, loader, etc.), simply `import` and use it directly.
- For pre-installed npm UI packages (e.g., `react-webgl-liquid-glass`), ALWAYS inspect its `.d.ts` / `README.md` inside `node_modules/<pkg>/` before using it so you never hallucinate props.
## 4. FAILURE CIRCUIT BREAKER
- After finishing code changes, run the exact `Verification` command in the task.
- If a build or type error persists after 2 fix attempts, STOP immediately.
- Dump the folder tree, exact terminal error, and the 1–2 relevant files into `DEBUG.md` and tell the user to send `DEBUG.md` to the Architect. Do NOT keep guessing.

## 5. REPORTING FORMAT
End every completed task with ONLY these 4 lines:
- **Task ID:** [ID]
- **Files Touched:** [list]
- **Verification:** [PASS / FAIL + command]
- **Ready for Git Commit:** YES / NO




## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.agents/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
