# CO-1: Make the data consistent for the user and admin

## Summary

Show saved fund amounts on admin summary cards

## What changed

- `src/components/AdminDashboard.tsx`: added `savedGaneshAmount` and `savedGoldAmount` state. They are set from the loaded `financial_data` in `loadData`, and updated only after `updateFinancialData` resolves in the Ganesh and Marriage save handlers. The "Ganesh Fund" and "Marriage Fund" summary cards now render these saved values instead of the typed input state. The input boxes stay bound to `ganeshAmount` / `goldAmount`.
- `src/components/AdminDashboard.test.tsx` (new): six Vitest tests covering load, typing, save success (both funds), save failure, and missing data.

## Decisions

- Saved state is separate from the input state, so typing never changes the cards. Only a successful save does.
- Missing amounts fall back to `0`, as before, matching the member Home screen's `'0'` fallback.
- No database or service changes. Reads and writes still use `financial_data` (`current_amount` for `ganesh_chanda`, `total_fund` for `marriage_gold`).
- Failure path: if the save rejects, the saved state is not updated, so the card keeps the previous amount.

## How each criterion is met

The ticket's acceptance criteria were not included in the ticket body; the criteria below are taken from the planner notes.

- Admin cards show the saved amount on load, before typing: `AdminDashboard.test.tsx` > "shows the saved Ganesh and Marriage amounts on load before any typing".
- Typing without saving does not change the Ganesh card: "keeps the Ganesh card at the saved amount while the input is typed but not saved".
- Successful Ganesh save updates the card to the saved value: "shows the saved Ganesh amount on the card after Update Ganesh Chanda Amount succeeds".
- Successful Marriage save updates the card: "shows the saved Marriage amount on the card after Update Marriage Gold Fund succeeds".
- Failed save keeps the previous amount and shows the error toast: "keeps the previous saved amount and shows an error toast when the save fails".
- Missing row shows ₹0: "shows ₹0 on the card when the financial_data row is missing, matching the Home fallback".

## How to verify

1. `npm test`: runs `node --test` and Vitest; all tests should pass.
2. `npm run lint`.
3. Manually: log in as admin, type a new value in a fund input, and confirm the card keeps the old amount. Click the update button and confirm the card changes.

## Tests

Red/green evidence:

- Before the implementation, with the new test file in place, 2 tests failed as intended: "keeps the Ganesh card at the saved amount while the input is typed" and "keeps the previous saved amount ... when the save fails" (the cards followed the typed value). One of my own assertions (`input.value === "99999"`) failed on the number input's leading-zero behavior; I removed that assertion because it tests the input widget, not the requirement.
- After the implementation: `npx vitest run src/components/AdminDashboard.test.tsx` passes 6/6.
- `npm test`: `node --test` 6 pass, 0 fail; Vitest 16 passed across 3 files (6 new).
- `npm run lint`: 4 errors and 10 warnings in the repo, all in files I did not touch (`textarea.tsx`, `toggle.tsx`, `Index.tsx`, `tailwind.config.ts`). The same count applies before my change. `AdminDashboard.tsx` has one pre-existing `react-hooks/exhaustive-deps` warning on `loadData`, which is unchanged.
- TypeScript check (`tsc -p tsconfig.app.json --noEmit`): no errors in AdminDashboard files.

## Docs updated

- None beyond this change note. The README's test section lists the checked features; it was not updated because the new admin test is an additional suite, not a user-facing feature change.

## Open questions

- The ticket body is empty apart from its title; the acceptance criteria come from the planner notes. Confirm they match the intended requirement.
- The pre-existing lint errors (4) are outside this ticket and were left alone.
