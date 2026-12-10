# Test Report — backlinks (anp-34)

| Metric              | Result                        |
|:--------------------|:------------------------------|
| Total test suites   | 6 ✅                          |
| Total tests         | 54                            |
| Passed              | 54 ✅                         |
| Failed              | 0 ❌                          |
| Skipped             | 0 ⚠️                          |
| Confidence Score    | 9/10                          |
| Regression Coverage | Yes                           |

**Run command:** `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-34-backlinks/test" --verbose`
**Raw output:** [`backlinks.test.log`](./backlinks.test.log) · **Plaintext summary:** [`backlinks.test.txt`](./backlinks.test.txt)

## Suite Details

| Suite | Tests | Coverage |
|---|---|---|
| `backlinks.test.js` (entry) | 3 ✅ | Plugin shape (`{ noteOption }` only), delegation smoke test, missing-UUID guard propagation |
| `constants.test.js` | 5 ✅ | Exact alert texts, action values/list, suffix/tags, separators, MIME/extension; `BACKLINK_ACTIONS` ↔ `ACTION_*` sync |
| `formatBacklinks.test.js` | 15 ✅ | Happy-path formatting (entry/trailer/join), empty tags/contents, null handles, missing tags, null/non-array contents and sections, no-throw robustness |
| `backlinksApi.test.js` | 14 ✅ | Each wrapper's `app.*` arguments and returns, insert ordering, null-alert passthrough, contextual errors with preserved `cause` for every failure point (find, backlinks, contents, alert, create, insert) |
| `downloadMarkdown.test.js` | 6 ✅ | Blob content/MIME type, anchor append→click→remove lifecycle, object-URL revocation, empty/null edges, filename sanitization |
| `noteOption.test.js` | 11 ✅ | Insert flow (byte-exact report, title/tags, inserted content), download flow, empty list alert, dismiss/unknown-action no-ops, missing-UUID throws, contextual error propagation |

## Regression Verification

| Regression | Origin | Status |
|---|---|---|
| Null backlink list crashed at `sourceNoteHandles.length` | Pre-refactor `noteOption` | ✅ Fixed behavior locked in: friendly "Note has no backlinks" alert |
| Raw API errors propagated without context | Pre-refactor `backlinksApi` | ✅ Locked in: `Backlinks: failed to …: <msg>` with original error as `cause`, nothing swallowed |
| Unsanitized note name in download filename (SECURITY.md Warning 1) | Security audit | ✅ Locked in: `/ \ < > : " \| ? *` → `-`; normal names unchanged |
| Report formatting drift through refactor/prettify | Modularize → refactor → prettify chain | ✅ Locked in: byte-exact expected report asserted in insert and download flows |

## Notes

- **No source bugs found** — all failures during generation were test-harness issues (Jest ESM requires importing `jest` from `@jest/globals`; fixed in the test files only). No source files were modified.
- Mocks follow the factory pattern (`makeMockApp(overrides)`) and include only the `app.*` methods each module actually calls.
- Confidence is 9/10 rather than 10/10: coverage spans happy path, edge cases, error handling, and regression across all six source files, but the internal `contextualError`/`sanitizeDownloadFilename` helpers are exercised only indirectly through their public callers.
- ⚠️ **Reminder:** commit the `test/` files in this directory — they are the source of truth for verification before bundling.
