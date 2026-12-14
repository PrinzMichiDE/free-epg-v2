# Notes

## 2026-12-13 — Docker web build red on `7ab4b09`

- `Docker Publish` (web job) failed for commit `7ab4b09` because the new `apps/web/src/app/api/channels/[xmltvId]/route.xml.ts` imported non-existent exports (`channels`, `epgDataDir` from `@/lib/epg-paths`) and used `eq` without importing it, so `next build` type-check failed.
- Removed the broken route. It was redundant: `/api/epg/[country]` already serves raw XMLTV and `.gz`, and the route never built successfully.
- CI did not catch it because CI ran typechecks for packages/worker but not for the web workspace, and did not run the Next.js web build; only Docker Publish built the web image.
- Follow-up: CI now also runs `npm run typecheck -w @freeepg/web`. A full `next build` is still only covered by the Docker workflows.

## 2026-12-07 — Web build pre-existing failure

- `npm run build -w @freeepg/web` (`next build`, Next 16.4.3 / Turbopack) fails during "Collecting page data" with `Failed to collect page data for /api/admin/audit` (and can surface on other admin API routes).
- Reproduced on the previous commit (`8f9f767`) in a clean temp clone with the same install/build steps, so this is not caused by the channel-search UX change.
- CI workflow (`.github/workflows/ci.yml`) currently runs package builds, web lint script, package typechecks, and package tests; it does not run the Next.js web build. All CI-configured checks pass locally for this change.
