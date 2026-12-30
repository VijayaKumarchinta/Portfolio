# Portfolio V10 — Architectural Migration Notes

## Status
- `PHASE 1 COMPLETE — AUDIT VERIFIED`

## Working tree
- Branch: `main`
- HEAD: `d6b8b98`
- Remote: `origin` (fetch/push)
- Untracked files preserved: `full-qa.cjs`, `inspect-runs.cjs`, `smoke.cjs`, `MIGRATION.md`

## Phase 1 summary
- The V9 app already uses a single connected architectural building with real wall cutouts.
- The split-screen feel is a layout, camera, and staging question, not a disconnected-scene question.
- Primary reusable source of truth: `app/data/jayArchitecture.ts`.
