# Terminal Console Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the page from scratch as a tabbed, 100dvh terminal console with a bootloader gate and a Three.js dot-matrix MM hero — real CV content, sharp corners, monospace, amber phosphor.

**Architecture:** `src/lib/content.ts` holds the CV data verbatim; six tab-panel components render it; `TerminalShell` owns tab state (hash + keyboard `1`–`6`, real tablist semantics), the 100dvh bezel layout, status bar, GSAP tab transitions, and composes `Bootloader` + `ThreeMmHero` + panels. `page.tsx` becomes a thin composition. `three` is the only new dependency; GSAP is kept for tab transitions and in-panel fills only.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v3, lucide-react, GSAP, three.

**Spec:** `docs/superpowers/specs/2026-12-28-terminal-console-revamp-design.md`

## Global Constraints

- Branch: `experiment/terminal-skeuomorphism` only. No merge to `master`, no deploy, never stage `.gitignore`, `.agents/`, `.serena/`, dev-server logs, `skills-lock.json`.
- Content identical: all data/copy/links/CTAs/PDFs from current `src/app/page.tsx` move verbatim into `src/lib/content.ts` and the tab panels. GitHub URLs are already `github.com/mmarreir` (commit `7082c40`) — keep them. No invented content, projects, titles, metrics, or proficiency ratings.
- Visual language: `border-radius: 0` everywhere (no `rounded-*` classes, `--radius: 0`); monospace stack for ALL text; bracketed labels (`[01]`, `[1] SUMMARY`); 1px amber borders; amber accent `38 100% 62%` on near-black (hue 38); green only for `SYS: ONLINE` / `[OK]` status; body text ≥4.5:1.
- Shell: fixed 100dvh console — bezel, tab bar, status bar fixed; only the active panel scrolls internally. Tabs: `[1] SUMMARY #summary`, `[2] EXPERIENCE #experience`, `[3] SKILLS #skills`, `[4] EDUCATION #education`, `[5] CERTS #certs`, `[6] PROJECTS #projects`. One panel at a time. Real tablist semantics (roving tabindex, arrows/Home/End while focused, `aria-selected`, `role="tabpanel"`); `1`–`6` global except with modifiers or in input/textarea/select; hash read on mount (invalid/missing → SUMMARY), `history.pushState` on switch; first bootloader keydown must not also fire a `1`–`6` switch.
- Bootloader: client-only overlay (no-JS sees the shell), exactly `INITIALIZING MARCELO_OS…` and `LOADING AI_CLI_MODULES… [OK]`, ~160ms/line, 4s auto-dismiss from mount, every load, any key or click enters; reduced-motion shows `[ > ENTER PORTFOLIO ]` immediately, no typing.
- Three.js hero: one fixed canvas behind the shell, SUMMARY only, large anchor behind a translucent SUMMARY panel. Instanced low-poly spheres, each set `MM_DOTS` cell subdivided 3×3, amber emissive-ish. Idle sine rotation ±0.25 rad, pointer target ±0.35 rad, lerp 0.06. DPR ≤ 2. Pause when not SUMMARY or `document.hidden` (`visibilitychange`). Reduced motion → one static render. WebGL failure → `DotMatrixMM` fallback.
- Skills: uniform full presence bar (10 segments, all full, `skills` array order), GSAP fill 0.24s on SKILLS mount, `aria-hidden` decorative. `CoreSkillsAutoLink` keeps links/hover fill, restyled square.
- Motion: GSAP tab transitions ease-out <300ms; no content hidden in CSS waiting for JS; `prefers-reduced-motion` disables all animation. Preserve `.video-stable` on iframes, first Tlantic `<details>` open, `next/image` priority avatar, lazy iframes. Drop decorative lucide icons for `[01]` labels; keep `ArrowUpRight`/`Download`/`ChevronDown`.
- Status bar: `SYS: ONLINE`, local 24h `HH:MM:SS` clock (1s interval), `HOST: meet-marcelo.vercel.app` and `KEYBOARD NAV: 1-6` hidden under `sm`, clock always shown. Repo/footer links live in tab 6.
- Verification: no test framework — every task ends with `npm run lint` + `npm run build`. Before coding client components, check `node_modules/next/dist/docs/` for Next 16 client-boundary guidance.

## Review Focus

1. **Bootloader trap:** if JS is disabled, slow, or the user presses `1` during boot, the shell must still be reachable and the key must not double-fire a tab switch.
2. **WebGL failure / low-end GPU:** canvas failure must fall back to the flat `DotMatrixMM` without breaking SUMMARY layout; DPR cap and tab-hidden pause keep it cheap.
3. **Deep links + back button:** loading `#certs` must open CERTS; browser back must restore the previous tab (pushState, not replaceState-only hacks).
4. **Long panels on mobile:** internal panel scroll must not fight the fixed status bar; tab bar scrolls horizontally at 390px; CTAs keep ≥44px targets.
5. **Reduced motion:** no typing, no 3D motion (single static render), no tab-transition animation, `scroll-behavior: auto`.

## Execution with two subagents

Use **at most two subagents at any time**. Independent lanes run in parallel; convergence and audit are single subagents.

- **Lane A — Content + panels (Subagent 1):** Task 1 → Task 4. Owns `src/lib/content.ts`, `src/app/globals.css`, `package.json`/`package-lock.json` (three install), `src/components/tabs/*.tsx`, `src/components/core-skills-auto-link.tsx` (square restyle only). Task 4 depends on Task 1's data exports.
- **Lane B — Hero + bootloader (Subagent 2, parallel):** Task 2 → Task 3. Owns `src/components/three-mm-hero.tsx` and `src/components/bootloader.tsx` only. Both depend only on already-committed `src/lib/mm-grid.ts` and `src/components/dot-matrix-mm.tsx`. If `three` is not yet installed when Task 2 starts, Lane B runs `npm install three` itself (idempotent with Lane A).
- **Convergence (one subagent, after both lanes):** Task 5 — `src/components/terminal-shell.tsx`, rewiring `src/app/page.tsx`, deleting `src/components/terminal-scene.tsx`. The only task allowed to touch `page.tsx`.
- **Audit (second subagent, after convergence):** Task 6 — independent web-design-guidelines + impeccable audit; fixes only real defects in `src/`.

Each lane commits its own tasks by path. If a build fails because the other lane is mid-edit, re-run once — do not fix the other lane's files.

---

### Task 1: Extract content verbatim, sharp/mono CSS foundation, install three

**Files:**
- Create: `src/lib/content.ts`
- Modify: `src/app/globals.css`, `package.json`, `package-lock.json` (via `npm install three`)

**Interfaces:**
- Produces (typed, verbatim values from current `page.tsx`): `export const impact`, `export const experience`, `export const tlanticJourney`, `export const currentExperience`, `export const otherExperience`, `export const skills`, `export const publication`, `export const certifications`, `export const featuredCertifications`, `export const otherCertifications`. Data only — no icon imports (Summary tab maps impact icons itself).
- Produces CSS: `--radius: 0`, mono body font, square `.panel`, `.bezel` / `.vignette`, kept `.scanlines` / `.dot-grid` / `.mm-dot`, reduced-motion block extended. No `rounded-*` utilities are added anywhere.

- [ ] **Step 1: Install three**

Run: `npm install three`
Expected: `package.json` gains `three` (and add `@types/three` as a devDependency if the build requires it for TypeScript).

- [ ] **Step 2: Create `src/lib/content.ts`**

Move the ten data blocks from `src/app/page.tsx` verbatim (same values, order, URLs, `mmarreir` GitHub links, credential IDs, dates). No icons. Keep the same derivation logic (`tlanticJourney`, `currentExperience`, `otherExperience`, `featuredCertifications`, `otherCertifications`).

- [ ] **Step 3: Rewrite the foundation of `src/app/globals.css`**

Set `--radius: 0`; body font-family to the mono stack (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace`); `.panel` square (no radius), translucent background `hsl(var(--card) / 0.72)` so the 3D hero shows through on SUMMARY, 1px border, inset highlight; add `.bezel` (outer dark frame, inset shadow, 1px border) and `.vignette` (radial darkening, pointer-events none). Keep amber tokens, `.mono` (now redundant but harmless), `.scanlines`, `.dot-grid`, `.mm-dot`, `.skill-chip-progress`, `.animate-edu-border-fill`, `.video-stable`, global `:focus-visible` and reduced-motion block (add `scroll-behavior: auto`). Delete any remaining rounded/pulse utilities from v1 if present. Do not touch `page.tsx` — it is rewired in Task 5 (build may warn on nothing; unknown classes are inert).

- [ ] **Step 4: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass. Grep `src/lib/content.ts` for `MarcelodeFreitas` — expect no matches.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/lib/content.ts src/app/globals.css
git commit -m "Extract content verbatim and lay sharp mono CSS foundation"
```

### Task 2: Three.js dot-matrix MM hero

**Files:**
- Create: `src/components/three-mm-hero.tsx`

**Interfaces:**
- Consumes: `MM_DOTS`, `MM_COLS`, `MM_ROWS` from `src/lib/mm-grid.ts`; `DotMatrixMM` for the fallback.
- Produces: `export function ThreeMmHero({ active }: { active: boolean })` — client component rendering a fixed, full-viewport `<canvas aria-hidden>` (pointer-events none) behind the shell. `active` is true only on SUMMARY; the animation loop pauses when `active` is false or the document is hidden.

- [ ] **Step 1: Create `src/components/three-mm-hero.tsx`**

`"use client"`. On mount: try `new WebGLRenderer` — on any failure, render `<DotMatrixMM />` centered instead and stop. Build one `InstancedMesh` of low-poly spheres (`SphereGeometry(0.06, 8, 8)`, amber emissive-ish `MeshStandardMaterial` + a dim ambient + point light): for each `MM_DOTS` cell, emit a 3×3 sub-grid of instances (offsets −0.22, 0, +0.22 in both axes, skipping nothing — 34 × 9 = 306 instances), x mapped from `col`, y from `MM_ROWS - 1 - row`. Center the group, DPR `Math.min(window.devicePixelRatio, 2)`. Animate: idle rotation `sin(t) * 0.25` on y; pointer target ±0.35 rad from `pointermove` on `window`, lerped by 0.06 per frame; pause loop when `!active` or `document.hidden` (listen to `visibilitychange`); reduced-motion → render exactly one frame, no loop, no pointer handler. Resize handler updates camera/renderer. Full cleanup on unmount (cancel rAF, remove listeners, dispose renderer/geometry/material).

- [ ] **Step 2: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass (component unimported until Task 5).

- [ ] **Step 3: Commit**

```bash
git add src/components/three-mm-hero.tsx
git commit -m "Add Three.js dot-matrix MM hero"
```

### Task 3: Bootloader gate

**Files:**
- Create: `src/components/bootloader.tsx`

**Interfaces:**
- Consumes: `DotMatrixMM` from `src/components/dot-matrix-mm.tsx`.
- Produces: `export function Bootloader({ onEnter }: { onEnter: () => void })` — client component, full-screen fixed overlay (CRT bezel frame, scanlines, vignette, large `DotMatrixMM`, boot lines, `[ > ENTER PORTFOLIO ]` button, `PRESS ANY KEY OR CLICK TO ENTER`). Calls `onEnter` exactly once on keydown, click, button activation, or the 4s auto-dismiss timer. Reduced-motion: render the ENTER state immediately, no typing, timer still applies.

- [ ] **Step 1: Create `src/components/bootloader.tsx`**

`"use client"`. Typing: reveal `INITIALIZING MARCELO_OS…` then `LOADING AI_CLI_MODULES… [OK]` at ~160ms/line (interval); ENTER button appears after both lines. Global `keydown` and overlay `click` handlers call a guarded `enter()` that clears the timer/listeners and invokes `onEnter` once. `setTimeout(..., 4000)` auto-dismiss. Mark the overlay `aria-hidden={false}` with the button labelled `Enter portfolio`; do not render any content behind it that traps focus — it is the only interactive element while mounted. Shell renders this only client-side (mount state), so no-JS sees the shell directly.

- [ ] **Step 2: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass.

- [ ] **Step 3: Commit**

```bash
git add src/components/bootloader.tsx
git commit -m "Add CRT bootloader gate"
```

### Task 4: Six tab panels from verbatim content

**Files:**
- Create: `src/components/tabs/summary-tab.tsx`, `experience-tab.tsx`, `skills-tab.tsx`, `education-tab.tsx`, `certs-tab.tsx`, `projects-tab.tsx`
- Modify: `src/components/core-skills-auto-link.tsx` (square restyle only)

**Interfaces:**
- Consumes: all exports from `src/lib/content.ts` (Task 1).
- Produces: `export function SummaryTab()`, `ExperienceTab()`, `SkillsTab()`, `EducationTab()`, `CertsTab()`, `ProjectsTab()` — server components (no `"use client"` except where GSAP fill is needed; SKILLS may be a small client wrapper for the 0.24s presence-bar fill). All panels use `[01]`-style bracket labels, square `.panel`, mono text, no decorative lucide icons (keep `ArrowUpRight`/`Download`/`ChevronDown`).

- [ ] **Step 1: SummaryTab**

Name, title, skill line, bio, Braga/Remote/relocation chips, LinkedIn / GitHub (`mmarreir`) / Download CV CTAs (≥44px), priority `next/image` avatar, Impact Snapshot as three bracket panels with the original lucide icons mapped locally (Layers/Wrench/Network).

- [ ] **Step 2: ExperienceTab**

Current role panel, Tlantic journey timeline with `<details>` (first open, as today), other experience panels.

- [ ] **Step 3: SkillsTab + presence bars**

`CoreSkillsAutoLink` restyled square (`rounded-none`, square progress overlay). Above/beside each skill: a uniform 10-segment presence bar, all filled, `aria-hidden`, GSAP fill 0.24s on mount (skip under reduced motion).

- [ ] **Step 4: EducationTab, CertsTab, ProjectsTab**

Education: EEUM image, presentation/thesis PDFs, `mmarreir/fmdeploy` repo. Certs: featured Anthropic + other, credential `<details>`. Projects: publication panel + Bambu Lab A1 panel with lazy YouTube embed (`.video-stable`) and repo links (`mmarreir/meet-marcelo`).

- [ ] **Step 5: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass. Spot-check: `git grep -n "MarcelodeFreitas" src/` returns nothing; no `rounded-` in the new tab files.

- [ ] **Step 6: Commit**

```bash
git add src/components/tabs/ src/components/core-skills-auto-link.tsx
git commit -m "Build six terminal tab panels from verbatim content"
```

### Task 5: TerminalShell, page rewire, remove TerminalScene

**Files:**
- Create: `src/components/terminal-shell.tsx`
- Modify: `src/app/page.tsx` (thin composition: `<TerminalShell />` only, plus metadata stays in `layout.tsx`)
- Delete: `src/components/terminal-scene.tsx`

**Interfaces:**
- Consumes: `Bootloader` (Task 3), `ThreeMmHero` (Task 2), the six tab components (Task 4).
- Produces: `export function TerminalShell()` — client component. Tab list constant: `[{ id: "summary", label: "SUMMARY" }, { id: "experience", label: "EXPERIENCE" }, { id: "skills", label: "SKILLS" }, { id: "education", label: "EDUCATION" }, { id: "certs", label: "CERTS" }, { id: "projects", label: "PROJECTS" }]` with `href="#<id>"`.

- [ ] **Step 1: Create `src/components/terminal-shell.tsx`**

`"use client"`. State: `booted` (false until Bootloader `onEnter`), `activeTab` (from `location.hash` on mount, invalid/missing → `summary`). Layout: outer `.bezel` 100dvh flex column; header row (small `DotMatrixMM` + `MARCELO // SOFTWARE ENGINEER`); `role="tablist"` tab bar (scrollable horizontally, roving tabindex, arrows/Home/End, `aria-selected`, `[n] LABEL`); main panel area `flex-1 overflow-y-auto` rendering only the active tab inside a translucent `.panel` (so the 3D MM shows through on SUMMARY); status bar footer (`SYS: ONLINE` green, `HOST: meet-marcelo.vercel.app`, `KEYBOARD NAV: 1-6`, live `HH:MM:SS` clock via 1s interval, HOST/NAV hidden under `sm`). Render `<ThreeMmHero active={booted && activeTab === "summary"} />` behind everything and `<Bootloader onEnter={...} />` until booted. Global `keydown` for `1`–`6` (skip modifiers, inputs, and while bootloader is up). Switch: `history.pushState` + GSAP `fromTo` opacity/y (0.24s, `power2.out`, skipped under reduced motion). Skip-to-content link to the panel region.

- [ ] **Step 2: Rewire `page.tsx` and delete `terminal-scene.tsx`**

`page.tsx` becomes: import `TerminalShell`, render `<TerminalShell />` (keep the component default export name `Page`). `git rm src/components/terminal-scene.tsx`.

- [ ] **Step 3: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass. `git diff master --stat` shows no data values changed (content moved verbatim). Start `npm run dev` and manually check: boot → ENTER, tabs `1`–`6`, hash load `#certs`, back button, panel scroll, 390px tab bar.

- [ ] **Step 4: Commit**

```bash
git add src/components/terminal-shell.tsx src/app/page.tsx
git rm src/components/terminal-scene.tsx
git commit -m "Wire terminal shell and remove TerminalScene"
```

### Task 6: Audit and sign-off preview

**Files:** only `src/` files if a real defect is found.

- [ ] **Step 1: Run the review skills**

Using `web-design-guidelines` then `impeccable` (audit + polish) over the shell, panels, bootloader, and hero. Fix accessibility/motion defects (focus, contrast, ≥44px targets, no keyboard-triggered animation, reduced-motion correctness, no-JS reachability, WebGL-failure fallback).

- [ ] **Step 2: Verify**

Run: `npm run lint` and `npm run build`. Expected: both pass.

- [ ] **Step 3: Commit any fixes (only `src/`)**

```bash
git add -A -- src/
git commit -m "Polish terminal console after accessibility audit"
```

- [ ] **Step 4: Present sign-off**

Start the dev server, capture screenshots (bootloader, SUMMARY with 3D MM, EXPERIENCE, CERTS) at the widest available viewport plus a 390px check, and present them for approval. Do not merge to `master`.

---

## Self-review notes

- Spec coverage: tabs/hash/keys (Task 5), bootloader gate (Task 3), Three.js MM + pause/fallback (Task 2), sharp/mono/bezel/status bar (Tasks 1 + 5), verbatim content (Task 1 + 4, verified), presence bars (Task 4), fixed 100dvh + internal scroll (Task 5), translucent SUMMARY anchor (Tasks 1 + 5), TerminalScene removal (Task 5), audit (Task 6).
- Type consistency: `MM_DOTS/MM_COLS/MM_ROWS` (existing → Task 2), `Bootloader({ onEnter })` (Task 3 → 5), `ThreeMmHero({ active })` (Task 2 → 5), six `*Tab()` components (Task 4 → 5), `content.ts` exports (Task 1 → 4).
- Deliberate open point: exact Three.js sub-grid spacing is fixed by the 3×3 subdivision rule in Task 2; if the MM reads too sparse at first render, adjust sphere radius only, not the grid.
