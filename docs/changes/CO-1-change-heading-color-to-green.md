# CO-1: Make the fund amounts consistent for user and admin

## Summary

Remove 404 page; keep static shared fund amounts

## What changed

- `src/lib/fundAmounts.ts` (new): static `GANESH_FUND` and `MARRIAGE_FUND` constants used by both screens.
- `src/components/AdminDashboard.tsx`: removed all `financial_data` reads and writes (`getFinancialData`, `updateFinancialData`), the editable amount inputs, Update buttons and the saved/typed amount state. The management cards and the "Ganesh Fund" / "Marriage Fund" summary cards now show the static amounts.
- `src/components/Home.tsx`: the Ganesh and Marriage tabs now show the same static amounts instead of loading `financial_data`. Media loading is unchanged.
- `src/components/AdminDashboard.test.tsx`: replaced the earlier saved-amount tests (they covered load/save behaviour that was removed).

## Decisions

- Reviewer feedback: the page showed a 404 and asked to remove the data-related code and keep it static for now. The 404 came from the `financial_data` requests, so those are gone from both screens. Users and media loading are untouched.
- Placeholder values: Ganesh 25,500 (target 50,000) and Marriage 1,000, taken from the earlier plan's example. Other fields (contributors, recent support) are 0 / N/A.
- Because both screens read one constant, they cannot differ.
- `getFinancialData` / `updateFinancialData` remain in `src/services/database.ts`, unused, for when the data is wired back.

## How each criterion is met

- Admin and member show the same amounts: `shows the static Ganesh and Marriage amounts on the admin summary cards` and `shows the same amounts on the member Home screen as on the admin dashboard` (both read the shared constants).
- Data-related code removed (no 404): `does not read or write financial data...` (no fund inputs or update buttons; financial-data functions are not used).

## How to verify

`npm test`, `npm run lint`. Run `npm run dev`; admin and member should both show ₹25,500 (Ganesh) and ₹1,000 (Marriage) with no failing network request for `financial_data`.

## Tests

- `npm test`: `node --test` 6 pass; Vitest 13 pass (3 in the new admin file).
- `npm run lint`: the same 4 pre-existing errors and 10 warnings in files I did not touch.
- `npx tsc -p tsconfig.app.json --noEmit`: no errors.
- No browser check was performed.

## Docs updated

- This change note. README needed no change.

## Open questions

- Confirm the placeholder amounts (25,500 and 1,000) are the ones wanted for the static version.

## Follow-up: 404 page still showing

- Cause: `src/App.tsx` had a catch-all `*` route rendering `src/pages/NotFound.tsx`. Any URL other than `/` (a refreshed or deep-linked path, a trailing path from a host) showed "404 Oops! Page not found". The app is a single screen at `/` with state-based views, so no other route exists.
- Fix: removed `src/pages/NotFound.tsx`; `*` now redirects to `/` with `<Navigate replace />`. Removed its entry from `HeadingColors.test.mjs`.
- Test: `src/App.test.tsx` "sends an unknown path to the app instead of a 404 page". `npm test`: node 6 pass, Vitest 14 pass. Lint: same 4 pre-existing errors. No browser check.
