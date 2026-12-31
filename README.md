# meet-marcelo

Personal portfolio site for Marcelo Marreiros, built as a terminal-style console with a local in-browser AI assistant.

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 3
- TypeScript
- GSAP for panel and background motion
- `@huggingface/transformers` for the in-browser Qwen3-0.6B model

## Features

- Bootloader with a character-by-character log and pixel progress bar
- Five tabs: Summary, Experience, Education, Certs, Projects, each with its own dot-matrix background watermark
- SHELL: a read-only fake terminal with filesystem, pipes, history, and a local file tree
- ASK: a chat panel running Qwen3-0.6B locally in the browser (WebGPU or WASM), with retrieval over the Q&A set and deterministic tools for arithmetic, unit conversion, clock, and random numbers
- Downloadable PDF CV at `public/cv/marcelo-marreiros-cv-2026.pdf`

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm run start
```

## Project structure

- `src/app/` — layout, metadata, manifest, global styles
- `src/components/terminal-shell.tsx` — header, tab bar, footer, side-panel state
- `src/components/bootloader.tsx` — boot sequence
- `src/components/phosphor-background.tsx` — ambient dot field and per-tab watermarks
- `src/components/easter-egg-terminal.tsx` — SHELL
- `src/components/ask-panel.tsx` — ASK chat and model loading
- `src/components/tabs/` — the five tab views
- `src/lib/content.ts` — experience, skills, and certifications data
- `src/lib/qa.ts` — Q&A set and retrieval
- `src/lib/tools.ts` — deterministic ASK tools
- `src/lib/raster.ts`, `src/lib/mm-raster.ts`, `src/lib/icon-rasters.ts` — dot-matrix mark generation
- `public/cv/` — downloadable CV assets

## Notes

- Profile content is maintained manually in `src/lib/content.ts` and `src/lib/qa.ts`.
- The ASK model downloads from Hugging Face only when the visitor presses Load Local AI or asks a question that needs generation. It then runs entirely in the browser.
