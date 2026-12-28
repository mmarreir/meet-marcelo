# Terminal Skeuomorphism Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the single-page CV as a refined future-terminal (amber phosphor on black, vector dot-matrix "MM", GSAP parallax/reveals) without changing any content.

**Architecture:** Token-first reskin in `globals.css`, one shared dot-matrix grid module feeding a header SVG component and both `ImageResponse` favicons, and one client `TerminalScene` wrapper replacing `InteractiveScene` that owns all GSAP registration, ScrollTrigger reveals, hero parallax, and pointer glow. `page.tsx` data blocks stay verbatim; only markup classes and decorative layers change.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v3 (`tailwind.config.ts` + PostCSS), lucide-react, GSAP (`gsap` + ScrollTrigger, only new dependency).

**Spec:** `docs/superpowers/specs/2026-12-28-terminal-skeuomorphism-design.md`

## Global Constraints

- Branch: `experiment/terminal-skeuomorphism` only. No merge to `master`, no deploy, do not commit the pre-existing dirty state (`.gitignore` modification, `.serena/`, dev-server logs, `.agents/` + `skills-lock.json` install artifacts).
- Content identical: same sections, order, copy, links, data, CTAs in `src/app/page.tsx`. Data may be extracted, values must not change. No new sections, no copy rewrites, no CV/PDF changes.
- Amber hue ~38°; accent `38 100% 62%`; near-black background; dark warm card; warm off-white body text; warm gray-amber muted text at ≥4.5:1 on black; near-black accent-foreground.
- No webfont. System sans for body/headings; system mono stack only for `.mono`.
- Logo: vector dot-matrix "MM" derived from the user-supplied reference image (two overlapping italic M's, amber dots, scanline texture) — never the raster itself. Header lockup: MM + "Marcelo Marreiros", linking to top. Favicons: black background, centered amber MM, keep existing 128px / 180px sizes and `layout.tsx` metadata.
- Beveled panels only: small radius, 1px borders, inset highlight shadow. No window frames, no keyboard-key CTAs, no chunky bezels/screws/LEDs.
- Boot/glitch: subtle, once on load only (~400ms dot stagger). Static under `prefers-reduced-motion`.
- Motion: GSAP ScrollTrigger, once-only reveals `translateY` 12–16px + opacity, ~260ms ease-out, small stagger. Parallax only on hero/background layers. No pinning. No per-card parallax. Transforms/opacity only. Emil rules: mostly <300ms, nothing scales from zero, keyboard actions don't animate. Preserve `.video-stable` for iframes.
- `InteractiveScene` pointer tilt is replaced, never kept alongside GSAP. Pointer glow only when `(pointer: fine)` and not reduced motion.
- Keep lucide icons, skill-chip hold, education border-fill, avatar/EEUM image sources — reframe/restyle only.
- Remove: `aurora-bg`, `mesh-bg`, `neon-vignette`, sweeps, rotating ring, floating blobs, gradient text, pulse borders. Keep one subtle scanline overlay + low-opacity parallax dot grid.
- No shadcn/ui, no framework migration, no CMS/backend. Skills in `.agents/skills/` are guidance only, project-local.
- Verification is build/lint + visual: this repo has no test framework. Every task ends with `npm run lint` and `npm run build` passing. Sign-off is desktop-first (1440px) live preview + screenshots, mobile (390px) checked for breakage only.

## Review Focus

1. **Narrow viewports:** the MM + name header lockup and hero CTAs must not overflow at 390px — header lockup truncates/hides the name text under `sm`, CTAs wrap.
2. **Reduced motion / no JS:** page is fully readable with no animation; GSAP code must be in a client wrapper only, content must not be hidden server-side waiting for JS (use `gsap.from` / set initial state in JS, never CSS `opacity: 0` on content).
3. **Amber contrast:** accent `38 100% 62%` on near-black passes for large/mono labels; body/muted text must use the warm off-white / gray-amber tokens, not the accent.
4. **Touch devices:** pointer glow and hover-only effects must not fire on touch; `<details>` disclosures remain the only interaction pattern for expandable content.
5. **Iframe stability:** YouTube/PDF embeds keep `.video-stable` so GSAP/tilt never moves them.

## Execution with two subagents

Use **at most two subagents at any time** (the user authorized two). Tasks are
split into two independent lanes that can run in parallel, then a convergence
task, then an audit. Do not run more than two subagents concurrently, and do
not let both lanes touch the same file.

- **Lane A — Logo (Subagent 1):** Task 1 → Task 2. Owns `package.json`,
  `package-lock.json`, `src/lib/mm-grid.ts`, `src/components/dot-matrix-mm.tsx`,
  `src/app/icon.tsx`, `src/app/apple-icon.tsx`. Task 2 depends on Task 1's
  `MM_DOTS` / `MM_COLS` / `MM_ROWS`, so these two run sequentially in this lane.
- **Lane B — Surfaces and motion (Subagent 2, in parallel with Lane A):**
  Task 3 → Task 4. Owns `src/app/globals.css` and
  `src/components/terminal-scene.tsx` only. Task 4 depends only on GSAP being
  installed; if Lane A has not installed it yet, Lane B runs `npm install gsap`
  itself and Lane A's identical install is a no-op. Never edit `page.tsx` in
  either lane.
- **Convergence (one subagent, after both lanes finish):** Task 5 — the only
  task that touches `src/app/page.tsx` and deletes `interactive-scene.tsx`.
  Requires Lane A's `DotMatrixMM` and Lane B's `.panel` / `.scanlines` /
  `.dot-grid` / `TerminalScene` to exist.
- **Audit (second subagent, after convergence):** Task 6 — independent
  accessibility/motion review of the finished branch; the implementing
  subagent fixes its findings.

Each lane commits its own tasks by path (see the commit steps); the two lanes
must not commit each other's files. If a lane's `npm run build` fails because
the other lane is mid-edit, re-run after the other lane's commit — do not
"fix" the other lane's files.

---

### Task 1: Install GSAP and create the shared MM grid

**Files:**
- Modify: `package.json`, `package-lock.json` (via `npm install gsap`)
- Create: `src/lib/mm-grid.ts`

**Interfaces:**
- Produces: `export const MM_DOTS: ReadonlyArray<{ col: number; row: number }>` — merged, de-duplicated dot coordinates for both M's, in reading order (row-major). `export const MM_COLS: number` and `export const MM_ROWS: number` — grid extents.
- Consumed by: Tasks 2 (header SVG + favicons).

- [ ] **Step 1: Install GSAP**

Run: `npm install gsap`
Expected: `package.json` gains `"gsap": "^3.x"`; no other dependency changes.

- [ ] **Step 2: Create `src/lib/mm-grid.ts`**

Build the grid from the supplied reference: two italic (right-slanted) M bitmaps, 5 wide × 7 tall each, sheared so the top row is shifted right by 2 columns relative to the bottom row (offset `col + Math.round((6 - row) * 2 / 6)`). Second M offset by `(6, 2)` columns/rows from the first, matching the reference where the second M sits lower and overlaps. Single M bitmap (rows as strings, `1` = dot):

```
10001
11011
10101
10001
10001
10001
10001
```

Merge both M's into a `Set` of `"col,row"` keys, sort row-major into `MM_DOTS`. Compute `MM_COLS` / `MM_ROWS` from the max coordinates. Add a header comment: "Derived from the user-supplied amber dot-matrix MM reference. Not a raster trace."

- [ ] **Step 3: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass (the module is exported but not yet imported — that is fine).

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json src/lib/mm-grid.ts
git commit -m "Add GSAP and shared dot-matrix MM grid"
```

### Task 2: Dot-matrix MM component and favicons

**Files:**
- Create: `src/components/dot-matrix-mm.tsx`
- Modify: `src/app/icon.tsx`, `src/app/apple-icon.tsx`

**Interfaces:**
- Consumes: `MM_DOTS`, `MM_COLS`, `MM_ROWS` from `src/lib/mm-grid.ts`.
- Produces: `export function DotMatrixMM({ className?: string }: { className?: string })` — a server-renderable SVG of amber circles. Boot animation is pure CSS (`.mm-dot` with `animation-delay` from index), so no client JS is needed.
- Favicons render the same grid as flex-wrapped dots inside `ImageResponse` (no SVG inside `ImageResponse`).

- [ ] **Step 1: Create `src/components/dot-matrix-mm.tsx`**

Render an `<svg viewBox={\`0 0 ${MM_COLS + 1} ${MM_ROWS + 1}\`}>` with one `<circle>` per dot (`r={0.38}`, fill `hsl(38 100% 62%)`), each with `className="mm-dot"` and `style={{ animationDelay: \`${(index * 18).toFixed(0)}ms\` }}` (total ≈ 400ms across the dot count; cap delay at 380ms). Add `aria-hidden` (the lockup text carries the name) and a subtle SVG drop-shadow filter for phosphor glow.

- [ ] **Step 2: Reskin both favicons**

In `icon.tsx` (128px) and `apple-icon.tsx` (180px): replace the blue gradient + text "M" with a black background (`#0a0705`), `borderRadius` 28 / 40 respectively, and a centered flex grid of amber dots (`backgroundColor: "hsl(38 100% 62%)"`, `borderRadius: "50%"`) laid out from `MM_DOTS` in rows of `MM_COLS`. Keep `size`, `contentType`, and `layout.tsx` metadata untouched.

- [ ] **Step 3: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass. Confirm the build output includes the `/icon` and `/apple-icon` routes.

- [ ] **Step 4: Commit**

```bash
git add src/components/dot-matrix-mm.tsx src/app/icon.tsx src/app/apple-icon.tsx
git commit -m "Add dot-matrix MM logo component and favicons"
```

### Task 3: Amber phosphor tokens and terminal surfaces in `globals.css`

**Files:**
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: nothing new. Produces the token values and utility classes Tasks 4–5 use: `.panel` (beveled surface), `.scanlines` (fixed overlay), `.dot-grid` (parallax background), `.mm-dot` boot keyframes. `tailwind.config.ts` needs no change (it maps the same `--*` variables).

- [ ] **Step 1: Replace the `:root` palette**

Set: `--background: 30 30% 5%`, `--foreground: 38 40% 96%`, `--card: 30 24% 9%`, `--card-foreground: 38 40% 96%`, `--primary: 38 100% 62%`, `--primary-foreground: 30 30% 6%`, `--muted: 30 20% 13%`, `--muted-foreground: 38 22% 68%` (check ≥4.5:1 against `--background` before committing — brighten toward 72% lightness if needed), `--accent: 38 100% 62%`, `--accent-foreground: 30 30% 6%`, `--border: 38 24% 20%`, `--input: 38 24% 20%`, `--ring: 38 100% 62%`, `--radius: 0.375rem`.

- [ ] **Step 2: Add terminal surface classes, delete the old decorative system**

Add: `.panel` (`border: 1px solid hsl(var(--border))`, `background: hsl(var(--card) / 0.85)`, `box-shadow: inset 0 1px 0 hsl(38 40% 96% / 0.06), 0 12px 28px hsl(30 30% 2% / 0.4)`), `.scanlines` (repeating-linear-gradient 1px lines at ~4% opacity, `pointer-events: none`), `.dot-grid` (amber radial dot pattern, two sizes, low opacity), `.mm-dot` boot keyframes (`from { opacity: 0 } to { opacity: 1 }`, `animation: mm-boot 120ms ease-out both`). Delete: `aurora-bg`, `mesh-bg`, `neon-vignette`, `.animate-sweep*`, `.animate-float-*`, `.animate-rotate-slow`, `.animate-pulse-border`, `.animate-pulse-glow`, `.animate-shimmer`, `.animated-gradient-text`, `.alive-section`, `.alive-glow`, `.alive-card`, `.tilt-card`, `.magnetic`, `.pointer-glow`, `.interactive-scene`, and their keyframes (`drift`, `pulseGlow`, `gradientShift`, `floatY`, `floatX`, `rotateSlow`, `shimmer`, `pulseBorder`, `auroraShift`, `sweep`, `sweepReverse`, `meshPan`, `dotsDrift`, `breathe`, `glowShift`). Keep: `.mono`, `.skill-chip-progress`/`skillBorderFill`, `.animate-edu-border-fill`/`eduBorderFill`, `.video-stable`, and the `prefers-reduced-motion` block (extended to disable `.mm-dot` and `.dot-grid` movement).

- [ ] **Step 3: Verify**

Run: `npm run lint` then `npm run build`
Expected: build passes. `page.tsx` still uses deleted classes — that is expected until Task 5; the build must still pass because unknown classes are inert in Tailwind.

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css
git commit -m "Reskin tokens to amber phosphor and terminal surfaces"
```

### Task 4: `TerminalScene` — GSAP reveals, parallax, pointer glow

**Files:**
- Create: `src/components/terminal-scene.tsx`
- Delete: `src/components/interactive-scene.tsx` (after Task 5 switches its only consumer — do the switch in Task 5, delete here only if you do both in one commit; otherwise delete in Task 5)

**Interfaces:**
- Consumes: `gsap` and `ScrollTrigger` from the `gsap` package.
- Produces: `export function TerminalScene({ children }: { children: ReactNode })` — client wrapper. Contract with `page.tsx`: descendants may carry `data-reveal` (once-only entrance) and `data-parallax` (only hero/background layers; value is a `data-parallax-speed` number, default `0.3`).

- [ ] **Step 1: Create `src/components/terminal-scene.tsx`**

`"use client"`. In `useEffect`: register `ScrollTrigger`; wrap all animation in `gsap.matchMedia()` — one branch for `(prefers-reduced-motion: no-preference)` that (a) animates `[data-reveal]` with `gsap.utils.toArray` + `ScrollTrigger` per element: `fromTo` `y: 14, opacity: 0` → `y: 0, opacity: 1`, `duration: 0.26`, `ease: "power2.out"`, `once: true`; (b) animates `[data-parallax]` with `yPercent: speed * -10`, `scrub: true`; (c) only if `window.matchMedia("(pointer: fine)").matches`, binds a pointermove handler using two `gsap.quickTo` tweens (duration 0.4, `power2.out`) on a `[data-pointer-glow]` child element, moving a `--mx`/`--my` pair via `gsap.set` on CSS variables. Clean up: kill tweens and `ScrollTrigger.getAll()` scoped to this context on unmount. Never set initial hidden state in CSS — `fromTo` only runs client-side after mount.

- [ ] **Step 2: Verify**

Run: `npm run lint` then `npm run build`
Expected: both pass (component is unimported until Task 5).

- [ ] **Step 3: Commit**

```bash
git add src/components/terminal-scene.tsx
git commit -m "Add TerminalScene GSAP reveals and parallax"
```

### Task 5: Reskin `page.tsx` — header lockup, panels, parallax layers

**Files:**
- Modify: `src/app/page.tsx`
- Delete: `src/components/interactive-scene.tsx`

**Interfaces:**
- Consumes: `TerminalScene` (Task 4), `DotMatrixMM` (Task 2), `.panel` / `.scanlines` / `.dot-grid` / `data-reveal` / `data-parallax` (Tasks 3–4).
- Produces: the reskinned page. Data blocks (`impact`, `experience`, `skills`, `publication`, `certifications`) and all copy/links are byte-identical to the current `master` versions.

- [ ] **Step 1: Swap the wrapper and decorative layers**

Replace `<InteractiveScene>` with `<TerminalScene>` (and remove its import; delete `interactive-scene.tsx`). Delete the `aurora-bg` / `mesh-bg` / `neon-vignette` / `parallax-dots` / rotating ring / floating blobs / sweep / grid-overlay divs. Add inside `<main>`: one `<div aria-hidden className="dot-grid" data-parallax data-parallax-speed="0.25" />` and one `<div aria-hidden className="scanlines" />`, plus a `[data-pointer-glow]` div for Task 4's glow.

- [ ] **Step 2: Header lockup**

Replace the `Sparkles` / "Engineering CV" pill with `<a href="#top" aria-label="Marcelo Marreiros — back to top">` containing `<DotMatrixMM className="h-8 w-auto" />` and `<span className="hidden sm:inline">Marcelo Marreiros</span>`; add `id="top"` to `<main>`. Keep the LinkedIn link. Add `data-reveal` to the hero section.

- [ ] **Step 3: Reskin sections, keep data verbatim**

Replace `alive-section` / `alive-glow` / `animate-pulse-border` with `panel` on the hero and `panel` on Impact / Experience / Core Skills / Education / Publications / Certifications / Featured Project cards. Drop `tilt-card` and `magnetic` from every element. Drop `animated-gradient-text` from the hero title (plain foreground text). Keep `animate-shimmer` only if the class still exists — it does not after Task 3, so remove those spans. Add `data-reveal` to each top-level `<section>` and `data-parallax data-parallax-speed="0.15"` to the hero avatar frame only. Keep `.video-stable` on both iframe containers, keep all `<details>` / `<summary>` markup and the `CoreSkillsAutoLink` usage unchanged.

- [ ] **Step 4: Verify data is untouched**

Run: `git diff master -- src/app/page.tsx | Select-String -Pattern '^[-+].*(title:|role:|company:|detail:|bullet|label:|credentialId|summary|period|issuer)'`
Expected: no output — no data line changed. Then run `npm run lint` and `npm run build`; both pass.

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx
git rm src/components/interactive-scene.tsx
git commit -m "Reskin page as refined future-terminal"
```

### Task 6: Polish, accessibility gate, and sign-off preview

**Files:**
- Modify: only if the audit finds defects (likely `globals.css` contrast or `page.tsx` focus styles).

- [ ] **Step 1: Run the review skills**

Using `web-design-guidelines` then `impeccable` (audit + polish passes) on the reskinned page. Fix every accessibility finding (focus visibility, contrast, touch targets ≥44px on CTAs) and any motion finding (duration >300ms on UI, scale-from-zero, keyboard-triggered animation).

- [ ] **Step 2: Verify reduced motion and touch**

Start the dev server (`npm run dev`), confirm with the OS/browser reduced-motion setting that no boot/reveal/parallax runs, and at 390px width that the header lockup and hero CTAs do not overflow and all sections are readable.

- [ ] **Step 3: Desktop sign-off**

Capture screenshots at 1440px (hero, Experience, Certifications, footer) and present them for the user's approval. Do not merge to `master`.

- [ ] **Step 4: Final verification**

Run: `npm run lint` and `npm run build`
Expected: both pass.

- [ ] **Step 5: Commit any fixes**

```bash
git add -A -- src/
git commit -m "Polish terminal reskin after accessibility audit"
```

(Use `git add -A -- src/` only — never stage `.agents/`, `skills-lock.json`, `.serena/`, or logs.)

---

## Self-review notes

- Spec coverage: tokens/palette (Task 3), logo + favicons (Tasks 1–2), header lockup (Task 5), beveled panels only (Task 3 + 5), boot-once (Task 2), GSAP parallax/reveals + no pinning + reduced motion (Task 4), `InteractiveScene` removal (Tasks 4–5), content verbatim (Task 5 Step 4), no new deps beyond GSAP (Task 1), skills/branch discipline (Global Constraints), desktop-first screenshot sign-off (Task 6).
- Type consistency: `MM_DOTS` / `MM_COLS` / `MM_ROWS` (Task 1 → 2), `DotMatrixMM({ className })` (Task 2 → 5), `TerminalScene({ children })` + `data-reveal` / `data-parallax` / `data-parallax-speed` / `data-pointer-glow` (Task 4 → 5).
- One deliberate gap: the exact MM bitmap cannot be mechanically traced until the user drops the reference file into the repo; Task 1 derives the grid from the image as supplied in chat (two overlapping italic M's) and its header comment records that. If the user later supplies the file, only Task 1's bitmap constants change.
