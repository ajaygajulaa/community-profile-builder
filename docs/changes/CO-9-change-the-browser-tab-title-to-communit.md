# CO-9

## Summary
Set browser tab title to Community Profile Builder

## What changed
`index.html` `<title>` is now "Community Profile Builder"; added `src/components/PageTitle.test.mjs`.

## Decisions
Test reads index.html directly, matching the existing node:test style.

## How each criterion is met
Title criterion: `page title reads Community Profile Builder` in PageTitle.test.mjs.

## How to verify
`npm test`, or open the app and read the tab title.

## Tests
New test failed before the change and passed after. Full `npm test`, lint and typecheck results: see run output in the ticket.

## Docs updated
None needed.

## Open questions
None.
