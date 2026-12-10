# Code Audit & Remediation — `anp-34-backlinks`

**Status:** ✅ **COMPLETED** — all findings fixed, documented, or explicitly accepted
**Original audit date:** 2026-12-10
**Remediation date:** 2026-12-10
**Scope:** `backlinks.js`, `lib/**` (5 modules), `build/backlinks.compiled.js`, `test/**`, docs
**Method:** full source read-through; Amplenote API contract cross-check against `amplenote_references/`; Jest; ESLint; bundle regeneration + freshness guard; ad-hoc reasoning about documented edge conditions.

---

## 0. Final verification

| Check | Before | After |
| :--- | :--- | :--- |
| Jest (`anp-34-backlinks/test`) | ✅ 6 suites / 54 tests | ✅ **7 suites / 91 tests** |
| ESLint (`backlinks.js`, `lib`, `test`) | ❌ 1 error (`no-useless-escape`) | ✅ **clean (exit 0)** |
| Bundle ↔ source | in sync by inspection | ✅ **regenerated + `bundleSync.test.js` guard** |
| Null `findNote` / null `name` | unhandled crash / `"null.md"` | ✅ guarded with friendly fallbacks |
| Insert > 100k / insert failure | fail after note creation / orphan note | ✅ pre-check + rollback |
| Per-source failure | aborts whole report | ✅ warning section + progress |
| Download | DOM-only, no `finally`, basic sanitizer | ✅ `app.saveFile` preference, `finally`, hardened sanitizer |
| API contract coverage | partial | ✅ null/name/handles/index/size/rollback paths tested |

Post-remediation run:

```text
Test Suites: 7 passed, 7 total
Tests:       91 passed, 91 total
Snapshots:   0 total
Time:        ~3.6 s
Ran all test suites matching /anp-34-backlinks\\test/i.

eslint backlinks.js lib test -> exit 0 (0 problems)
node esbuild.js 34 -> build/backlinks.compiled.js regenerated
```

---

## 1. Findings & disposition

| ID | Severity | Finding | Status |
| :--- | :--- | :--- | :--- |
| F1 | 🔴 High | `app.findNote` can return `null`; `noteHandle.name` then throws an uncontextualized `TypeError` | ✅ Fixed |
| F2 | 🟠 Medium | `noteHandle.name` can be `null` → `"null - Backlinks"` / `"null.md"` | ✅ Fixed |
| F3 | 🟠 Medium | `insertNoteContent` throws above 100k chars; large reports fail after creation | ✅ Fixed |
| F4 | 🟠 Medium | Insert failure leaves an orphan note | ✅ Fixed |
| F5 | 🟠 Medium | `createNote` return UUID not validated | ✅ Fixed |
| F6 | 🟡 Low | Non-array truthy backlink result iterated char-by-char | ✅ Fixed |
| F7 | 🟡 Low | Serial all-or-nothing fetch; no progress feedback | ✅ Fixed (degradation + progress) |
| F8 | 🟡 Low | Filename sanitizer missed control chars / trailing dots / reserved names / length | ✅ Fixed |
| F9 | 🟡 Low | Anchor download not `try/finally`; no `app.saveFile` | ✅ Fixed |
| F10 | 🟡 Low | `app.alert` index returns ignored | ✅ Fixed |
| F11 | 🟡 Low | ESLint failure in tests | ✅ Fixed |
| F12 | 🟡 Low | `Note Tag's` grammar, cramped tags, structure-corrupting rule lines | ✅ Fixed |
| F13 | 🟢 Info | Trailer labeled target note as "Source Note" | ✅ Fixed |
| F14 | 🟢 Info | Missing coverage; duplicate DOM stub; drifting artifacts | ✅ Fixed |
| F15 | 🟢 Info | No bundle freshness enforcement | ✅ Fixed (guard test) |
| F16 | 🟢 Info | Docs overstated current state | ✅ Updated |
| F17 | 🟢 Info | `cause` compatibility; `[object Object]` details | ✅ Fixed |
| F18 | 🟢 Info | Loose `noteUUID` guard | ✅ Fixed |
| F19 | 🟢 Info | Raw HTML passthrough via inserted markdown | ✅ Documented (accepted, verify per host) |

---

## 2. Detailed remediation

### F1 — `findNote` null guard
**Files:** `lib/noteOption.js`, `lib/backlinksApi.js`, `lib/constants.js`
- Added `NOTE_NOT_FOUND_MESSAGE` and a generic `showAlert()` wrapper.
- After `findNoteByUuid`, `if (!noteHandle)` shows the alert and returns **before** touching `noteHandle.name` or the API.
- Tests: `noteOption` not-found (both entry and handler), `findNoteByUuid` null passthrough.

### F2 — `null` note name fallback
**Files:** `lib/noteOption.js`, `lib/constants.js`
- Added `FALLBACK_NOTE_NAME = "Untitled"`; `noteOption` computes `(noteHandle.name ?? "").trim() || FALLBACK_NOTE_NAME` once and uses it for both the created-note title and download filename.
- Tests: null-name insert → `"Untitled - Backlinks"`; null-name download → `"Untitled.md"`.

### F3 — 100k insert limit
**Files:** `lib/noteOption.js`, `lib/constants.js`
- Added `MAX_INSERT_CHARS = 100000` and `buildReportTooLargeMessage()`.
- The Insert branch now refuses an oversized report with an actionable alert steering to Download, instead of creating a note and then failing.
- Tests: 120k-character report → no `createNote`, second alert contains "insert limit"; constants builder test.

### F4 — Orphan-note rollback
**Files:** `lib/backlinksApi.js`
- Added `deleteNoteByUuid()` wrapper.
- `createBacklinksNote()` now deletes the freshly created note (best effort) when `insertNoteContent` fails, then rethrows the original contextual error.
- Tests: cleanup called on insert failure; original error and `cause` preserved; cleanup failure does not mask the insert failure.

### F5 — `createNote` UUID validation
**Files:** `lib/backlinksApi.js`
- After `createNote`, a falsy UUID throws `Backlinks: failed to create backlinks note: createNote returned no note UUID` and skips the insert.
- Test: `createNote → null` → clear error, `insertNoteContent` not called.

### F6 — Backlink handle normalization
**Files:** `lib/noteOption.js`
- `Array.isArray(rawHandles) ? rawHandles : []` before the length check and loop.
- Test: `getNoteBacklinks → "abc"` is treated as no backlinks (no `getNoteBacklinkContents` calls).

### F7 — Per-source degradation + progress
**Files:** `lib/noteOption.js`, `lib/backlinksApi.js`, `lib/formatBacklinks.js`, `lib/constants.js`
- Each source is fetched inside its own `try/catch`; a failure becomes `formatBacklinkFailure()` (a visible warning section) while the rest of the report continues.
- `setStatusMessage()` (best effort, swallows failures) reports `Loading backlinks i/n...` via `app.context.setStatus` when available.
- Serial fetching is retained deliberately (unverified concurrency safety), but is no longer all-or-nothing.
- Tests: one failed source keeps the rest; progress calls `1/2`, `2/2`; failing `setStatus` does not break the report; `formatBacklinkFailure` cases.

### F8 — Filename sanitizer hardening
**Files:** `lib/downloadMarkdown.js`, `lib/constants.js`
- Added `stripControlChars()` (code-point filter, avoids a control-char regex and its lint rule), whitespace normalization, trailing dot/space removal, reserved Windows name prefixing (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`LPT9`), empty-name fallback (`backlinks`), and `MAX_FILENAME_LENGTH = 200` with extension preservation.
- Tests: control chars, trailing dots, reserved names, long names, default name, hostile path characters, normal names unchanged.

### F9 — Download lifecycle + `app.saveFile`
**Files:** `lib/downloadMarkdown.js`, `lib/noteOption.js`
- `downloadMarkdown(app, content, filename)` now prefers the documented `app.saveFile(blob, filename)` and falls back to the anchor/blob path.
- The fallback revokes the object URL in `finally` and only removes the anchor if it was appended.
- Tests: saveFile preference skips the DOM; anchor lifecycle; revoke on append failure; saveFile rejection propagates; handler download via saveFile.

### F10 — Alert index normalization
**Files:** `lib/noteOption.js`
- `normalizeAction()` maps `0 → insert`, `1 → download` in addition to the string values; `null`/`-1`/unknown remain no-ops.
- Tests: alert returning `0` inserts; returning `1` downloads.

### F11 — ESLint failure
**Files:** `test/downloadMarkdown.test.js`, `lib/downloadMarkdown.js`
- Removed the unnecessary escape in a single-quoted string.
- Also replaced the new control-character regex with `stripControlChars()` to satisfy `no-control-regex`.
- Result: `eslint backlinks.js lib test` exits 0.

### F12 — Report formatting/structure
**Files:** `lib/formatBacklinks.js`
- `Note Tag's:` → `Note Tags:`.
- Tags render as a comma-separated list (`a, b`) instead of `a,b`.
- `normalizeInline()` collapses names/tags/error details to one trimmed line.
- `escapeRuleLines()` escapes excerpt lines that are only a horizontal rule (`---`, `***`, `___`) so they cannot split the report.
- Tests: grammar/tag join, newline normalization, rule escaping, null/empty/non-array content.

### F13 — Trailer terminology
**Files:** `lib/formatBacklinks.js`
- Trailer now reads `> Target Note Name/Tags/UUID`, consistent with "source note" meaning a linking note in entries.
- Tests updated accordingly.

### F14 — Tests and artifacts
**Files:** `test/**`
- Test count 54 → 91 across 7 suites.
- Removed the duplicate `installDomStub()` call.
- Refreshed `backlinks.test.log`, `backlinks.test.txt`, `backlinks.test.md`.
- Added coverage for every finding above plus cause preservation.

### F15 — Bundle freshness
**Files:** `test/bundleSync.test.js`, `build/backlinks.compiled.js`
- Rebuilt the bundle with `node esbuild.js 34`.
- `bundleSync.test.js` asserts current symbols are present and removed legacy strings (`Note Tag's`, `Source Note Name`) are absent.
- Documented the rebuild-before-commit requirement in `CODE_DOCUMENTATION.md`/`README.md`.

### F16 — Documentation
**Files:** `README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`, `test/backlinks.test.md`, `test/backlinks.test.txt`
- Test counts, features (not-found, degradation, size guard, progress, `saveFile`), constants, changelog, and error handling updated.
- SECURITY warning 1 moved to **Resolved** and expanded; summary counts corrected.
- Test artifacts no longer claim "no source bugs found"; they document the fixed regressions.

### F17 — Error detail wrapping
**Files:** `lib/backlinksApi.js`
- Added `describeError()`: handles `null`/`undefined` (`unknown error`), strings, `message`, JSON-serializable objects, and circular fallbacks.
- `cause` is assigned directly on the wrapped error for older webview compatibility.
- Tests: string, object, and `null` thrown values.

### F18 — `noteUUID` guard
**Files:** `lib/noteOption.js`
- `typeof noteUUID !== "string" || !noteUUID.trim()` rejects whitespace and non-strings.
- Tests: `""`, `"   "`, `undefined`, `null`, `42`.

### F19 — Raw HTML passthrough
**Files:** `SECURITY.md`
- Documented the remaining trust boundary: excerpt markdown is passed to `insertNoteContent`; GFM generally strips raw HTML, but Amplenote's editor is richer. Recorded a one-time verification recommendation and the accepted disposition for personal-vault use.

---

## 3. Tests added (54 → 91)

| Area | New coverage |
| :--- | :--- |
| Entry | not-found alert; whitespace UUID guard |
| Orchestrator | null note; null name (insert/download); non-array handles; per-source degradation; 100k refusal; index actions; progress; status failure tolerance; `saveFile` path |
| API | null `findNote`; `showAlert`; `setStatusMessage` (missing/swallowing); `deleteNoteByUuid`; create UUID guard; rollback; cleanup failure; non-Error details |
| Formatting | comma tags; single-line names/tags; rule escaping; failure sections; target trailer; fallback name |
| Download | `saveFile` preference; `finally` revoke on append failure; control chars; trailing dots; reserved names; length cap; saveFile rejection |
| Constants | new limits, fallback name, message builders |
| Bundle | freshness markers; removed legacy strings |

---

## 4. Known follow-ups (not defects)

- **F19 raw HTML**: verify once in a real vault whether `insertNoteContent` renders raw HTML from excerpts. If it does and the plugin is distributed to shared/team vaults, either document the insert sink explicitly or strip HTML at the format layer.
- **Root dev-dependency advisories**: unchanged and not shipped; see `SECURITY.md` Warning 3.
- **Optional UX**: for very large reports, show a summary (count + names) in the prompt alert and build the full report only after an action is chosen. Not implemented — the current flow keeps Insert and Download provably identical.
- **Concurrency**: serial fetching is retained by design; if Amplenote concurrency safety is verified later, a bounded `Promise.allSettled` could reduce latency.

---

## 5. What was already good (and remains)

- Clear module boundaries: constants, pure formatting, API wrappers, download, orchestrator.
- Contextual errors with preserved `cause`; fault paths are never swallowed.
- Null-safe formatters and behavior-locked report output.
- Filename defense at the sink.
- API usage matches the reference docs; the only contract gap (null `findNote`) is now closed.

---

*Remediation applied to source, tests, docs, and the compiled bundle. Re-run `node esbuild.js 34` and the test suite before any release commit.*
