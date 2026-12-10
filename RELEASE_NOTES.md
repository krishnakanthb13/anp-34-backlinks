# Release Notes — Backlinks Plugin

## v0.0.11 (2026-12-10)

🚀 Hardened release: the backlinks report is now resilient to deleted notes, unnamed notes, oversized reports, and individual source failures — with a full test lock-in and a freshness-guarded bundle.

🎬 Watch the walkthrough: https://youtu.be/RQszf7PUsMA · Install: https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc

### 🚀 New Features
- **Note-not-found alert**: if the target note was deleted (or its UUID is stale), you get a clear "Note not found" message instead of a crash.
- **Per-source warning sections**: if one linking note fails to load, it appears as a visible ⚠️ warning in the report while the rest of the report is preserved.
- **Loading progress**: `Loading backlinks i/n...` status messages while excerpts load (where the host supports them).
- **Smarter downloads**: saves via `app.saveFile` when available (cross-platform), with a hardened anchor fallback.

### ⚡ Improvements
- **Report readability**: `Note Tags:` now render as a comma-separated list, names/tags are normalized to a single line, horizontal-rule-only excerpt lines are escaped so they can't split the report, and the trailer is correctly labeled **Target Note** name/tags/UUID.
- **Insert safety limit**: reports over Amplenote's 100,000-character insert limit are refused up front with guidance to use Download instead.
- **Download filename hardening**: control characters stripped, trailing dots/spaces removed, reserved Windows device names prefixed, and length capped while preserving the `.md` extension.
- **Action compatibility**: older hosts returning a zero-based alert index (`0`/`1`) are now mapped to Insert/Download instead of being ignored.

### 🐛 Bug Fixes
- Fixed an uncontextualized `TypeError` when `app.findNote` returned `null` for a deleted/stale note.
- Fixed `"null - Backlinks"` / `"null.md"` outputs for unnamed notes — now falls back to `Untitled`.
- Fixed orphan notes: a failed insert now deletes the freshly created note (best effort) and preserves the original error.
- Fixed silent/incorrect handling when `createNote` returned no UUID — now a clear contextual error, insert skipped.
- Fixed non-array backlink results being iterated character-by-character — treated as no backlinks.
- Fixed `[object Object]` error details — non-Error thrown values (strings, objects, null) are now rendered readably, with the original preserved as `cause`.
- Fixed loose UUID validation — whitespace-only and non-string UUIDs are rejected with a clear error before any API call.

### 📚 Documentation
- README refreshed: install steps, feature and edge-case behavior, configuration constants, development commands, and changelog.
- `CODE_DOCUMENTATION.md`: module map, flow, error-handling policy, build and testing details.
- `DESIGN_PHILOSOPHY.md`: reasoning behind isolation-by-side-effect, graceful degradation, and safety-at-the-sink design.
- `SECURITY.md`: audit with the filename warning resolved/hardened and accepted-warning dispositions recorded.
- `ds.md`: full audit & remediation record (findings F1–F19).

### 🏗️ Infrastructure & Maintenance
- Test suite expanded 54 → **91 tests across 7 suites**, covering every remediation path (null note/name, size guard, rollback, degradation, progress, `saveFile`, sanitizer hardening).
- Added `bundleSync.test.js` freshness guard and regenerated the bundle (`build/backlinks.compiled.js`, 9,514 bytes) — rebuild with `node esbuild.js 34` before committing.
- ESLint clean across entry, `lib/`, and `test/`.
- Added GPL v3 `LICENSE` (Copyright (C) 2026 Krishna Kanth B).
