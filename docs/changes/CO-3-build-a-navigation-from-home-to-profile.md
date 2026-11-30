# Summary

Make the static demo resilient to old links

# What changed

- Replaced remote database and storage operations with an in-memory store seeded from existing mock data. Removed the Supabase client, configuration, dependency and stale Bun lockfile; npm remains the documented package manager. Removed the external runtime script.
- Validated registration, duplicates and fund inputs; clarified demo password handling, disabled inactive controls, showed gallery empty states and made Home data loads independent with retry. Profile handles absent age and member count. Admin actions report failures, retain saved totals and reset the file picker.
- Gallery actions add filenames only, not file contents. Demo changes are shared within the page session and reset on reload.
- Tracked the visible 404 to the catch-all route: old and unknown URLs now replace the history entry and open sign-in. Added a Netlify-compatible SPA rewrite and removed external social image URLs.

# Decisions

The human requested removal of all database connections in favor of a static flow, superseding the prior backend verification plan. No authentication, durable storage, actual file upload or production data access is provided. Existing demo credentials and member navigation remain; never use this as a secure application. Fund and gallery placeholder actions remain disabled. Direct links require an SPA rewrite on the hosting platform; the checked-in rewrite is for Netlify-compatible hosts. No host can guarantee every possible request avoids a 404.

# How each criterion is met

- Registration and demo sign-in, invalid credentials, member tabs, profile, logout, admin fund edit, member removal and gallery flow: `runs the local registration, member and admin flows without a backend`. Existing `member navigation` tests cover repeat navigation and subsequent sessions.
- Required registration inputs, no age, service errors and duplicate email: `registration` tests; `keeps demo changes in memory, validates them and resets on reload` tests duplicate, invalid, zero, deletion, file type and reload behavior.
- Home independent loading, retry, empty gallery and zero target: `shows independent gallery data on fund failure and retries with zero values`; existing Home tests cover age zero and missing age.
- Admin validation and failure feedback: `reports failed admin actions without claiming success or removing members`.
- Unknown routes: `returns an unknown route to the demo sign-in without a 404` covers a nested old link with a query string. Direct requests need a host rewrite as described in README.

# How to verify

Run `npm ci`, `npm test`, `npm run build`, `npx tsc -p tsconfig.app.json --noEmit`, and `npm run lint`. Start `npm run dev`, use the demo credentials shown on the login screen, navigate Home/Profile, and try the admin actions. Reload to reset the demo. No backend configuration is needed.

# Tests

- `npm test`: passed, 6 node tests and 14 Vitest tests. The pre-existing node tests emit a Vite WebSocket port-in-use warning. Added static flow, store, Home retry and admin failure tests; updated registration failure to supply valid inputs and added validation and duplicate tests. Updated the unknown-route test for the requested redirect: it failed against the old 404 screen and passed after the fix. Updated the heading-color test to stop requiring a heading in the redirect-only page; all remaining heading checks remain intact.
- `npm run build` and both app and node TypeScript checks: passed. Build reports outdated Browserslist data.
- `npm run lint`: fails on pre-existing errors in `src/components/ui/command.tsx`, `src/components/ui/textarea.tsx` and `tailwind.config.ts`, with 10 existing warnings. The prior `Index.tsx` any error was fixed.
- Vite preview HTTP smoke: `/` and `/unknown/nested` return the SPA shell, favicon returns 200, and the build includes `_redirects`. Vite preview also returns the shell for a missing JS asset; production host behavior can differ. Full interaction was tested in jsdom, not a real browser; no browser verification tool was available and no live backend was contacted.
- `npm uninstall` reported 30 dependency audit vulnerabilities; no unrelated dependency upgrades were applied.

# Docs updated

`README.md` documents the demo, credentials, limitations, deployment rewrite and verification commands. This change note retains the earlier static-demo report.

# Open questions

The deployed host and its rewrite configuration have not been verified. Static demo data and file names are intentionally ephemeral; real authentication and persistence would require a separate design.
