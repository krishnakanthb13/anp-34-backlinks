# Test Report — backlinks (anp-34)

| Metric              | Result                        |
|:--------------------|:------------------------------|
| Total test suites   | 7 ✅                          |
| Total tests         | 91                            |
| Passed              | 91 ✅                         |
| Failed              | 0 ❌                          |
| Skipped             | 0 ⚠️                          |
| Confidence Score    | 9.5/10                        |
| Regression Coverage | Yes                           |

**Run command:** `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-34-backlinks/test" --verbose`
**Raw output:** [`backlinks.test.log`](./backlinks.test.log) · **Plaintext summary:** [`backlinks.test.txt`](./backlinks.test.txt)

## Suite Details

| Suite | Tests | Coverage |
|---|---|---|
| `bundleSync.test.js` | 2 ✅ | Bundle contains current symbols; removed legacy strings are absent |
| `backlinks.test.js` (entry) | 4 ✅ | Plugin shape (`{ noteOption }` only), delegation, missing/whitespace UUID guard, not-found alert |
| `constants.test.js` | 8 ✅ | Exact constants, progress/too-large message builders, limits, `BACKLINK_ACTIONS` ↔ `ACTION_*` sync |
| `formatBacklinks.test.js` | 20 ✅ | Entry/trailer/join, comma-separated tags, single-line normalization, horizontal-rule escaping, failure sections, null/empty/non-array edges |
| `backlinksApi.test.js` | 25 ✅ | Wrapper args/returns, progress helper, delete/rollback, non-Error details, contextual errors with `cause` |
| `downloadMarkdown.test.js` | 12 ✅ | `app.saveFile` preference, anchor fallback lifecycle, try/finally revoke, sanitizer hardening |
| `noteOption.test.js` | 20 ✅ | Insert/download, null note/name, non-array handles, per-source degradation, 100k guard, index actions |

## Regression Verification

| Regression | Origin | Status |
|---|---|---|
| `findNote` returns null → null deref on `noteHandle.name` | Audit F1 | ✅ Fixed: friendly "Note not found" alert |
| `note.name` is null → `"null.md"` / `"null - Backlinks"` | Audit F2 | ✅ Fixed: `Untitled` fallback |
| Report over 100k fails after note creation | Audit F3 | ✅ Fixed: Insert refused with guidance |
| Orphan note when insert fails | Audit F4 | ✅ Fixed: best-effort `deleteNote` rollback |
| `createNote` returns no UUID | Audit F5 | ✅ Fixed: clear contextual error, insert skipped |
| Non-array backlink result iterated char-by-char | Audit F6 | ✅ Fixed: `Array.isArray` normalization |
| One source failure aborts the report | Audit F7 | ✅ Fixed: per-source warning section; progress via `setStatus` |
| Filename sanitizer gaps | Audit F8 | ✅ Fixed: control chars, trailing dots, reserved names, length |
| DOM-only download / no try-finally | Audit F9 | ✅ Fixed: prefers `app.saveFile`; anchor fallback revokes in `finally` |
| `alert` index return ignored | Audit F10 | ✅ Fixed: 0/1 mapped to insert/download |
| ESLint `no-useless-escape` in tests | Audit F11 | ✅ Fixed |
| Formatting grammar/tags/structure | Audit F12 | ✅ Fixed: `Note Tags:`, comma join, rule escaping |
| Trailer mislabeled "Source Note" | Audit F13 | ✅ Fixed: `Target Note` |
| Missing tests / duplicate DOM stub | Audit F14 | ✅ Fixed: 54 → 91 tests |
| Stale bundle risk | Audit F15 | ✅ Guarded: `bundleSync.test.js` + rebuilt bundle |
| Overstated docs | Audit F16 | ✅ Updated |
| Non-Error error details | Audit F17 | ✅ Fixed: JSON/string fallback |
| Loose UUID guard | Audit F18 | ✅ Fixed: string + trim check |
| Raw HTML passthrough | Audit F19 | ✅ Documented in `SECURITY.md` |

## Notes

- Mocks follow the factory pattern (`makeMockApp(overrides)`) and include only the `app.*` methods each module calls.
- ESLint is clean for `backlinks.js`, `lib/`, and `test/`.
- The bundle was regenerated with `node esbuild.js 34`; `bundleSync.test.js` fails if the committed bundle drifts from source.
