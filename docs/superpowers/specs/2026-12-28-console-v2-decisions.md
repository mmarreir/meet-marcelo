# Console v2 — Decisions (from research options)

Date: 2026-12-28
Branch: `experiment/terminal-skeuomorphism`
Sources: `docs/superpowers/research/2026-12-28-site-content-options.md`,
`docs/superpowers/research/2026-12-28-tech-motion-options.md`
Status: Decisions approved by the user. Awaiting implementation plan.

## Decisions

1. **SUMMARY hero = local person photo.** Add `public/marcelo.jpg` (square, ≥800px,
   user-supplied). The MM logo stays as ambient hero background, header mark, and
   icons. No generated faces, no avatar screenshot.
2. **Header + icons from the real reference image.** Header: minimized reference
   image + "Marcelo Marreiros". Icons: static `favicon.ico`, `icon.png`,
   `apple-icon.png`, delete generated `icon.tsx`/`apple-icon.tsx` and
   `metadata.icons`, add `src/app/manifest.ts` (192, 512, maskable 512) for
   Android/Apple. **Blocked until `design-direction/mm-reference.jpeg` is in the repo.**
3. **Remove the SKILLS tab.** Fold the skill chips (no presence bars) into SUMMARY.
   Tabs renumber to 1–5: SUMMARY, EXPERIENCE, EDUCATION, CERTS, PROJECTS.
   All `1`–`6` references (footer hint, keyboard handling) become `1`–`5`.
4. **PROJECTS:** keep publication + Bambu Lab mention. Add LayerRate, `nofussqr`,
   `torrid`, `power-genie` (from the 39-repo audit; no star counts — all repos have
   0–1). `fmdeploy` stays in EDUCATION. All new copy passes the humanizer skill:
   no em dashes, no triads-for-effect, no "not X but Y", no inflated claims.
5. **Easter-egg terminal (client-side, read-only).** Entry: footer `SHELL` button +
   backtick toggle. Virtual file tree mirroring site content; whitelist commands
   (`ls`, `cat`, `tail`, `history`, `clear`, `help`, `open`, plus `whoami`/`pwd`/
   `date`/`echo`); no network, no mutation, `history` is in-memory only.
   Dangerous commands (`rm`, `sudo`, `shutdown`, `curl`, `dd`, …) get funny,
   safe canned replies (9 drafted in the research report).
6. **LLM: client-side model (user's choice over the retrieval-first recommendation).**
   `transformers.js`, loaded **on demand only** when the Ask panel opens (never on
   page load). Model: `onnx-community/Qwen2.5-0.5B-Instruct` (q4f16, WebGPU when
   available, WASM fallback) — best instruction-following of the small candidates;
   accept the ~461 MiB first-download cost and show download progress. Retrieval
   first: local Q&A set (30–40 entries from `content.ts` facts) answers matched
   questions instantly with zero download; the model only handles unmatched
   questions, biased to Marcelo's favour but context-constrained to the Q&A facts.
   Label generated answers as generated. No server route, no API keys.
7. **Animation layer (P0/P1/P2 from the audit).** One 0.24s panel fade and one-layer
   hero parallax today; add: press/hover feedback, staggered panel entrances,
   3-layer hero parallax, panel-scoped ScrollTrigger, CRT flicker. All <300ms,
   transform/opacity only, ease-out, reduced-motion gated per animation.
   Dead `.scanlines`/`.dot-grid` CSS is revived or removed.
8. **Bootloader redesign.** Variant A copy (honest CLI, dry jokes, facts from
   `content.ts`): `$ mm --boot`, `loading skills: c++ bazel grpc protobuf … ok`,
   `mcp: disabled. no, really.`, `claude code: loaded — yes, i did the certs`.
   Logo loads pixel-line by pixel-line (row-staggered) with a cyberpunk glitch
   slice; a 5-segment progress bar tied to real boot steps (no fake 0→100%);
   remove the 4s auto-dismiss (any key/click/ENTER only, plus a visible button).
9. **SUMMARY background: Phosphor Grid + Sparse Code Rain.** CSS dot grid +
   sparse 2D-canvas glyph rain (~150 glyphs), no WebGL bundle, static fallback
   under reduced motion / no canvas. Hero mark swaps to the real reference image
   once it lands. Inspiration: CodePen `32bitkid/KKYbPJg`,
   `Terminal-Blank/react-matrix-rain-bg` (see research report).
10. **Footer hint:** replace the static "KEYBOARD NAV: 1-6" text with interactive
    numbered buttons derived from `TABS`, labelled `KEYS`, so it stays correct
    after renumbering to 1–5.

## Blockers (user-supplied files)

- `design-direction/mm-reference.jpeg` — blocks #2 (header/icons/hero mark).
- `public/marcelo.jpg` — blocks #1 (hero photo). Until then, keep the current
  avatar image as a placeholder and flag it.

## Non-goals (unchanged)

- No server-side LLM, no API keys, no backend. No invented content or ratings.
- No merge to `master`, no deploy from this branch.
