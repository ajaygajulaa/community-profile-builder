# CO-11 Set the page language to English

## Summary
Lock in lang="en" on the page html element with a test

## What changed
`index.html` already had `<html lang="en">`; no code change was needed. Added `src/components/PageLanguage.test.mjs`.

## Decisions
Followed the existing PageTitle.test.mjs style (reads index.html).

## How each criterion is met
- html has lang="en": index.html; covered by `html element has lang="en"` in PageLanguage.test.mjs.

## How to verify
`npm test`, or open index.html and check the `<html>` tag.

## Tests
Added PageLanguage.test.mjs; passes (see run below).

## Docs updated
None.

## Open questions
None.
