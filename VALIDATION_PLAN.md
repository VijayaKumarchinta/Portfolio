# Validation tooling

Authoritative layout data: `app/data/v10-layout.ts`.

Checks:

- `npm run portfolio-v10-check` — standalone layout check (`app/utils/v10-layout-check.ts`).
- `npm run portfolio-v10-regression` — negative tests that feed mutated data to the
  shipped validator (`app/utils/v10-layout-regression.cjs`).
- `npm run portfolio-v10-migration` — verifies `MIGRATION.md` against the layout module (`check-migration.cjs`).
- `npm run portfolio-v10-validate` — runs all three in order.

Run from the repo root. `check-migration.cjs` must be run with `npx tsx` because it
imports the TypeScript layout module through the standalone checker's data.

There is no test runner installed and adding one would be a new dependency, so the
regression script is plain TypeScript/Node run through `tsx`.
