# Terminal Console Revamp — From-Scratch Redesign

Date: 2026-12-28 (v2, supersedes the reskin in `2026-12-28-terminal-skeuomorphism-design.md`)
Branch: `experiment/terminal-skeuomorphism`
Status: Direction approved (tabbed console, 3D dot-matrix MM, skippable bootloader gate). Awaiting builder check, then implementation plan.

## Intent and why

The v1 pass was a reskin: rounded cards, original section flow, hero-only parallax, no
Three.js. The user rejected it: they want a complete from-scratch revamp — old terminal
clashing with modern AI CLI and cyberpunk, following the two supplied references:
(1) a CRT bootloader screen with the glowing dot-matrix MM and `[ ENTER PORTFOLIO ]`;
(2) a terminal-window dashboard with bracketed tabs, skill bars, a quick shell, and a
status bar.

The references' *content* is fabricated (Senior Full-Stack & AI Engineer, invented
projects). The look and shell are the inspiration; the content stays Marcelo's real
C++ / Bazel / gRPC CV, remapped into terminal panels.

## Goals

- Rebuild the page as a **tabbed terminal console**, not a long scroll page:
  `[1] SUMMARY` `[2] EXPERIENCE` `[3] SKILLS` `[4] EDUCATION` `[5] CERTS` `[6] PROJECTS`.
  One panel visible at a time. Keyboard `1`–`6` and clicks switch tabs; URL hash
  (`#summary`, `#experience`, …) deep-links and updates on switch.
- **Bootloader gate** on load: full-screen CRT screen, large flat dot-matrix MM, typed
  boot lines (`INITIALIZING MARCELO_OS…`, `LOADING AI_CLI_MODULES… [OK]`), a bracketed
  `[ > ENTER PORTFOLIO ]` button. Any key or click enters; auto-dismiss after ~4s;
  reduced-motion shows the ENTER state immediately with no typing animation.
- **Three.js hero**: the MM rebuilt as an instanced 3D dot field (amber glowing dots,
  slow idle rotation, pointer parallax) on a fixed canvas behind the shell, visible
  in SUMMARY. DPR capped at 2, paused when not on SUMMARY or the tab is hidden,
  static single render under reduced motion, CSS dot-grid fallback if WebGL fails.
- **Sharp, monospace, bracketed visual language**: `border-radius: 0` everywhere
  (no rounded cards/pills/buttons), monospace for all text, `[01]`-style bracketed
  labels, 1px amber borders, phosphor glow, scanlines + vignette, a CRT bezel frame
  around the screen, and a status bar (`SYS`, `HOST: meet-marcelo.vercel.app`,
  `KEYBOARD NAV: 1-6`, live clock).
- Keep **all real content verbatim**: data, copy, links, CTAs, PDFs, disclosures.
  GitHub URLs already updated to `github.com/mmarreir` (commit `7082c40`).
- Animations with intent: GSAP tab transitions (fast, ease-out, <300ms), boot typing,
  skill-bar fills in SKILLS, Three.js idle/pointer motion. `prefers-reduced-motion`
  disables all of it. No content hidden in CSS waiting for JS.
- Accessibility: tabs are a real tablist pattern (arrow keys + Home/End, `aria-selected`,
  `role="tabpanel"`), skip-to-content, focus-visible rings, ≥44px targets, amber
  contrast ≥4.5:1 for body text, `<details>` disclosures preserved.

## Non-goals

- No invented content: no fake projects, skill bars for skills not on the CV, titles,
  metrics, or contact details. Skill bars only if they map to the existing Core Skills
  list (displayed as presence bars, not fabricated proficiency percentages — see
  builder calls).
- No backend, CMS, search, or command interpreter that does real work. A decorative
  prompt line (`root@marcelo:~$`) is fine; a fake shell that pretends to execute is not.
- No framework migration: Next.js 16, React 19, Tailwind v3, TypeScript. New
  dependencies only: `three` (and its types). GSAP stays.
- No merge to `master`, no deploy from this branch.

## Anti-goals (failure even if it "works")

- Another rounded-card reskin, or a long scroll page with a terminal skin.
- A bootloader that traps users (no auto-dismiss, no key/click path, blocks no-JS).
- Three.js as decoration soup: multiple canvases, constant full-screen motion, jank,
  or a 3D scene that hides the content.
- Fake AI-CLI cosplay: fabricated logs claiming real system state, or hiding real
  information behind gimmicks (e.g. experience only readable via keyboard).
- Slop: gradient text, glowing orbs, every element pulsing/tilting at once.

## Constraints

- Existing assets/data live in `src/app/page.tsx` (impact, experience, skills,
  publication, certifications). Extract data to `src/lib/content.ts` verbatim.
- Reuse: `src/lib/mm-grid.ts` (MM_DOTS/MM_COLS/MM_ROWS), `DotMatrixMM`,
  favicons, `CoreSkillsAutoLink` (restyled), `globals.css` amber tokens.
- The v1 `TerminalScene` (GSAP reveals/parallax) is replaced by the shell + Three.js
  hero; GSAP is kept only for tab transitions and in-panel fills.
- Performance budget: one WebGL canvas, instanced rendering (no per-dot meshes),
  DPR ≤ 2, `requestAnimationFrame` loop paused when SUMMARY is not active.
- Skills installed in `.agents/skills/` (frontend-design, impeccable,
  ui-ux-pro-max, emil-design-eng, gsap-*, web-design-guidelines) guide the build;
  they are not committed.

## Approaches considered

1. **Tabbed console + 3D MM + bootloader gate (chosen).** Matches both references
   directly; one-screen OS feel; keyboard/hash navigation. Trade-off: hidden panels
   need careful tab semantics and deep-linking; recruiters must click/key to see
   everything — mitigated by visible tabs, status-bar hint, and hash URLs.
2. **CRT-framed long scroll.** Fixed bezel, interior scrolls, Three.js parallax on
   scroll. Easier scanning, but weaker identity and less faithful to reference 2.
3. **Hybrid: sticky tab bar that scrolls to sections.** Familiar, but the shell stops
   feeling like a console and the tabs become anchors.

## Decided how (user picks)

- Shell: tabbed terminal console, keyboard `1`–`6`, hash deep-links.
- Three.js: 3D dot-matrix MM hero (instanced dots), fixed canvas behind the shell.
- Bootloader: gate requiring ENTER / any key, auto-dismiss ~4s, skippable.

## Tab → content mapping (real content only)

- `[1] SUMMARY` — name, Software Engineer title, skill line, bio, Braga/Remote/
  relocation chips, LinkedIn / GitHub / Download CV CTAs, avatar, Impact Snapshot
  as three bracket panels.
- `[2] EXPERIENCE` — current role panel, Tlantic journey (`<details>` timeline),
  other experience panels.
- `[3] SKILLS` — Core Skills chips (restyled, sharp) with presence-bar treatment.
- `[4] EDUCATION` — EEUM panel, presentation/thesis PDFs, fmdeploy repo.
- `[5] CERTS` — Anthropic featured + other certifications, credential `<details>`.
- `[6] PROJECTS` — publication panel, Bambu Lab A1 featured-project panel + video.

## Builder calls (minor — settled by the builder check, 2026-12-28)

- Bootloader: exactly the two example lines, ~160ms/line, 4s auto-dismiss from mount,
  every load (no `sessionStorage`). Client-only overlay so no-JS sees the shell.
  First key/click enters and that same keydown does not also fire a `1`–`6` switch.
- Three.js: subdivide each set bitmap cell 3×3 from `MM_DOTS`; `InstancedMesh` of
  low-poly spheres, amber emissive-ish material. Idle sine rotation ±0.25 rad,
  pointer target ±0.35 rad with lerp 0.06. `visibilitychange` + active-tab pause.
  WebGL context failure → `DotMatrixMM` fallback.
- Status bar: `SYS: ONLINE`; local 24h `HH:MM:SS` clock, 1s interval; hide `HOST`
  and `NAV` under `sm`, keep the clock. Status bar is in-flow at the bottom.
- Skills: uniform full presence bar (10 segments) per skill, in `skills` array
  order, GSAP fill 0.24s on SKILLS mount, `aria-hidden` decorative.
  `CoreSkillsAutoLink` keeps its links/hover fill, only restyled square.
- Hash/keys: read hash on mount; invalid/missing → SUMMARY. `history.pushState`
  on switch (back button works). Roving `tabindex`; arrows/Home/End only while
  the tablist is focused; `1`–`6` global except with modifiers or in
  input/textarea/select.
- Shell: tab bar horizontally scrollable on mobile. `--radius: 0`, body font →
  mono stack. Keep `.scanlines`/`.dot-grid`/`.mm-dot`, add vignette/bezel.
  Drop decorative lucide icons for `[01]` labels; keep functional
  `ArrowUpRight`/`Download`/`ChevronDown`.
- `content.ts`: data only (no icons — map impact icons in the Summary tab).
  Keep first Tlantic `<details>` open as today; preserve `next/image` priority
  avatar, lazy iframes, `video-stable`.
- File structure: `src/components/bootloader.tsx`, `terminal-shell.tsx`,
  `three-mm-hero.tsx`, `src/components/tabs/*.tsx`, `src/lib/content.ts`;
  delete `src/components/terminal-scene.tsx`.
- Verify with `npm run lint` + `npm run build` (no test runner) plus manual
  hash/keyboard/reduced-motion/WebGL-fail checks; check
  `node_modules/next/dist/docs/` for Next 16 client boundaries before coding.

## User decisions (asked after builder check, 2026-12-28)

- Hero prominence: large visual anchor — big 3D MM centered behind the SUMMARY
  content, panels semi-transparent so the dots show through.
- Skill bars: uniform presence-only bars (10 segments, all full, array order).
  No proficiency ratings supplied; none will be invented.
- Overflow model: fixed console — shell is 100dvh with bezel, tabs, and status
  bar fixed; only the active panel scrolls internally.
