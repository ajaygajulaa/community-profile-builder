# CO-3

## Summary
Remove the phone field from the register screen

## What changed
- `src/components/LoginForm.tsx`: removed the Phone input, its state and the `phone` value sent to `createUser`.
- `src/components/LoginForm.registration.test.tsx`: updated the registration tests.

## Decisions
- Profile page, stored data and server are untouched. `phone` is optional in `User` and the column is nullable.

## How each criterion is met
- Phone not shown on register: "shows the remaining fields without age..." asserts `queryByLabelText("Phone")` is null.
- Not submitted: "submits the other registration values..." expects the payload without `phone`.

## How to verify
Run `npm test`, then open the Register tab. There is no Phone field.

## Tests
Updated the two registration tests. `npm test`: 35 passed. `tsc` is clean and eslint on LoginForm.tsx is clean.

## Docs updated
None needed (README doesn't mention phone).

## Open questions
None.
