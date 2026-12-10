# Code Documentation - Backlinks Plugin

## Overview
A single-handler (`noteOption`) Amplenote plugin bundled from a flat, single-responsibility `lib/` into one IIFE-wrapped file for injection into a plugin note. Flow: resolve target note → load backlink source handles → fetch excerpts per source → format one report → prompt Insert vs Download → act (or alert when there are no backlinks).

## Core Modules

### Entry (`backlinks.js`)
Three lines: imports `noteOption` and default-exports `{ noteOption }`. Nothing else lives here.

### 1. Orchestrator (`lib/noteOption.js`)
Sequence only — no direct `app.*` or DOM calls. Guards first: missing `noteUUID` throws; empty **or null** backlink list short-circuits to the no-backlinks alert. Otherwise it loops sources (sequential `await` per source — deliberate, see Design Philosophy), appends the source trailer, computes the report text once, prompts, and branches on the selected action. A dismissed/unknown action is an explicit no-op.

### 2. Amplenote API (`lib/backlinksApi.js`)
The **only** module that calls `app.*`: `findNote`, `getNoteBacklinks`, `getNoteBacklinkContents`, `alert` (prompt + no-backlinks), `createNote` + `insertNoteContent`. Every call is wrapped: failures rethrow as `Backlinks: failed to <operation>: <detail>` with the original error preserved as `cause` — errors are contextualized, never swallowed.

### 3. Formatting (`lib/formatBacklinks.js`)
Pure functions, no side effects: `formatBacklinkEntry` (source name/tags/excerpts), `formatSourceTrailer` (quoted source name/tags/UUID ending in `---`), `joinBacklinkSections`. Null-safe by construction: optional chaining + `??` defaults and `Array.isArray` guards, so malformed handles render empty fields instead of throwing or printing `undefined`. Output strings are locked byte-exact by tests.

### 4. Download (`lib/downloadMarkdown.js`)
Owns the only DOM surface: builds a `Blob` (`text/markdown;charset=utf-8`), clicks a temporary anchor, removes it, and revokes the object URL. The filename is sanitized **at this sink** (`sanitizeDownloadFilename` replaces `/ \ < > : " | ? *` with `-`) so a note name cannot smuggle path separators into the download — see `SECURITY.md` Warning 1.

### 5. Constants (`lib/constants.js`)
All magic strings in one place: alert preface/message, insert/download actions (icon/label/value), report tag (`-reports/-back-links`), title suffix, separators, MIME type, download extension. The plugin reads no `app.settings`.

## Error Handling
- **Boundary guards**: missing `noteUUID` → clear thrown error before any API call; null/undefined backlink list → friendly alert (this was a crash on `.length` before the guard).
- **API layer**: contextual rethrows with `cause` (see module 2). A failure loading one source's excerpts aborts the report with the source named in the message, rather than silently dropping it.
- **User dismissal**: `app.alert` returning `null`/unknown is a safe no-op — nothing is created or downloaded.

## Build System
- **Bundler**: repo-root `esbuild.js` — `node esbuild.js 34`
- **Output**: `build/backlinks.compiled.js`
- **Logic**: resolves the `anp-34-*` entry, bundles ESM `lib/` imports, and wraps the default export in an IIFE returning the plugin object for Amplenote's environment.

## Testing
- **Runner**: Jest (ESM via `--experimental-vm-modules`; the `jest` object is imported from `@jest/globals`).
- **Run**: `npx jest "anp-34-backlinks/test" --verbose` (54 tests, 6 suites — one per source file, factory-pattern `app` mocks).
- **Artifacts**: `test/backlinks.test.log`, `test/backlinks.test.txt`, `test/backlinks.test.md`.
- **Regression coverage**: null-list crash, contextual-error `cause`, filename sanitization, and byte-exact report formatting.
