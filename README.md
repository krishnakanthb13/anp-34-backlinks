# Backlinks Plugin for Amplenote

See every note that links to the current note — with the linking excerpts — in one report you can file as a new note or download as Markdown.

## Quick Start

**Install:** [Amplenote Plugins](https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc) — or install manually:

1. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named "Backlinks Plugin").
2. **Setup Metadata Table**: At the very top of the note, create a table with the following rows:

| Field | Value |
| :--- | :--- |
| name | Backlinks |
| description | Shows all backlinks to a note, with excerpts. Insert the report into a new note or download it as Markdown. |
| instructions | Open any note, run the Backlinks note option, then choose "Insert into New Note" or "Download Markdown". |
| icon | link |

3. **Insert Code Block**: Below the table, create a single Javascript code block (type ` ```javascript `).
4. **Paste Compiled Code**: Copy the content from `build/backlinks.compiled.js` and paste it inside that code block.
5. **Activate**: Go to **Account Settings** -> **Plugins**, and select the note you just created.

## Features

Run this plugin as a **note option** on any note:

- **Note not found**: if the note no longer exists (deleted/stale UUID), you get a "Note not found" alert.
- **No backlinks**: you get a simple "Note has no backlinks" alert.
- **Has backlinks**: you get one consolidated report listing, for each source note, its name, tags, and the backlink excerpts found in it — followed by a target trailer (target note name, tags, UUID). You then choose:
  - **Insert into New Note** (`post_add`): creates a new note titled `<Note Name> - Backlinks`, tagged `-reports/-back-links`, containing the full report. Reports over Amplenote's 100,000-character insert limit are refused with a pointer to Download; if an insert fails, the freshly created note is deleted again.
  - **Download Markdown** (`download`): downloads the same report as `<Note Name>.md` (via `app.saveFile` when available, with an anchor fallback).
- **One source fails**: that note appears as a warning section in the report instead of discarding the whole report.
- **Progress**: while excerpts load, a `Loading backlinks i/n...` status is shown when the host supports it.
- **Dismissing the dialog** (Esc/backdrop) closes it without creating or downloading anything.

Note names and tags are normalized to a single line, and excerpt lines that are only a Markdown horizontal rule are escaped so they cannot be mistaken for report section separators.

## Configuration

This plugin has **no settings** — nothing is read from `app.settings`. Behaviour is fixed by the constants in `lib/constants.js`:

- Alert title: `Backlinks Plugin`
- New-note tag: `-reports/-back-links`; title suffix: ` - Backlinks`
- Section separator between report entries: a Markdown horizontal rule (`---`)
- Fallback note title/filename when a note has no name: `Untitled`
- Insert safety limit: `100000` characters (Amplenote's `insertNoteContent` limit)
- Generated filename cap: `200` characters (reserved Windows names are prefixed with `_`)

To change these, edit `lib/constants.js` and rebuild (below).

## API Reference / Documentation

- **[CODE_DOCUMENTATION.md](./CODE_DOCUMENTATION.md)** — module map, data flow, error-handling and build details.
- **[DESIGN_PHILOSOPHY.md](./DESIGN_PHILOSOPHY.md)** — why the plugin is shaped the way it is.
- **[SECURITY.md](./SECURITY.md)** — security audit, including the download-filename sanitization fix and accepted-warning dispositions.
- **[ds.md](./ds.md)** — code audit & remediation record: findings F1–F19, their fixes, verification results, and known follow-ups.
- **Video walkthrough:** [Watch on YouTube](https://youtu.be/RQszf7PUsMA)

### Development

From the repository root:

```bash
# Build the single-file plugin bundle -> build/backlinks.compiled.js
node esbuild.js 34

# Run the test suite (91 tests, 7 suites)
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-34-backlinks/test" --verbose

# Lint the plugin sources and tests
npx eslint "anp-34-backlinks/backlinks.js" "anp-34-backlinks/lib" "anp-34-backlinks/test"
```

## Contributing & License

Contributions follow the repo-wide plugin lifecycle: modularize → refactor → prettify → security → test → bundle. Keep the entry file slim, `app.*` calls confined to `lib/backlinksApi.js`, and formatting pure in `lib/formatBacklinks.js`.

Licensed under the GNU General Public License v3.0 — see [LICENSE](./LICENSE) (Copyright (C) 2026 Krishna Kanth B).

## Changelog

## [Unreleased]
### Added
- Modular `lib/` structure (constants, formatting, Amplenote API wrappers, Markdown download, note-option handler) with a slim entry point.
- 91 Jest tests across 7 suites covering happy paths, edge cases, error handling, and regressions, plus test log/report artifacts.
- `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, and `SECURITY.md`.
- `ds.md` — audit & remediation record (findings F1–F19 with fixes, verification, and follow-ups).
- `bundleSync.test.js`, which fails if the committed bundle drifts from the current source.
### Changed
- API failures surface contextual `Backlinks: failed to …` errors (original error preserved as `cause`); non-Error thrown values are rendered as readable detail instead of `[object Object]`.
- Report formatting now uses `Note Tags:` with comma-separated tags, a `Target Note` trailer, single-line name/tag normalization, and escaped horizontal-rule lines in excerpts.
- Downloads prefer the documented `app.saveFile` API and fall back to the anchor/blob path, revoking the object URL in a `finally` block.
- A single failed source now degrades to a warning section in the report instead of aborting the whole report; progress is reported via `app.context.setStatus` when available.
### Fixed
- A `null` result from `app.findNote` now shows a "Note not found" alert instead of throwing a `TypeError`.
- A `null` note name now falls back to `Untitled` for the created-note title and download filename.
- Reports over the 100,000-character insert limit are refused with guidance instead of failing after the note is created.
- A failed insert deletes the freshly created note again (best-effort) so no orphan note is left behind; a missing `createNote` UUID is reported clearly.
- Non-array backlink results are treated as no backlinks instead of being iterated character-by-character.
- Download filenames are sanitized at the download sink (path separators and Windows-invalid characters, control characters, trailing dots/spaces, reserved device names, and length), preventing directory components or unusable names from reaching the filesystem.
- `app.alert` returning a zero-based action index (older hosts) is mapped to Insert/Download instead of being ignored.
- ESLint is clean for the entry, `lib/`, and `test/`.
