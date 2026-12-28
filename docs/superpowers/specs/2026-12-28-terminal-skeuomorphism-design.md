# Terminal Skeuomorphism — UI/UX Experiment Design

Date: 2026-12-28
Branch: `experiment/terminal-skeuomorphism` (from `master`; nothing merged back until the user approves the result)
Status: Approved direction (skill stack A, vector logo, refined future-terminal). Awaiting builder check, then implementation plan.

## Intent and why

The current site is a single-page CV (`src/app/page.tsx`, 704 lines) with a blue/violet
aurora/glass look (`src/app/globals.css`, pointer-tilt via `src/components/interactive-scene.tsx`).
It already animates, but the effects read as generic AI template slop: gradient text, glowing
blobs, floating rings, pulsing borders everywhere.

The user wants to experiment with a different direction: the pixelated, animated old terminal
brought to the future — skeuomorphism, because old terminals and new agent CLIs look similar.
The attached reference is a glowing amber dot-matrix "MM" on black. The goal is good taste,
proper UI/UX, and animation (including parallax) that feels designed, not generated.

## Goals

- Keep **all content identical**: same sections, order, copy, links, data, and CTAs as
  `src/app/page.tsx` today (hero, Impact Snapshot, Experience, Core Skills, Education,
  Publications, Licenses & Certifications, Featured Project Mention, footer). Only UI/UX changes.
- Reskin to a **refined future-terminal**: near-black ground, amber phosphor accent (replacing
  the blue/violet accent), monospace labels, scanline/phosphor texture kept subtle, beveled /
  inset panels, boot-in entrance. Not a 1980s CRT cosplay.
- New logo: recreate the attached amber dot-matrix **"MM" as crisp vector (SVG/CSS dots)** —
  header mark and favicon (`src/app/icon.tsx` / `apple-icon.tsx`), animatable (boot/glitch on
  load), sharp at any size. The raster in the chat is reference only; it is not committed.
- Motion with intent: GSAP + ScrollTrigger parallax layers and section reveals; Emil Kowalski
  rules for interaction (ease-out, UI motion mostly <300ms, nothing scales from zero, keyboard
  actions don't animate). `prefers-reduced-motion` must disable all of it, as today.
- Performance: transforms/opacity only, no layout animation; preserve the existing
  `video-stable` guard for iframes.
- Accessibility: WCAG-minded contrast for amber on black (amber must stay luminous enough for
  body text, not just decoration), keyboard-operable `<details>` disclosures as today, focus
  visible, `aria-hidden` on decorative layers.

## Non-goals

- No content edits, no new sections, no copy rewrites, no CV/PDF changes.
- No framework/library migration: stay on Next.js 16, React 19, Tailwind CSS v3
  (`tailwind.config.ts` + PostCSS), TypeScript. Only new dependency is `gsap`.
- No shadcn/ui adoption, no component-library rewrite, no CMS, no backend.
- No merge to `master`, no deployment from this branch, no committing the pre-existing dirty
  state (`.gitignore` modification, `.serena/`, dev-server logs).

## Anti-goals (failure even if it "works")

- Literal skeuomorphism: chunky bezels, screws, toggle switches and LED lamps everywhere;
  illegible dim text; CRT distortion that hurts readability.
- Generic AI slop: gradient-text headlines, glowing orbs, every card pulsing/tilting at once.
- Motion soup: parallax on everything, pinning that traps scrolling, animations that fire on
  keyboard focus, jank on low-end devices.
- Taste by committee: stacking conflicting design skills so the page has no single system.

## Constraints

- Single-page site; all data is inline in `page.tsx` (impact, experience, skills,
  publication, certifications). Refactor may extract data/components, but data values must not change.
- Existing tokens are CSS custom properties in `globals.css` mapped through
  `tailwind.config.ts` (`--background`, `--foreground`, `--card`, `--accent`, …). Reskin via
  tokens first, then component classes.
- Existing `InteractiveScene` pointer-glow/tilt (`--mx/--my/--rx/--ry`) may be kept in reduced
  form or replaced by GSAP quickTo; decide in the plan, don't keep both competing.
- Skills installed project-locally in `.agents/skills/` on this branch only (verified
  2026-12-28): `frontend-design`, `impeccable`, `ui-ux-pro-max`, `emil-design-eng`,
  `gsap-core`, `gsap-scrolltrigger`, `gsap-performance`, `web-design-guidelines`.
  Only official/owner repos were installed (skills.sh leaderboard has known malicious
  impersonator copies — do not add lookalike skills).
- Skills' roles: `frontend-design` = aesthetic direction; `impeccable` = redesign/audit/polish;
  `ui-ux-pro-max` = design-system/tokens lookup; `emil-design-eng` = motion/interaction;
  `gsap-*` = scroll/parallax implementation; `web-design-guidelines` = final review gate.

## Approaches considered

1. **Curated 6, refined future-terminal (chosen).** One coherent system: amber phosphor on
   black, token-driven reskin, vector dot-matrix MM, GSAP ScrollTrigger parallax + reveals,
   Emil motion rules. Trade-off: GSAP is a new dependency and a first-class motion layer to
   maintain; mitigated by `gsap-performance` rules and reduced-motion fallbacks.
2. **Minimal 2, CSS-only motion.** `frontend-design` + `impeccable` only, hand-rolled
   CSS/IntersectionObserver parallax. Safer and dependency-free, but weaker scroll choreography
   and no dedicated motion/design-system guidance.
3. **Max battery.** Above plus `taste-skill` / `high-end-visual-design`. Most art-direction
   firepower, but overlapping/conflicting tastes risk incoherence and slop-by-committee.
   Rejected; taste-skill can be added later if the direction feels generic.

## Decided how (user picks)

- Branch: `experiment/terminal-skeuomorphism`; experiment only, `master` untouched.
- Skill stack A (above). Install project-local, never global.
- Logo: vector dot-matrix MM, header + favicon.
- Depth: refined future-terminal, not full skeuomorphism.

## Builder calls (minor — settled by the builder check, 2026-12-28)

- Palette: single amber hue ~38°. Near-black background, dark warm card, accent
  `38 100% 62%`, warm off-white body text, warm gray-amber muted text at ≥4.5:1 on black,
  near-black accent-foreground.
- Fonts: no webfont. System sans for body/headings; system mono stack only for `.mono`
  labels/pills.
- Dot-matrix: 5×7 grid per "M", one-cell gap, circular dots. SVG for the header; same grid
  as flex dots in `ImageResponse` favicons. Subtle header glow only, none on favicons.
  Boot = one-time ~400ms dot stagger, static under reduced motion.
- Decorative layers: remove `aurora-bg`, `mesh-bg`, `neon-vignette`, sweeps, rotating ring,
  floating blobs, gradient text, pulse borders. Keep one subtle scanline overlay plus a
  recolored, low-opacity parallax dot grid.
- `InteractiveScene`: replace with GSAP `quickTo` on the background dot-grid/glow only
  (`pointer: fine`); delete `tilt-card` / `magnetic` / `pointer-glow` hover transforms.
- Reveals: ScrollTrigger once-only, `translateY` 12–16px + opacity, ~260ms ease-out, small
  stagger. Parallax only on hero/background layers; no per-card parallax.
- Structure: keep `page.tsx` data inline; extract only a `DotMatrixMM` component and a small
  client reveal wrapper.
- Panels: small radius, 1px borders, inset highlight shadow (no chunky bezels). Keep lucide
  icons, skill-chip hold, education border-fill, avatar/EEUM image sources — reframe/restyle only.
- Favicons: black background (drop blue gradient), centered amber MM, keep existing sizes
  and `layout.tsx` metadata.

## Still open (user decisions, asked after builder check)

- Reference fidelity: approve a builder-invented 5×7 dot pattern vs. supplying the exact
  bitmap/grid from the attached image.
- Header lockup: MM alone, MM + name, or MM inside the "Engineering CV" pill; whether it
  links to top.
- Skeuomorphic chrome extent: beveled panels only, or terminal window chrome (title bar)
  around the hero/all sections and keyboard-key CTAs.
- Boot/glitch tolerance: subtle once-on-load only, or noticeable glitch / repeat on hover.
- Approval criteria: desktop-first vs. mobile-first, and sign-off via live preview /
  screenshots vs. code review.
