# Code Documentation - Backlinks Plugin

## Overview
A single-handler (`noteOption`) Amplenote plugin bundled from a flat, single-responsibility `lib/` into one IIFE-wrapped file for injection into a plugin note. Flow: validate the UUID → resolve the target note → load backlink source handles → fetch excerpts per source (a failure becomes a warning section) → format one report → prompt Insert vs Download → guard the insert size → act (or alert when there are no backlinks / the note is gone).

## Core Modules

### Entry (`backlinks.js`)
Three lines: imports `noteOption` and default-exports `{ noteOption }`. Nothing else lives here.

### 1. Orchestrator (`lib/noteOption.js`)
Sequence only — no direct `app.*` or DOM calls. Guards:
- `noteUUID` must be a non-empty string (whitespace-only is rejected).
- `app.findNote` may resolve `null` (deleted/stale note) → a "Note not found" alert, then stop.
- `app.getNoteBacklinks` must normalize to an array; a non-array result is treated as no backlinks.
- A `null`/empty note name falls back to `Untitled` for both the note title and download filename.

It then loops sources sequentially (deliberate, see Design Philosophy), reports `Loading backlinks i/n...` through `app.context.setStatus` when available, and converts a per-source failure into a warning section rather than aborting the report. After appending the target trailer and computing the report once, it prompts and branches:
- **Insert**: if the report exceeds `MAX_INSERT_CHARS` (100,000), it shows an actionable alert and stops; otherwise it creates the note and inserts.
- **Download**: prefers `app.saveFile`, falling back to the anchor/blob path.
- **Dismiss/unknown**: explicit no-op. Zero-based alert indexes (`0`/`1`) from older hosts are normalized to Insert/Download.

### 2. Amplenote API (`lib/backlinksApi.js`)
The **only** module that calls `app.*`:
- `findNote`, `getNoteBacklinks`, `getNoteBacklinkContents`
- `alert` (`promptBacklinkAction`, generic `showAlert`, `showNoBacklinksAlert`)
- `setStatusMessage` (best-effort progress; never throws)
- `createNote` + `insertNoteContent`, with `deleteNote` rollback
- `deleteNoteByUuid`

Every call is wrapped: failures rethrow as `Backlinks: failed to <operation>: <detail>` with the original error preserved as `cause`. Non-Error thrown values are described via `message`, the string itself, or JSON — never `[object Object]`. `createBacklinksNote` validates the UUID returned by `createNote` and, if inserting fails, deletes the freshly created note (best effort) before rethrowing, so no orphan note is left behind.

### 3. Formatting (`lib/formatBacklinks.js`)
Pure functions, no side effects:
- `normalizeInline` collapses names/tags to one trimmed line.
- `formatTags` renders tags as a comma-separated list (`a, b`).
- `escapeRuleLines` escapes lines that are only a Markdown horizontal rule (`---`, `***`, `___`) inside excerpts so they cannot be mistaken for section separators.
- `formatBacklinkEntry` (source name/tags/excerpts).
- `formatBacklinkFailure` (a warning section for a source that could not load).
- `formatSourceTrailer` (quoted **Target Note** name/tags/UUID ending in `---`).
- `joinBacklinkSections`.

Null-safe by construction: optional chaining + `??` defaults and `Array.isArray` guards, so malformed handles render empty/fallback fields instead of throwing or printing `undefined`. Output strings are locked byte-exact by tests.

### 4. Download (`lib/downloadMarkdown.js`)
Owns the only DOM surface. Builds a `Blob` (`text/markdown;charset=utf-8`) and:
1. If `app.saveFile` exists, uses it (cross-platform, including mobile).
2. Otherwise creates a temporary anchor, appends/clicks it, removes it, and revokes the object URL in a `finally` block.

The filename is sanitized **at this sink**: control characters are stripped; `/ \ < > : " | ? *` become `-`; whitespace is normalized; trailing dots/spaces are removed; reserved Windows device names are prefixed with `_`; and the length is capped (`MAX_FILENAME_LENGTH`) while preserving a `.md` extension. See `SECURITY.md`.

### 5. Constants (`lib/constants.js`)
All magic strings and limits in one place: alert preface/messages, insert/download actions (icon/label/value), report tag (`-reports/-back-links`), title suffix, separators, MIME type, download extension, fallback name, insert limit, filename cap, and the `buildLoadingMessage` / `buildReportTooLargeMessage` helpers. The plugin reads no `app.settings`.

## Error Handling
- **Boundary guards**: missing/whitespace/non-string `noteUUID` → clear thrown error before any API call; `null` note → friendly alert; null/non-array backlink list → friendly alert; null name → `Untitled`.
- **API layer**: contextual rethrows with `cause` (see module 2). A failure loading one source's excerpts becomes a warning section in the report rather than discarding every other source.
- **Insert safety**: reports over 100k are refused before creating a note; a failed insert rolls back the fresh note.
- **User dismissal**: `app.alert` returning `null`, `-1`, or an unknown value is a safe no-op; `0`/`1` map to Insert/Download for older hosts.

## Build System
- **Bundler**: repo-root `esbuild.js` — `node esbuild.js 34`
- **Output**: `build/backlinks.compiled.js`
- **Logic**: resolves the `anp-34-*` entry, bundles ESM `lib/` imports, and wraps the default export in an IIFE returning the plugin object for Amplenote's environment.
- **Freshness guard**: `test/bundleSync.test.js` asserts the committed bundle contains current symbols and no removed legacy strings. Rebuild before committing.

## Testing
- **Runner**: Jest (ESM via `--experimental-vm-modules`; the `jest` object is imported from `@jest/globals`).
- **Run**: `npx jest "anp-34-backlinks/test" --verbose` (91 tests, 7 suites — one per source file plus the bundle guard, factory-pattern `app` mocks).
- **Artifacts**: `test/backlinks.test.log`, `test/backlinks.test.txt`, `test/backlinks.test.md` (regenerate when the suite changes).
- **Regression coverage**: null note/name, non-array handles, 100k limit, orphan cleanup, per-source degradation, index actions, sanitizer hardening, contextual-error `cause`, and byte-exact report formatting.
