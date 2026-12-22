# CO-11 Set the page language to English

## Summary
Lock in lang="en" on the page html element with a test

## What changed
`index.html` already had `<html lang="en">`; no code change was needed. Added `src/components/PageLanguage.test.mjs`.

## Decisions
Reverted `.github/workflows/ci.yml` to match develop: the GitHub App cannot push workflow changes, and this ticket should not touch it. The `CI / fails` job (`echo "Simulated failure" && exit 1`) exists on develop and always fails; it is outside this ticket and needs a human to remove it.
Followed the existing PageTitle.test.mjs style (reads index.html).

## How each criterion is met
- html has lang="en": index.html; covered by `html element has lang="en"` in PageLanguage.test.mjs.

## How to verify
`npm test`, or open index.html and check the `<html>` tag.

## Tests
Added PageLanguage.test.mjs; passes. Full `npm test`: 35 passed.

## Docs updated
None.

## Open questions
The `fails` CI job on develop always fails; someone with workflow permissions must remove it.
