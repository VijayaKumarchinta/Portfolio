# V10 validation notes

Current state (branch `main`, after validation integrity work):

- `app/data/v10-layout.ts` is the single source of truth for rooms, doorways,
  exhibits, waypoints, helpers and validation. The old `app/data/jayArchitecture.ts`
  (V9 geometry, different bounds) was removed; every consumer now imports
  `~/data/v10-layout`.
- `app/utils/v10-layout-check.ts` is the standalone layout check (exit 1 on issues).
- `app/utils/v10-layout-regression.cjs` runs the shipped validator against mutated
  copies and asserts each defect is reported (19 checks).
- `check-migration.cjs` verifies `MIGRATION.md` against the layout module.
- `npm run portfolio-v10-validate` runs all three.

Observed defects found and fixed while verifying:

1. The layout module's validator called `getSharedWallSpan` and typed rooms as
   `ArchRoomDef`, neither of which existed in that file. `validateLayout()` threw
   `ReferenceError` when called directly, so `v10-layout-check.ts` passed only
   because it re-implements the checks separately. Fixed by adding the helper and
   the data-driven `validateLayoutData(rooms, doors, exhibits, waypoints)` core.
2. `getSharedWallSpan` returned the span on the wall axis instead of the tangent
   axis, producing false `DOOR_OUT_OF_BOUNDS` on every opening. Fixed to return
   the overlap along the wall tangent.
3. `validateLayoutData` had its parameter names overwritten by a bulk replace, so
   the defaults became `rooms = rooms` and threw
   `ReferenceError: Cannot access 'rooms' before initialization`. Fixed the
   signature.
4. A doorway mutated to a self-connection (`lab` -> `lab`) was reported as
   `MISSING_DOORWAY` because lookup used the expected `from`/`to`. Lookup now
   tries the id first and reports `SELF_CONNECTION`.

Regression coverage: `npm run portfolio-v10-regression` (19 checks) includes
negative tests for missing doorway, wrong axis, wrong wall coordinate, doorway
outside the shared span, incorrect waypoint, disconnected connection, exhibit
outside its room, path crossing a wall, invalid room connection, duplicate
doorway id, missing room, exhibit with unknown room, doorway x/z mismatch, and a
narrow doorway.
