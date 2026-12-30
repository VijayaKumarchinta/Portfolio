# Portfolio V9 → V10 Migration Notes

## Status
- Branch: `main`
- Last local commit: `d7d65de`
- V10 layout validation: `PASS`

## Change log
- Created `app/data/v10-layout.ts` as the single source of truth for the V10 connected building layout.
- Created `app/utils/v10-layout-check.ts` as a standalone validator that re-implements the authoritative validation logic.
- Created `app/utils/v10-geometry-review.ts` as a read-only review script that prints rooms, doors, waypoints, and exhibits directly from the authoritative module.
- Added `scripts/v10-layout-snapshot.cjs` for machine-readable layout snapshots.
- Added `portfolio-v10-check` to `package.json` so the layout validator can be run from the repo root with `npm run portfolio-v10-check`.

## Current authoritative layout
- Rooms: entrance → studio → experience → workshop → lab → courtyard
- Shared walls are real: entrance↔studio, studio↔experience, experience↔workshop, workshop↔lab, lab↔courtyard
- Workshop-to-lab is now on the shared x wall at `x = 12.8`, centered on the shared z span `[-10.2, -6.2]`, with doorway center `(12.8, -7.8)` and width `2.4`.
- All doorways, waypoints, and exhibits are consistent with the room bounds according to `validateLayout()`.
- Machine-readable snapshot (from committed `scripts/v10-layout-snapshot.cjs`):
  - `DOOR door-workshop-to-lab workshop -> lab axis x coord 12.8 center -7.8 width 2.4 center 12.8 -7.8 from-bounds 2.8 12.8 -10.2 -6.2 to-bounds 12.8 22.8 -10.2 -6.2`
  - `WP 12.8 -7.8 null door-workshop-to-lab`

## Validator result
- `cd F:/Portfolio/app/utils && npx tsx v10-layout-check.ts` → `V10 LAYOUT VALIDATION: PASS`
- `cd F:/Portfolio && npm run portfolio-v10-check` → `V10 LAYOUT VALIDATION: PASS`

## Notes
- The authoritative module exports `validateLayout()`. The standalone checker intentionally re-implements that logic; if they ever disagree, treat the authoritative module as the source of truth.
- This log is a working file and will be updated as the V10 build continues.
