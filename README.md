# Traceview
[Open the live demo](https://toritsuna.github.io/traceview/)


A browser-based process explorer for accounts payable. Inspect 24 synthetic invoice cases, follow rework loops and edit individual observations to see how process variants change.

![Invoice processing workspace](preview.png)

## Run locally

Use Node.js 24.15.0 or a newer 24.x release and npm. No credentials or backend required.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run the same checks as CI before pushing changes.

```sh
npm run lint
npm test
npm run build
```

ESLint checks TypeScript and React Hooks. Stylelint checks all source stylesheets. Use `npm run lint:js` or `npm run lint:css` for a single check. Both reject warnings. The project uses TypeScript 6 to match the supported range of typescript-eslint.

Use `npm run preview` to serve the production bundle locally. GitHub Actions checks every push and pull request. Only successful pushes to main deploy to GitHub Pages.

## Two-minute walkthrough

1. Start with INV-1048. Matching line items takes 82 of 194 seconds. The green bars encode each step's share of total case time.
2. Select INV-1047. Find the correction request and the three repeated activities. Filter by Excel to see both matching steps in their original positions.
3. Return to INV-1048. Mark matching as automated and save. Manual time falls from 168 to 86 seconds. Total time stays constant until you change the duration.
4. Move a step. The new sequence forms a separate variant. Export JSON to inspect the whole selected case, including hidden steps. Reset all cases to restore the seed data.

## Design

Each folder under `src/components` contains the component, its CSS Module, its tests and any helpers specific to that feature.

| Folder | Responsibility |
| --- | --- |
| App | Case selection, persistence, filter state, JSON export and integration tests |
| CaseMetrics | Whole-case totals and variant frequency |
| EventSequence | Search, filtering, original positions and reordering |
| StepEditor | Local draft, validation feedback and save/delete controls |

Shared process types, fixtures, transformations and storage live in `src/domain`. The app imports shared layout classes from `src/ui.module.css`. Only the box sizing reset and body defaults live in `src/global.css`.

The editor keeps an isolated draft. Switching steps discards unsaved fields. Add, move and delete apply immediately. Reordering is disabled when events are hidden. The versioned local snapshot falls back to fixtures if corrupt. When writes fail, a warning appears and the session continues in memory.

Each case is a sequential list. Duration sums active seconds and excludes waiting and parallel work. Variants compare ordered pairs of application and trimmed, lowercased activity name. Repetitions matter. Time and execution mode do not affect grouping. Variant numbers reflect current frequency rank and can change after edits.

The workload suggestion identifies the longest individual manual event. It does not estimate savings or automation feasibility. Everything stays in this browser unless you export a file. There is no desktop capture, synchronization or audit history. Use synthetic data only.

## Background

Inspired by [Mimica's public overview of Miner and Mapper](https://www.mimica.ai/product). This independent learning project uses invented data and transparent rules. It has no affiliation with Mimica.
