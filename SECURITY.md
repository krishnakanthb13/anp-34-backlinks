# Security Audit — anp-34-backlinks
**Date**: 2026-12-10
**Auditor**: Agent
**Scope**: `backlinks.js`, `lib/` (5 modules), `build/backlinks.compiled.js`; dependency audit at repo root per workflow.

## Remediation Update — 2026-12-10
- 🟡 Warning 1 (download filename) **RESOLVED**: `lib/downloadMarkdown.js` now sanitizes the filename at the download sink via `sanitizeDownloadFilename()`, replacing path separators and Windows-invalid characters (`/ \ < > : " | ? *`) with `-`. Verified: hostile note names are neutralized, normal names unchanged, Prettier/ESLint clean, bundle rebuilds. Original audit below kept intact.
- Remaining open warnings: 2 (vault content passthrough; root dev-dependency moderates) — maintainer decision, no action taken (see audit notes).

## Warning Impact Assessment — 2026-12-10
Maintainer-reviewed disposition for the two open warnings above. Both are **accepted as-is**; kept here for future reference.

### Warning 2 — Vault content passthrough: Low impact (personal use)
- **Trust boundary**: names, tags, and excerpts originate from notes already in the user's own Amplenote vault that link to the target note; the same content already renders when those source notes are opened.
- **Sinks**: plain-text `app.alert`, Markdown inserted via `app.insertNoteContent` into a new note in the same vault, and a locally downloaded `.md`. The plugin builds no HTML and injects nothing into a DOM, so there is no plugin-side XSS vector.
- **Residual risk** requires a chain of conditions: a maliciously crafted note from an untrusted/shared source inside the vault, linking to the target note, plus the user running the plugin and opening the report. Worst realistic outcome: a downloaded `.md` containing remote image/link URLs that ping a server when opened in a viewer that fetches remote resources.
- **Recommendation**: Accept / no action for personal-vault use. Revisit only if this plugin is distributed for shared/team vaults. If revisited, sanitize at the format layer (strip HTML tags/newlines from names/tags) — noting this changes output fidelity, so it is a maintainer decision at that time.

### Warning 3 — Root dev-dependency advisories: No impact on plugin/users
- **Why it keeps appearing**: all 19 moderate advisories chain through Jest devDependencies in the single root `package.json`, so the finding is repo-wide (every plugin) and persists until root dependencies are deliberately bumped. This is expected, not a regression.
- **Why it does not affect the shipped plugin**: dev tooling never ships. Users receive only the compiled bundle containing this plugin's own source; no `glob`/Jest code is included, and the plugin declares no dependencies of its own.
- **Headline advisory** (`glob <=14.0.5`, GHSA-c6wh-w8c3-cv3g) requires an attacker-controlled filesystem path during a local Jest run on the maintainer's machine — not reachable by plugin users.
- **Recommendation**: Accept / ignore. Do **not** run `npm audit fix --force` (npm's suggested fix downgrades Jest breaking-change style). Revisit only at a planned repo-wide dependency bump, if CI starts gating on moderate advisories, or if a high/critical advisory ever appears (particularly in build/runtime deps such as `esbuild`, `dotenv`, `dayjs`, `isomorphic-fetch`).

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 3 |
| 🟢 Passed   | 11 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- **Unsanitized note name in download filename** — `lib/downloadMarkdown.js:13` (`link.download = filename`, built as `${noteHandle.name}.md` at `lib/noteOption.js:54`). Browsers strip path separators from the `download` attribute and the save dialog shows the final name, so practical risk is negligible; optional hardening is to strip `/` and `\` from the name. Not auto-fixed (behavior decision for maintainer).
- **Vault content passthrough (by design)** — note names, tags, and backlink excerpts flow unsanitized into the alert text (`lib/backlinksApi.js:81`), the inserted note Markdown (`lib/backlinksApi.js:113,118`), and the downloaded `.md` file, via `lib/formatBacklinks.js:19,31`. The plugin generates no HTML, so there is no plugin-side XSS sink; this is the plugin's intended function (reporting the user's own vault content). Noted for awareness if backlinked notes ever come from untrusted/shared sources; sanitizing would change output, so not auto-fixed.
- **Root dev-dependency advisories (not shipped)** — `npm audit` at repo root: 19 moderate, 0 high, 0 critical (info/low also 0). All advisories chain through Jest dev tooling (e.g. `glob <=14.0.5`, GHSA-c6wh-w8c3-cv3g). The plugin declares no dependencies of its own (no `package.json` in the plugin directory) and its bundle contains only plugin source, so these do not ship with the plugin. Repo-level remediation is a maintainer decision (npm's suggested `audit fix --force` is breaking); not applied here.

### 🟢 Passed
- No hardcoded secrets or tokens: no quoted alphanumeric strings of 20+ characters, and no identifiers matching key/token/secret/password/api_key/auth/credential in plugin sources.
- No `eval()` or `Function()` constructor usage.
- No `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` — the plugin generates no HTML at any point.
- No string-based `setTimeout`/`setInterval` code execution.
- No network calls (`fetch`, `XMLHttpRequest`, `WebSocket`), no external URLs, and no `javascript:` URLs.
- No dynamic `import()`/`require()` of external code and no `process.env` access.
- No web storage (`localStorage`/`sessionStorage`) and no `postMessage` usage.
- Download uses a plugin-generated `blob:` URL from its own `Blob` (`lib/downloadMarkdown.js:12`), revoked after use; no user-controlled URL reaches `href`.
- Plugin surface is `noteOption` only — no `replaceText`/`insertText` handlers, so no user-input-to-HTML vector exists in the entry point.
- No plugin dependencies: no `package.json` in the plugin directory; bundle contains only plugin source code.
- Error messages carry only the user's own note identifiers (UUID/name context) from their own vault; errors are contextualized and never swallowed.
