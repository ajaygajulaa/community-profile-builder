# CO-2: add SQLite for the small database

## Summary
Replace Supabase with a SQLite-backed API and contributions.

## What changed
- New `server/` (Express + better-sqlite3): schema, seed (admin + both funds), auth, users, funds, contributions, media upload/list.
- Passwords are bcrypt-hashed and checked server-side; the "any password" login, the browser-only admin check and the demo hints in the login form are removed.
- `src/services/database.ts` now uses `fetch` against `/api` (same function names, plus `login`, `logout`, `getContributions`, `addContribution`, `mediaUrl`). Supabase client, types, `supabase/` folder and dependency removed.
- Admin dashboard: record a person's amount per fund; list of per-person amounts and total per fund. Home shows uploaded images/videos.
- Vite proxy, `npm run dev` runs API + web, `.gitignore` ignores `data/` and `uploads/`, README updated.

## Decisions
- Browsers can't run SQLite, so a small local server owns the DB file.
- Opaque session tokens in a `sessions` table (sessionStorage in the browser) protect admin-only routes.
- Admin seeded as `admin@gmail.com` / `admin@123` (override with `ADMIN_PASSWORD`) to keep the existing demo admin.
- Fund cards on admin/Home still show the static `fundAmounts` figures (unchanged scope); contribution totals are shown separately.
- Existing Supabase data is not migrated.
- Existing tests edited because behaviour was meant to change: login tests mock `login` instead of `getUserByEmail`; registration test expects `password` to be submitted; mocks in App/Index/AdminDashboard tests updated.

## How each criterion is met
- Users with passwords: `server.test.ts` "stores a hash that differs from the password…", "logs in with the right password and returns 401…".
- Images/media: "saves the file and metadata and lists newest first", "rejects oversized files".
- Individual amounts and total to admin: "gives correct per-person amounts and totals per fund"; `AdminDashboard.test.tsx` "shows each person's amount and the total per fund".
- Admin-only: "blocks fund edits, member removal…", "logs in the seeded admin".
- Duplicate email: "rejects a duplicate email".

## How to verify
`npm i && npm run dev`, open http://localhost:8080, sign in as admin, add a contribution, upload an image.

## Tests
- Added `server/server.test.ts` (14 tests) and 3 AdminDashboard tests.
- `npm test`: all vitest (31) and node tests pass. `npm run typecheck` and `npm run build` pass.
- `npm run lint`: 4 errors/10 warnings, identical before and after the change (pre-existing, in ui/ and tailwind config).

## Docs updated
README.md.

## Open questions
- Should the static fund figures be replaced by contribution totals?
- Where will the API be hosted in production? Lovable publishing only serves the static front end.

## Rework: make registration and login work (review comment)
- Verified end to end against the real server: `POST /api/register` stores a bcrypt hash and returns a session; `POST /api/login` with the same credentials succeeds.
- `LoginForm` now validates required fields client-side (email + password for sign-in; name, email, password for registration) and shows the server's reason (e.g. "Email already registered", "Invalid email or password") instead of a generic error.
- New tests in `LoginForm.registration.test.tsx`: "requires name, email and password before registering", "requires email and password before signing in", "shows the server's reason when the email is already registered". Existing failure tests now fill the form first.
- `npm test` 6 node + 34 vitest pass; `npm run typecheck` and `npm run build` pass.
