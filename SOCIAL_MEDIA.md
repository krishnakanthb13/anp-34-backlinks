# Social Media Drafts — Backlinks Plugin

## Released: Backlinks v0.0.11

GitHub: https://github.com/krishnakanthb13/anp-34-backlinks
YouTube: https://youtu.be/RQszf7PUsMA
Install: https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc

---

### LinkedIn

```text
Released: Backlinks Plugin v0.0.11 for Amplenote

Your notes link to each other all the time — but until now, there was no single place to see who links to a note, and what they actually said.

The Backlinks plugin fixes that. Run it as a note option on any note and it builds one consolidated report: every linking note, its tags, and the exact excerpts that reference your note — capped by a target-note trailer with name, tags, and UUID.

Then choose where the report goes:
- Insert into New Note: creates "<Note> - Backlinks", tagged -reports/-back-links
- Download Markdown: saves the same report as a .md file

This hardened release adds graceful handling for deleted notes, unnamed notes (now "Untitled"), oversized reports (refused at the insert limit with guidance to Download), and individual source failures (shown as warning sections instead of losing the whole report). Downloads now prefer app.saveFile with a hardened fallback, and filenames are sanitized at the sink.

Under the hood: 91 Jest tests across 7 suites, a bundle freshness guard so shipped code can't drift from source, contextual errors with preserved causes, and a full F1-F19 audit trail in ds.md.

Open source under GPL v3:
https://github.com/krishnakanthb13/anp-34-backlinks

🎬 Watch the walkthrough: https://youtu.be/RQszf7PUsMA
Install the plugin: https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc

#OpenSource #Dev #Update #Amplenote #PKM #NoteTaking #Productivity
```

---

### Twitter/X

```text
🚀 Backlinks v0.0.11 for Amplenote — every linking note, with excerpts, filed or downloaded.

🎬 https://youtu.be/RQszf7PUsMA
💻 https://github.com/krishnakanthb13/anp-34-backlinks
#Amplenote #PKM
```

---

### Bluesky

```text
Released: Backlinks v0.0.11 for Amplenote 🚀

Every note linking to yours — with excerpts — filed as a new note or downloaded as Markdown.

🎬 https://youtu.be/RQszf7PUsMA
https://github.com/krishnakanthb13/anp-34-backlinks
#Amplenote #PKM #NoteTaking
```

---

### Mastodon

```text
🚀 Released: Backlinks Plugin v0.0.11 for Amplenote

Run the Backlinks note option on any note to get one report of every note linking to it — names, tags, and excerpts — then Insert it into a new tagged note or Download it as Markdown.

Hardened: deleted-note alert, Untitled fallback, 100k insert guard with rollback, per-source warnings.

91 tests · bundle freshness guard · GPL v3
🎬 https://youtu.be/RQszf7PUsMA
https://github.com/krishnakanthb13/anp-34-backlinks

#Amplenote #PKM #OpenSource
```

---

### Reddit

**Suggested subreddits:** r/Amplenote, r/PKM, r/NoteTaking, r/Productivity

**Suggested title:** I built a Backlinks report plugin for Amplenote — see who links to a note, with the actual excerpts (v0.0.11, GPL v3)

```markdown
Amplenote notes link to each other constantly, but answering "what links to this note, and what does it say?" meant clicking through every candidate by hand.

So I built the **Backlinks plugin**: run it as a note option on any note and it assembles one report — for each linking note, its name, tags, and the excerpts that mention your note — finished with a target trailer (name, tags, UUID). From there you choose:

- **Insert into New Note** — creates `<Note> - Backlinks`, tagged `-reports/-back-links`, containing the full report
- **Download Markdown** — saves the identical report as `<Note>.md` (via `app.saveFile` where available)

Show, don't tell — a typical report section looks like:

> Note Name: Weekly Review
> Note Tags: reviews, planning
>
> …the excerpt line that links back to the target note…

The interesting engineering was all in the unglamorous edge cases, which this hardening release (v0.0.11) addresses:

- `app.findNote` can return `null` for a deleted/stale note — previously a raw `TypeError`, now a friendly "Note not found" alert.
- Unnamed notes used to produce `null.md` / `null - Backlinks` — now falls back to `Untitled`.
- `insertNoteContent` throws above 100k chars — large reports are now refused *before* creating a note, with guidance to Download; if an insert still fails, the fresh note is rolled back (deleted) so no orphan is left.
- One failing source used to abort the whole report — now it degrades to a visible ⚠️ warning section while the rest survives, with `Loading backlinks i/n...` progress along the way.
- Download filenames are sanitized at the sink (control chars, path separators, trailing dots, reserved Windows names like `CON`, length cap) and downloads prefer `app.saveFile` with a `finally`-revoked blob fallback.
- Older hosts returning an alert *index* (`0`/`1`) instead of the action value are now normalized instead of silently ignored.

Deliberate choices: fetching stays sequential (Amplenote concurrency safety is unverified, and a silently partial report is worse than a slower honest one), and excerpt Markdown passes through unsanitized by design — it's your own vault content; that trust boundary and the one-time raw-HTML check I'd recommend before shared-vault use are documented in the repo.

Verified with 91 Jest tests across 7 suites, a bundle-freshness guard (`bundleSync.test.js`) so the shipped compiled plugin can't drift from source, ESLint clean, and contextual errors that preserve the original `cause`.

GPL v3, source + install instructions:
https://github.com/krishnakanthb13/anp-34-backlinks

🎬 Walkthrough: https://youtu.be/RQszf7PUsMA
Install the plugin: https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc

Happy to hear how you'd use a backlinks report in your own vault — filed notes, exports, or something else entirely?
```
