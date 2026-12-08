# Notes

## 2026-12-07 — Web build pre-existing failure

- `npm run build -w @freeepg/web` (`next build`, Next 16.4.3 / Turbopack) fails during "Collecting page data" with `Failed to collect page data for /api/admin/audit` (and can surface on other admin API routes).
- Reproduced on the previous commit (`8f9f767`) in a clean temp clone with the same install/build steps, so this is not caused by the channel-search UX change.
- CI workflow (`.github/workflows/ci.yml`) currently runs package builds, web lint script, package typechecks, and package tests; it does not run the Next.js web build. All CI-configured checks pass locally for this change.
