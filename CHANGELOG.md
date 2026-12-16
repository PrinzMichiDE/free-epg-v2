# Changelog

All notable changes to FreeEPG are documented here. Detailed compliance-oriented entries live in [`internal-docs/prozesse/changelog.md`](internal-docs/prozesse/changelog.md).

## 2026-12-08 — TV Player power UX

### Added
- TV player "Continue watching" resume action and recent-channel quick access.
- Shareable player state via URL (`channel`, `q`, `fav`, `country`) and copy-link action for the current channel.
- Clear-filters action and visible result count in the channel browser (desktop + mobile drawer).

### Changed
- Player channel browser keeps mobile/desktop filter UX consistent and lazy-loads channel logos.
- Player controls use localized mute/volume labels; keyboard shortcuts avoid hijacking focused buttons/inputs.

## 2026-12-08 — Web build stability

### Fixed
- Marked admin/auth API routes as dynamic and deferred production auth-env validation outside Next.js build phase, fixing Next.js data-collection build failures on admin/auth routes.

## 2026-12-08 — Programme guide UX polish

### Added
- Programme guide shows live result count and a clear-filters action.
- Programme guide filters (`q`, `country`, `when`, `page`) are synced to the URL for shareable links.

### Changed
- Programme guide empty/loading states clarified and channel logos lazy-loaded.

## 2026-12-08 — CI security gate fix

### Fixed
- Upgraded `drizzle-kit` in `@freeepg/db` to `^0.31.11` to resolve the high-severity advisory blocking the CI audit gate.

## 2026-12-16 — Language switcher keyboard semantics

### Fixed
- Replaced the language switcher's hand-rolled `listbox`/`option` roles with a disclosure-style popup of native buttons marked with `aria-current`.
- The switcher now closes on Escape and returns focus to its trigger, including after a language is selected.

## 2026-12-16 — Localized pagination landmarks

### Fixed
- Channel and programme pagination `<nav>` landmarks now use a translated label in every locale instead of a hardcoded English "Pagination".
- Added a regression guard so new paged views keep naming their pagination landmark through the locale catalog.

## 2026-12-15 — Stable form status announcements

### Fixed
- M3U upload, custom list builder, and takedown form now keep alert/status regions in the DOM so errors and success messages are announced reliably.
- The M3U URL import button shows progress while a request is running.

## 2026-12-14 — Locale-aware formatting

### Fixed
- Channel, playlist and country counts now use the selected locale instead of always formatting as German.
- Last-update dates follow the selected locale; invalid date values render a dash instead of throwing.

## 2026-12-14 — Admin login form

### Fixed
- Admin login form is localized and uses real `<label>` elements instead of placeholders.
- Sign-in now reports failures in an alert and disables the submit button while in progress.
- `callbackUrl` is restricted to a local path before navigation; the loading fallback is localized too.

## 2026-12-14 — Admin dashboard

### Fixed
- Admin dashboard labels and job triggers are localized instead of hard-coded German.
- Dashboard now shows loading, error and retry states, and announces job trigger results.
- Stats use the selected locale for number formatting; navigation is a labelled `<nav>` and actions use the shared button component.

## 2026-12-14 — Admin takedown requests

### Fixed
- Takedown request list and detail view are fully localized, including status labels and field names.
- Added loading, empty and retryable error states for loading and status updates.
- Replaced the custom overlay with a native `<dialog>` that restores focus to its trigger, and guards target URLs before rendering them as links.
- Dates now use the selected locale, and table headers have proper scopes.

## 2026-12-14 — Admin health page

### Fixed
- System health page is localized, including status labels, deployment fields and timestamps.
- Added loading, empty and retryable error states; refresh uses the shared button.
- Removed duplicated fetch logic and the hard-coded German error message.

## 2026-12-14 — Admin jobs and analytics states

### Fixed
- Admin job history and analytics pages are localized and now show loading, empty and retryable error states.
- Job timestamps use the selected locale instead of a fixed `de-DE` format.
- Table headers have proper scopes, and chart values are formatted for the selected locale.

## 2026-12-14 — Footer legal links

### Fixed
- Footer legal links use translated labels instead of fixed German text.

## 2026-12-14 — Localize player integration docs

### Fixed
- Dispatcharr, Emby/Jellyfin and Enigma2/Rytec documentation pages are fully localized instead of German-only.
- Examples, URLs and code identifiers stay in the markup so the endpoint guard test keeps covering them.

## 2026-12-14 — Localize core documentation pages

### Fixed
- The docs overview, XMLTV, Kodi and API reference pages no longer hardcode German copy; they use the shared translations.
- Internal documentation links use Next.js `Link`, and API tables have proper column headers.

## 2026-12-14 — Documentation endpoint check

### Fixed
- The docs overview linked to `/api/epg.xml`, which has no route or rewrite; it now points to the real global feed at `/api/epg`.
- Added a regression test that every documented API endpoint matches an actual route or rewrite.

## 2026-12-14 — Custom list EPG URLs

### Fixed
- Saved custom lists return EPG URLs with a `.xml` suffix; the EPG route now normalizes that suffix so the copied URL resolves instead of returning 404.
- Added regression tests for the published `.xml` and `.xml.gz` URL forms.

## 2026-12-14 — Theme toggle accessibility

### Fixed
- Theme toggle labels are localized and the icons are hidden from screen readers.
- The button now meets the 44px touch-target size.
- Removed an unused system-theme check from the toggle component.

## 2026-12-14 — Localize docs navigation and M3U guide

### Fixed
- Documentation navigation labels and the M3U setup guide are translated instead of German-only.
- Removed the decorative uppercase treatment from the docs sidebar label.

## 2026-12-14 — i18n catalog tests

### Fixed
- Added regression tests that every locale defines every message key and that interpolation and fallbacks work.

## 2026-12-14 — Takedown form localization

### Fixed
- The takedown form is fully localized (German and English) and no longer mixes German labels with English API messages.
- Required fields are announced to screen readers, and success/error messages use live regions.
- Form controls now use the shared button and color tokens.

## 2026-12-14 — CI web typecheck

### Fixed
- CI now typechecks the web workspace, so TypeScript regressions in app routes are caught before the Docker build.

## 2026-12-14 — Search error states

### Fixed
- Channel and programme searches now show a localized error with a retry button when the API fails, instead of silently showing an empty result list.
- Added a reusable `LoadError` component for list-style pages.

## 2026-12-14 — Custom list builder feedback

### Fixed
- Channel search and list saving now show loading, empty, and error states instead of failing silently.
- Selected channels can be removed, and inputs have proper labels plus touch-sized controls.
- The saved EPG URL is absolute and copyable, with success/error feedback.
- All list builder copy is localized (German and English).

## 2026-12-14 — Localize EPG feed panel

### Fixed
- The shared EPG feeds panel (country detail pages) no longer hardcodes German labels and descriptions; all copy is translated.
- The channel-map template label now includes the country code through an i18n parameter.

## 2026-12-14 — M3U upload feedback and localization

### Fixed
- Failed uploads now show a readable error and the loading state is always cleared.
- Oversized files are rejected locally with a clear message instead of a silent failure.
- The URL field has a screen-reader label and the import controls use the shared button styling.
- All upload-page copy is localized; German and English translations were added.

## 2026-12-13 — M3U review page resilience

### Fixed
- Missing, invalid, and expired M3U playlists now show a readable message instead of crashing the page or loading forever.
- The match summary no longer shows `NaN%` for playlists without entries.
- Match status is labelled in text instead of only symbols, so it is readable for screen readers and colour-blind users.
- The review table scrolls sideways on small screens and long tvg names/IDs wrap instead of overflowing.
- Review page strings moved into the i18n catalog; added helper tests for match rate and status buckets.

## 2026-12-13 — Localize the XML feed URL box

### Fixed
- The shared XML feed box (playlist and country pages) no longer hardcodes German copy; all labels and the copy-failure message come from the i18n catalog.
- Copy success is announced to screen readers.
- Removed a redundant 44px minimum height that conflicted with the shared button sizing.

## 2026-12-13 — Admin audit log hardening

### Fixed
- Admin audit log now shows loading and error states instead of an empty table when the request fails, with a retry action.
- Dates follow the selected interface language instead of a hardcoded `de-DE` format.
- Added a screen-reader caption and column scopes to the audit table, and made long actor/action values wrap.
- Audit metadata is now visible per entry behind a details disclosure.
- Moved the audit page strings into the i18n catalog (German and English).

## 2026-12-13 — Fix home quick-start endpoints

### Fixed
- Home quick-start copy buttons now use the real public paths (`/api/epg/…`, `/api/epg/rytec/…`, `/api/playlists/…`) instead of broken legacy URLs.
- Added a unit test for the sample endpoint paths.

## 2026-12-13 — Fix Docker web build regression

### Fixed
- Removed an unused, broken channel XML route that failed `next build` type-checking and broke `Docker Publish` for the web image.
- Documented the gap between CI checks and the Docker web build in `NOTES.md`.

## 2026-12-10 — Playlist & country error localization

### Changed
- Localized country error page and playlist detail/world pages (DE/EN keys; other locales use EN fallback) instead of hardcoded German strings.
- Playlist detail numbers use locale-neutral formatting helper.

## 2026-12-09 — Country detail localization

### Changed
- Country detail channel table/pagination/empty-error states use i18n keys instead of hardcoded German text.
- Added server-side i18n helper (`getServerT`) for async server components.

## 2026-12-07 — Channel search UX & cross-navigation

### Added
- Channel search now supports an **EPG-only** filter, live result count, and a clear-filters action.
- Channel search filters (`q`, `country`, `hasEpg`, `page`) are synced to the URL for shareable/bookmarkable searches.
- Channel detail pages link directly to programme search for the selected channel.

### Changed
- `/api/channels` accepts `hasEpg=1` to return only channels with EPG data.
- Channel list empty/loading states clarified; channel website links are validated as http(s) before rendering.

## 2026-07-22 — Daily evolution (admin ops, UX & security)

### Added
- Admin **System Health** panel at `/admin/health` with JWT-protected `/api/admin/health` (DB, Redis, build info, auto-refresh).
- Admin **Audit Log** at `/admin/audit` with `admin_audit_logs` table (migration `0001`) and logging on all job-trigger actions.
- German display names for all 106 EPG countries via `Intl.DisplayNames('de')` fallback in `getCountryName`.
- CI security audit step with `scripts/audit-gate.mjs` (fails on high/critical advisories in workspace direct deps).

### Fixed
- High severity `fast-xml-parser` entity-expansion advisory (GHSA-8r6m-32jq-jx6q) by upgrading to `^5.10.1` in `@freeepg/epg-core`.

### Changed
- Public `/api/health` refactored to shared `system-health` module; admin dashboard links to Health and Audit pages.

## 2026-07-21 — Daily evolution (ops, analytics & security)

### Added
- Dedicated admin login page at `/admin/login` (NextAuth `signIn` target) with shared `AdminLoginForm` component.
- Next.js 16 `proxy.ts` replacing deprecated middleware: server-side admin route protection via JWT, request analytics via `trackRequest`, and `X-Response-Time` headers.
- EPG access helpers (`apps/web/src/lib/epg-access.ts`) with country whitelist and list-ID validation; unit tests for analytics middleware helpers and programme preview batching.

### Fixed
- Programme preview DB bloat: worker now replaces all preview rows per country refresh instead of deleting only future programmes (ended rows no longer accumulate).
- Path traversal on `/api/epg/[country]` and `/api/epg/list/[id]` by validating against `SUPPORTED_EPG_COUNTRIES` and list ID pattern before filesystem access.
- Dead analytics pipeline: web requests are tracked again (Redis buffer → worker flush → admin dashboard).

### Changed
- Admin UI unauthenticated users are redirected to `/admin/login` by proxy instead of inline login on `/admin`.

## 2026-07-20 — Daily evolution (security & lifecycle)

### Added
- Shared outbound URL safety helpers (`apps/web/src/lib/url-safety.ts`) with private-IP/DNS checks, credential rejection, redirect revalidation, and body size limits.
- M3U playlist access helpers and expiry enforcement (`apps/web/src/lib/m3u-access.ts`).
- Worker job `m3u-cleanup` (cron `CRON_M3U_CLEANUP`, default `15 3 * * *`) deleting expired playlist rows and XML artifacts.
- Unit tests for URL safety, M3U access, and cleanup path helpers; CI now runs `npm test` for epg-core, web, and worker.
- Next.js rewrites for `/api/epg/m3u/:id.xml(.gz)`.

### Fixed
- SSRF risk on M3U URL import and stream proxy (literal private hosts, IPv6/ULA/CGNAT, DNS rebinding-style private resolutions, unsafe redirects).
- Unauthenticated writes from M3U rematch into global `m3u_match_overrides` (rematch is playlist-scoped only).
- Expired M3U playlists remained readable indefinitely; reads now return HTTP 410 and cleanup removes them.
- High severity drizzle-orm identifier SQL injection CVE by pinning `drizzle-orm@0.45.2` across workspaces via npm overrides.

### Changed
- M3U uploads enforce 5 MB payload and 5000 entry ceilings.
- Manual rematch requires an existing catalog channel (`xmltvId`).
