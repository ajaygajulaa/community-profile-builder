# Summary

Make the static demo resilient to old links

# What changed

- Replaced remote database and storage operations with an in-memory store seeded from existing mock data. Removed the Supabase client, configuration, dependency and stale Bun lockfile; npm remains the documented package manager. Removed the external runtime script.
- Validated registration, duplicates and fund inputs; clarified demo password handling, disabled inactive controls, showed gallery empty states and made Home data loads independent with retry. Profile handles absent age and member count. Admin actions report failures, retain saved totals and reset the file picker.
- Gallery actions add filenames only, not file contents. Demo changes are shared within the page session and reset on reload.
- Replaced the app's catch-all 404 screen: old and unknown URLs now replace the history entry and open sign-in. Added a Netlify-compatible SPA rewrite and removed external social image URLs. The reported startup 404 was not reproduced or attributed to a specific host.
- Added an automated built-preview HTTP smoke test for the startup shell, its JavaScript and CSS, favicon, old links and the packaged rewrite.

# Decisions

The human requested removal of all database connections in favor of a static flow, superseding the prior backend verification plan. No authentication, durable storage, actual file upload or production data access is provided. Existing demo credentials and member navigation remain; never use this as a secure application. Fund and gallery placeholder actions remain disabled.

Following the request to use best judgment and test again, chose local Vite development and built preview rather than guessing a hosting platform or changing deployment configuration: both are available, preview uses the actual built assets, and both are safe to verify without remote data. The root and nested paths work there, but this cannot identify or fix a server-level 404 in an unspecified deployment. Direct links require an SPA rewrite on the hosting platform; the checked-in rewrite is for Netlify-compatible hosts. No host can guarantee every possible request avoids a 404.

# How each criterion is met

- Registration and demo sign-in, invalid credentials, member tabs, profile, logout, admin fund edit, member removal and gallery flow: `runs the local registration, member and admin flows without a backend`. Existing `member navigation` tests cover repeat navigation and subsequent sessions.
- Required registration inputs, no age, service errors and duplicate email: `registration` tests; `keeps demo changes in memory, validates them and resets on reload` tests duplicate, invalid, zero, deletion, file type and reload behavior.
- Home independent loading, retry, empty gallery and zero target: `shows independent gallery data on fund failure and retries with zero values`; existing Home tests cover age zero and missing age.
- Admin validation and failure feedback: `reports failed admin actions without claiming success or removing members`.
- Startup and unknown routes: `built preview serves the startup shell, assets and old routes` tests HTTP startup, asset MIME types, nested fallback and the packaged rewrite; `returns an unknown route to the demo sign-in without a 404` tests client-side redirect. Direct requests on other hosts need a host rewrite as described in README. The reported deployment is unverified.

# How to verify

Run `npm ci`, `npm test`, `npm run build`, `npx tsc -p tsconfig.app.json --noEmit`, and `npm run lint`. Run `npm run preview` after building and open its printed Local URL; use the demo credentials shown on the login screen, navigate Home/Profile, and try the admin actions. Reload to reset the demo. No backend configuration is needed.

# Tests

Retest: no application code or tests were changed in this run. On Node 26.14.0 and npm 11.21.3, `npm test` passed (7 node tests and 14 Vitest tests), `npm run build` passed, and `npx tsc -p tsconfig.app.json --noEmit` and `npx tsc -p tsconfig.node.json --noEmit` passed. `npm run lint` still fails with the same three pre-existing errors and 10 warnings listed below. The node tests again emitted the Vite WebSocket port-in-use warning; the build reported outdated Browserslist data. HTTP checks against fresh local dev and built-preview servers returned 200 for root, nested route and favicon; the dev entry module and built JS/CSS also returned 200 with the expected content types. The original deployed 404 and real-browser interaction remain unverified; the component flow runs in jsdom. No tests were added or changed for this retest.

Earlier results:

- `node --test src/components/Preview.test.mjs`: passed before the CSS assertion was added. The final preview test also passed as part of `npm test`.
- `npm test`: passed, 7 node tests and 14 Vitest tests. The pre-existing node tests emit a Vite WebSocket port-in-use warning. Earlier work added static flow, store, Home retry and admin failure tests; updated registration failure to supply valid inputs and added validation and duplicate tests. Updated the unknown-route test for the requested redirect: it failed against the old 404 screen and passed after the fix. Updated the heading-color test to stop requiring a heading in the redirect-only page; all remaining heading checks remain intact.
- `npm run build` and both app and node TypeScript checks: passed. Build reports outdated Browserslist data.
- `npm run lint`: fails on pre-existing errors in `src/components/ui/command.tsx`, `src/components/ui/textarea.tsx` and `tailwind.config.ts`, with 10 existing warnings. The prior `Index.tsx` any error was fixed.
- Built Vite preview HTTP smoke: automated test checks `/`, JavaScript, CSS, favicon, nested route and `_redirects`. Also ran `npm run preview -- --host 127.0.0.1 --port 4179 --strictPort`: root, nested route and favicon returned 200. Vite preview returns the shell for a missing JS asset; production host behavior can differ. Full interaction was tested in jsdom, not a real browser; no browser verification tool was available and no live backend was contacted.
- `npm uninstall` reported 30 dependency audit vulnerabilities; no unrelated dependency upgrades were applied.

# Docs updated

`README.md` documents the demo, credentials, limitations, local preview, deployment rewrite and verification commands. This change note retains the earlier static-demo report.

# Open questions

The reported 404's URL, deployed version and host remain unknown, so the original full-page 404 and its resolution could not be verified. If it persists on a deployment, inspect its address and server/rewrite configuration. Static demo data and file names are intentionally ephemeral; real authentication and persistence would require a separate design.
