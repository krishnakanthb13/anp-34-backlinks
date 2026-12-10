# Security Audit — anp-34-backlinks
**Date**: 2026-12-10
**Auditor**: Agent
**Scope**: `backlinks.js`, `lib/` (5 modules), `build/backlinks.compiled.js`; dependency audit at repo root per workflow.

## Remediation Update — 2026-12-10 (audit follow-up)
- 🟡 Warning 1 (download filename) **RESOLVED AND HARDENED**: `lib/downloadMarkdown.js` sanitizes at the download sink via `sanitizeDownloadFilename()`. It now also strips ASCII control characters, normalizes whitespace, removes trailing dots/spaces, prefixes reserved Windows device names (`CON`, `PRN`, `AUX`, `NUL`, `COM1`–`LPT9`) with `_`, and caps the length at 200 characters while preserving a short extension. Downloads prefer the documented `app.saveFile` API and fall back to an anchor whose object URL is revoked in `finally`.
- 🟢 Info (raw HTML passthrough) **VERIFIED/DOCUMENTED**: see "Warning 2 — Vault content passthrough". `app.insertNoteContent` receives markdown excerpts unchanged. The plugin creates no HTML, and GFM generally strips raw HTML; because Amplenote's editor is richer than baseline GFM, verify once with an excerpt containing raw HTML before distributing to shared/team vaults. Current disposition: accepted for personal-vault use, documented here.
- Remaining open warnings: 2 (vault content passthrough; root dev-dependency moderate advisories) — maintainer decision, no action taken (see audit notes).

## Warning Impact Assessment — 2026-12-10
Maintainer-reviewed disposition for the two open warnings above. Both are **accepted as-is**; kept here for future reference.

### Warning 2 — Vault content passthrough: Low impact (personal use)
- **Trust boundary**: names, tags, and excerpts originate from notes already in the user's own Amplenote vault that link to the target note; the same content already renders when those source notes are opened.
- **Sinks**: plain-text `app.alert`, Markdown inserted via `app.insertNoteContent` into a new note in the same vault, and a locally downloaded `.md` (via `app.saveFile` or a plugin-generated blob). The plugin builds no HTML and injects nothing into a DOM, so there is no plugin-side XSS sink.
- **Residual risk** requires a chain of conditions: a maliciously crafted note from an untrusted/shared source inside the vault, linking to the target note, plus the user running the plugin and opening the report. Worst realistic outcome: a downloaded `.md` containing remote image/link URLs that ping a server when opened in a viewer that fetches remote resources.
- **Raw HTML caveat**: if `app.insertNoteContent` renders raw HTML embedded in markdown on a given host, an excerpt containing `<img onerror=…>` would become a sink when inserted. GFM generally strips raw HTML; verify once in a real vault before distributing to shared/team vaults. If it renders/executes, either accept explicitly for the relevant distribution or strip HTML tags at the format layer (a deliberate output-fidelity change).
- **Recommendation**: Accept / no action for personal-vault use. Revisit only if this plugin is distributed for shared/team vaults.

### Warning 3 — Root dev-dependency advisories: No impact on plugin/users
- **Why it keeps appearing**: all moderate advisories chain through Jest devDependencies in the single root `package.json`, so the finding is repo-wide (every plugin) and persists until root dependencies are deliberately bumped. This is expected, not a regression.
- **Why it does not affect the shipped plugin**: dev tooling never ships. Users receive only the compiled bundle containing this plugin's own source; no `glob`/Jest code is included, and the plugin declares no dependencies of its own.
- **Headline advisory** (`glob <=14.0.5`, GHSA-c6wh-w8c3-cv3g) requires an attacker-controlled filesystem path during a local Jest run on the maintainer's machine — not reachable by plugin users.
- **Recommendation**: Accept / ignore. Do **not** run `npm audit fix --force` (npm's suggested fix downgrades Jest breaking-change style). Revisit only at a planned repo-wide dependency bump, if CI starts gating on moderate advisories, or if a high/critical advisory ever appears (particularly in build/runtime deps such as `esbuild`, `dotenv`, `dayjs`, `isomorphic-fetch`).

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 2 |
| 🟢 Passed   | 14 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- **Vault content passthrough (by design)** — note names, tags, and backlink excerpts flow unsanitized into the alert text (`lib/backlinksApi.js`), the inserted note Markdown (`lib/backlinksApi.js`), and the downloaded `.md` file, via `lib/formatBacklinks.js`. Names/tags are collapsed to a single line and excerpt rule-only lines are escaped, but excerpt markdown is otherwise passed through. The plugin generates no HTML, so there is no plugin-side XSS sink; this is the plugin's intended function (reporting the user's own vault content). See the raw-HTML caveat above. Not auto-fixed because sanitizing would change output.
- **Root dev-dependency advisories (not shipped)** — `npm audit` at repo root: moderate advisories chain through Jest dev tooling (e.g. `glob <=14.0.5`, GHSA-c6wh-w8c3-cv3g). The plugin declares no dependencies of its own (no `package.json` in the plugin directory) and its bundle contains only plugin source, so these do not ship with the plugin. Repo-level remediation is a maintainer decision; not applied here.

### 🟢 Resolved
- **Unsanitized note name in download filename** — `lib/downloadMarkdown.js` now sanitizes at the sink: control characters stripped; `/ \ < > : " | ? *` → `-`; whitespace normalized; trailing dots/spaces removed; reserved Windows device names prefixed; length capped at 200 characters. Normal names are unchanged and hostile names are neutralized (locked by tests).

### 🟢 Passed
- No hardcoded secrets or tokens: no quoted alphanumeric strings of 20+ characters, and no identifiers matching key/token/secret/password/api_key/auth/credential in plugin sources.
- No `eval()` or `Function()` constructor usage.
- No `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` — the plugin generates no HTML at any point.
- No string-based `setTimeout`/`setInterval` code execution.
- No network calls (`fetch`, `XMLHttpRequest`, `WebSocket`), no external URLs, and no `javascript:` URLs.
- No dynamic `import()`/`require()` of external code and no `process.env` access.
- No web storage (`localStorage`/`sessionStorage`) and no `postMessage` usage.
- Downloads use either `app.saveFile` with a plugin-generated `Blob` or a plugin-generated `blob:` URL revoked after use; no user-controlled URL reaches `href`.
- Plugin surface is `noteOption` only — no `replaceText`/`insertText` handlers, so no user-input-to-HTML vector exists in the entry point.
- No plugin dependencies: no `package.json` in the plugin directory; bundle contains only plugin source code.
- Error messages carry only the user's own note identifiers (UUID/name context) from their own vault; errors are contextualized and never swallowed.
- `noteUUID` is required, string-checked, and trimmed before any API call.
- Insert size is bounded by `MAX_INSERT_CHARS` (100,000) before a note is created; failed inserts roll back the fresh note.
- The compiled bundle is guarded by `bundleSync.test.js` against source drift.
