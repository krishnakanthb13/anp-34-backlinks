# Design Philosophy - Backlinks Plugin

## Goal
Backlinks are invisible context: a note's inbound links exist, but Amplenote gives no single place to see *who links here and what they actually said*. This plugin makes that context reviewable in one glance — and gets it out of the graph into a durable artifact (a filed note or a Markdown file) when the user wants to keep it.

## Core Ideologies

### 1. One Report, Two Exits
The report is built once, then the user picks its destination: a new tagged note for staying inside Amplenote, or a `.md` download for leaving. Dismissing the prompt is a first-class outcome (do nothing), never an error.
- **Why?**: The insight is transient, but its uses are not. Building the text once and branching only at the exit keeps the Insert and Download paths provably identical.

### 2. Flat, Single-Responsibility Modules
`lib/` is flat with one file per responsibility (constants, formatting, API, download, handler) — no subfolders, because no responsibility yet has more than one file. The entry point is three lines.
- **Why?**: Structure should mirror the code that exists, not an imagined future. A file you can name in one phrase is a file that will stay understandable; grouping happens when a second file earns it.

### 3. Isolation by Side Effect
Pure formatting (`formatBacklinks.js`) touches nothing; the only `app.*` calls live in `backlinksApi.js`; the only DOM lives in `downloadMarkdown.js`. The handler orchestrates and calls nothing directly.
- **Why?**: Side effects are the blast radius. Confining each kind to one small module makes the pure parts trivially testable and the dangerous parts trivially auditable.

### 4. Fail Loudly, Degrade Gracefully
API failures rethrow with context and the original error preserved as `cause` — never swallowed, never replaced by a vague failure. Conversely, states that are *user situations* rather than faults degrade gracefully:
- `null`/stale note → "Note not found" alert.
- `null`/non-array backlink list → friendly no-backlinks alert.
- `null` note name → `Untitled`.
- A single source failing to load → a warning section in the report, not a lost report.
- A report over the 100k insert limit → an actionable alert steering to Download.
- A failed insert → the fresh note is deleted (best effort).
- `alert` index returns and a paused/absent `setStatus` → normalized or ignored safely.
- **Why?**: Silent failure lies to the user; loud failure at true faults plus grace at edge states tells the truth in both directions. Sequential per-source fetching is kept for the same reason: a partial, silently-dropped report would be worse than a slower honest one, and Amplenote API concurrency safety is unverified — but one failed source now degrades visibly instead of hiding the rest.

### 5. Safety at the Sink
Filename characters are sanitized where the download happens, not where the name is produced — the sink is the last line of defense regardless of caller. The sanitizer strips control characters, replaces path separators and Windows-invalid characters, removes trailing dots/spaces, prefixes reserved device names, and caps length.
- **Why?**: Trust boundaries belong at the point of effect. The same principle puts validation at the handler boundary (`noteUUID` required and string-checked), a size guard at the insert boundary, and error context at the API boundary.

### 6. Behavior Locked Before Change
Refactoring, formatting, and hardening were done with the report text locked by tests, then updated deliberately alongside the tests. The bundle is guarded by `bundleSync.test.js` so source and shipped output cannot silently drift.
- **Why?**: A small plugin earns no exceptions. If a "cleanup" changes the report, the tests should say so before a user does.

### 7. Honest Scope
The plugin reports the user's own vault content. It builds no HTML, but excerpt markdown is passed through to note insertion and download; that trust boundary is documented in `SECURITY.md` rather than papered over with sanitization that would change output. Accepted warnings are recorded with their reasoning so future maintainers can revisit them deliberately — not rediscover them by accident.
- **Why?**: Security posture that isn't written down decays into folklore. Documented acceptance beats silent ignorance.
