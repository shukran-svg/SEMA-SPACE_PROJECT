# Plan: Fix Vercel build failure from missing DJANGO_SECRET_KEY

## Problem
Vercel build crashes at `semaspace/settings.py:27`:
```
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
KeyError: 'DJANGO_SECRET_KEY'
```
`os.environ[...]` raises when the env var is absent, and `DJANGO_SECRET_KEY` is not configured in Vercel project settings (see `vercel.json` env block which only sets `DJANGO_SETTINGS_MODULE` and `PYTHONPATH`).

## Root cause
Settings use direct dictionary access on `os.environ` with no fallback, and the required secret is not injected into the build/runtime environment.

## Decision
Use `os.environ.get("DJANGO_SECRET_KEY", "<dev-fallback>")` so the build/resolve step does not crash. Keep the real secret out of source control; document that production must set `DJANGO_SECRET_KEY` in Vercel project environment variables.

## Affected files
- `semaspace/settings.py:27` — change `os.environ["DJANGO_SECRET_KEY"]` to `os.environ.get("DJANGO_SECRET_KEY", "<fallback>")`
- `vercel.json` — optional: add `DJANGO_SECRET_KEY` placeholder to `env` block (documented as required for production deployments)

## Validation
1. Re-run Vercel build locally / push to trigger a build; confirm it passes the settings import step.
2. Confirm `python manage.py check` runs without the KeyError.
3. Confirm production deploy sets `DJANGO_SECRET_KEY` in Vercel dashboard (out of scope for code change, but part of rollout).

## Open questions (none blocking)
- Fallback value choice: any non-empty string works for build; must be overridden in prod.