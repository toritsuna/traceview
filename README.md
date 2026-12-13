# Traceview
[Open the live demo](https://toritsuna.github.io/traceview/)


A browser-based process explorer for accounts payable. Inspect 24 synthetic invoice cases, follow rework loops and edit individual observations to see how process variants change.

![Invoice processing workspace](preview.png)

## Run locally

Use Node.js 24 and npm. No credentials or backend required.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm test` for Vitest, `npm run build` for strict TypeScript checks and a production bundle, and `npm run preview` to serve that bundle locally. GitHub Actions repeats installation, tests and build on pushes and pull requests.

## Two-minute walkthrough

1. Start with INV-1048. Matching line items takes 82 of 194 seconds. The green bars encode each step's share of total case time.
2. Select INV-1047. Find the correction request and the three repeated activities. Filter by Excel to see both matching steps in their original positions.
3. Return to INV-1048. Mark matching as automated and save. Manual time falls from 168 to 86 seconds. Total time stays constant until you change the duration.
4. Move a step. The new sequence forms a separate variant. Export JSON to inspect the whole selected case, including hidden steps. Reset all cases to restore the seed data.

## Design

- `src/model.ts` defines the event schema, deterministic fixtures, ordered path grouping, validation and immutable moves.
- `src/App.tsx` owns the cases and view controls. Editor keeps an isolated draft. Switching steps discards unsaved fields. Add, move and delete apply immediately. Reordering is disabled when events are hidden.
- `src/storage.ts` checks the versioned local snapshot before use. Corrupt snapshots fall back to fixtures. If writes fail, a warning appears and the session continues in memory.
- Tests exercise domain invariants and user interactions through React Testing Library and jsdom.

Each case is a sequential list. Duration sums active seconds and excludes waiting and parallel work. Variants compare ordered pairs of application and trimmed, lowercased activity name. Repetitions matter. Time and execution mode do not affect grouping. Variant numbers reflect current frequency rank and can change after edits.

The workload suggestion identifies the longest individual manual event. It does not estimate savings or automation feasibility. Everything stays in this browser unless you export a file. There is no desktop capture, synchronization or audit history. Use synthetic data only.

## Background

Inspired by [Mimica's public overview of Miner and Mapper](https://www.mimica.ai/product). This independent learning project uses invented data and transparent rules. It has no affiliation with Mimica.
