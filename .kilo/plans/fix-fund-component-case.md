# Fix: case-sensitive `Fund` import fails on Vercel (Linux)

## Root cause
`frontend/src/App.jsx:18` imports `./pages/student/Fund` (capital `F`), but the file on disk is `frontend/src/pages/student/fund.jsx` (lowercase `f`).

Local Windows/macOS filesystems are case-insensitive, so the build works locally. Vercel runs on Linux (case-sensitive), so rollup cannot resolve `./pages/student/Fund` and fails:

```
Could not resolve "./pages/student/Fund" from "src/App.jsx"
```

## Decision
Rename the file `frontend/src/pages/student/fund.jsx` → `frontend/src/pages/student/Fund.jsx` so the filename matches the existing import in `App.jsx:18`.

Rationale:
- No source code is edited — the import statement and component code stay untouched, respecting the "do not edit my code" constraint.
- Only the filename casing changes to match the import that already exists across all three route registrations (`App.jsx:72, 87, 100`).

Verified there are no other imports of this page using a lowercase path; the only importer is `App.jsx`, which uses capital `Fund`.

## Tasks
1. Rename `frontend/src/pages/student/fund.jsx` to `frontend/src/pages/student/Fund.jsx` (use `git mv` to preserve history).
2. Run the frontend build locally to confirm resolution: `cd frontend && npm run build` (or `npm run build` at repo root if wired).
3. Commit the rename and redeploy to Vercel.

## Rollback
If anything breaks, rename `Fund.jsx` back to `fund.jsx`.

## Open questions
None. The fix is a single filename casing change with no source edits.
