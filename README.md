# dMAT Prep Lab

Client-side, offline-capable web application (Vite + React + TypeScript + Tailwind CSS + Zustand + Vitest) for preparing for the **Digital Master Test (dMAT — Core Module + General Academic Module)** required for APS India and German Master's admissions.

## Features

- **Strict Timed dMAT Exam Simulator:** Full Exam preset (`20 Qs × 25:00` per Core subtest with `4 low → 10 medium → 6 high`, optional 30m break, `8 passages / 52 Qs × 90:00` General Academic) and Quick Mock preset. No notes/scratchpad/calculator, zero time rollover, auto-submit & permanent subtest lock at `00:00`, blind grading, crash/refresh resilience via `localStorage`, and explicit **Unofficial Estimated Score** badging for `0–200` scaled estimates.
- **Pure TypeScript Core Procedural Engines (`src/engines/`):**
  - **Figure Sequences (`5×5` grid):** Asymmetric SVG shapes, colorblind-safe palette, axis-independent billiard reflection, outer-border walk, 90° rotations, color cycling, and `x + 1` acceleration (`high`), with strict non-overlap/bounds invariants and both-correct M5 + M6 scoring.
  - **Mathematical Equations:** Distinct integer solutions in `[1, 20]` with non-negative intermediates, independent backtracking `verifyUniqueSolution` check, substitution proofs, and an on-screen numeric keypad (`0–9`, `Backspace`, `Clear`).
  - **Latin Squares (`5×5`, `A–E`):** Deterministic naked/hidden-single solver with calibrated prerequisite chain depth, independent uniqueness verification, and ordered elimination walkthroughs.
- **Original General Academic Module:** 8 original cross-disciplinary passages (52 MCQs total) with inline SVG diagrams, Markdown tables, locally bundled KaTeX formulas, and a validated, SVG-sanitized **Custom JSON Pack Importer**.
- **Curated Free Resource Vault:** 18 verified external links (official `d-mat.de`, `aps-india.de`, and `testas.de` PDFs/videos/hubs, free third-party mocks, and open-source repos) with multi-tag filtering (`Official`, `PDF`, `Video`, `Free Mock`, `No Login`, `Open Source`, `APS`) and a local preparation checklist.
- **Analytics, Mistake Bank & Local Backup:** Accuracy by subtest/domain/difficulty/skillTag, pacing vs. the 75s Core target, deterministic Mistake Bank replay queue, bookmarks, and schema-versioned JSON export/import.
- **Offline PWA:** Pre-cached service worker (`vite-plugin-pwa`) including local KaTeX fonts, plus light/dark theme toggle.

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest invariant suites
npm run build    # Type-check and build offline PWA bundle
```

## Disclaimer

All Core puzzles and General Academic passages are 100% original. Official PDFs and third-party mocks are linked externally only. This project is not affiliated with g.a.s.t., TestAS, or APS India. Scaled `0–200` scores are **Unofficial Estimated Scores**.
