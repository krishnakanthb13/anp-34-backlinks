# YouTube Video Preparation (PREP.md)

This document contains packaging metadata and a walkthrough script to assist in producing a video for the **Backlinks Plugin** (v0.0.11) in Amplenote.

---

## 1. Packaging Metadata

### Title Options
*   **Option A (Clear & Direct):** How to Use the Backlinks Plugin in Amplenote
*   **Option B (Benefit-driven):** See Who Links to Your Notes: Backlink Reports in Amplenote

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (#1E1E1E) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (#007AFF) or bold accent color, aligned to the center.
  - The **BACKLINKS** plugin name should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

🔗 COMPLETE GUIDE TO THE BACKLINKS PLUGIN FOR AMPLENOTE

A straightforward, fact-based walkthrough of the Backlinks plugin for Amplenote. Run it on any note to see every note that links to it — with the actual excerpts — then file the whole report into a new note or download it as Markdown.

Whether you are reviewing a project note, auditing your knowledge graph, or exporting linked context for sharing, this single note option turns scattered inbound links into one readable report.

🔗 ESSENTIAL LINKS & RESOURCES:
* Install the Plugin: https://www.amplenote.com/plugins/1DgLo7APBXccjjgvTeZiWtVc
* GitHub Repo: https://github.com/krishnakanthb13/anp-34-backlinks
* Watch the Video: https://youtu.be/RQszf7PUsMA
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🕒 VIDEO TIMESTAMPS

0:00 - Introduction & Overview
0:19 - Settings & Configuration
0:39 - Running Backlinks on a Note
0:58 - Reading the Backlinks Report
1:27 - Insert into a New Note
2:02 - Download Markdown
2:19 - Edge Cases: No Backlinks, Deleted Notes, and Dismissing
2:41 - Conclusion & Wrap-Up

📋 FEATURE BREAKDOWN

RUNNING BACKLINKS ON A NOTE
* One Note Option: Run Backlinks from any note's options to report every note linking to it.
* Loading Progress: A status message counts through the sources as excerpts load ("Loading backlinks 1/3...").

THE BACKLINKS REPORT
* Source Sections: Each linking note shows its name, its tags as a readable list, and the excerpts that reference your note.
* Warning Sections: If one source cannot be loaded, it appears as a warning entry while the rest of the report stays intact.
* Target Trailer: The report closes with the target note's name, tags, and U-U-I-D.

INSERT INTO NEW NOTE
* Filed as Its Own Note: Creates a note titled with your note's name plus " - Backlinks", tagged reports slash back-links, containing the full report.
* Oversized Reports: Reports over one hundred thousand characters are refused at insert time with guidance to use Download instead; a failed insert removes the freshly created note so nothing half-finished is left behind.

DOWNLOAD MARKDOWN
* Same Report, File Form: Downloads the identical report as a Markdown file named after your note, saved through Amplenote when available.
* Unnamed Notes: A note with no name is saved and titled using the fallback name "Untitled".

EDGE CASES & ALERTS
* No Backlinks: A simple "Note has no backlinks" alert.
* Note Not Found: If the note no longer exists, a clear "Note not found" alert instead of an error.
* Dismissing: Closing the dialog creates and downloads nothing.

#Amplenote #PKM #NoteTaking #Productivity #Backlinks #KnowledgeManagement

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** using `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`. For API pipelines, keep automatic function calling disabled in your generation config so the request stays a single narration call.

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator.
Accent: Clear, neutral American accent.
Pacing: Calm, articulate, conversational, and factual — never rushed.

SCENE:
Setting: Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Speak directly to end users, from what they see on screen. Keep the delivery conversational and factual, with no hype. Pause deliberately after feature titles. Enunciate technical terms clearly without rushing — spell U-U-I-D letter by letter. Do not read markdown syntax or code brackets aloud. Availability through the Amplenote Plugin Marketplace may be mentioned in passing in the introduction only — never give installation steps.

TRANSCRIPT:
[warmly] Hello everyone, and welcome back. In this video, we are doing a complete walkthrough of the Backlinks Plugin for Amplenote. If you have ever opened a note and wondered, who links to this, and what exactly do they say? — this plugin answers that in a single report.

<long pause>

[clear enunciate] Before we start, one important point about settings: this plugin has none. There is nothing to configure and nothing to tune. It simply runs as a note option, shows you the backlinks, and lets you decide where the report goes. Everything you are about to see works exactly the same way, in every vault.

<long pause>

Let's run it. Open any note, open that note's options menu, and choose Backlinks. The plugin then loads each linking note in turn, and where your version of Amplenote supports it, a small status message counts along: Loading backlinks one of three, two of three, and so on.

<long pause>

Now let's read the report it builds for you. For every note that links to yours, you get one section with that note's name, its tags shown as a readable list, and the actual excerpts — the sentences or paragraphs that reference your note. If just one source cannot be loaded, you will see a warning section for that note, while the rest of your report stays completely intact. And at the very end sits a short target trailer: your note's name, its tags, and its U-U-I-D.

<long pause>

When you are happy with the report, press the option to insert it into a new note. Amplenote creates a fresh note titled with your note's name plus the words Backlinks, applies the reports slash back-links tag, and places the full report inside. Two safeguards are worth knowing: if the report is larger than one hundred thousand characters, the insert is politely refused with a message steering you to the download option instead — and if anything goes wrong while saving into the new note, that freshly created note is removed again, so you are never left with a half-finished empty note.

<long pause>

The second option downloads the exact same report as a Markdown file, saved through Amplenote when your version supports it. The file takes its name from your note, and if your note has no name at all, it is saved under the fallback name Untitled — never as the word null.

<long pause>

Finally, the edge cases you may actually meet. A note with no inbound links simply tells you the note has no backlinks. A note that no longer exists shows a clear note-not-found message. And if you dismiss the dialog, nothing is created and nothing is downloaded — the report simply goes away.

<long pause>

[warmly] That is the complete Backlinks Plugin: find every inbound link, read the exact excerpts, then file the report as a new tagged note or take it with you as Markdown. The repository and documentation links are in the description below. Thanks for watching!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### **Introduction & Overview**
> **Speaker**: "Hello everyone, and welcome back. In this video, we are doing a complete walkthrough of the Backlinks Plugin for Amplenote. If you have ever opened a note and wondered, who links to this, and what exactly do they say? — this plugin answers that in a single report."

> Available through the Amplenote Plugin Marketplace, it adds one note option that consolidates every inbound link to the current note — with the linking excerpts included.

---

### **Settings & Configuration Overview**
> **Speaker**: "Before we start, one important point about settings: this plugin has none. There is nothing to configure and nothing to tune. It simply runs as a note option, shows you the backlinks, and lets you decide where the report goes. Everything you are about to see works exactly the same way, in every vault."

> **TL;DR:** Zero settings — no configuration step, no options menu items to fill in.

---

### **Feature 1: Running Backlinks on a Note**
> **Speaker**: "Let's run it. Open any note, open that note's options menu, and choose Backlinks. The plugin then loads each linking note in turn, and where your version of Amplenote supports it, a small status message counts along: Loading backlinks one of three, two of three, and so on."

> **TL;DR:** One command from the note options; progress is shown while excerpts load.

---

### **Feature 2: Reading the Backlinks Report**
> **Speaker**: "Now let's read the report it builds for you. For every note that links to yours, you get one section with that note's name, its tags shown as a readable list, and the actual excerpts — the sentences or paragraphs that reference your note. If just one source cannot be loaded, you will see a warning section for that note, while the rest of your report stays completely intact. And at the very end sits a short target trailer: your note's name, its tags, and its U-U-I-D."

> **TL;DR Options:**
> - **Source sections**: name, tags, and linking excerpts per note.
> - **Warning sections**: a failed source is flagged, never silently dropped.
> - **Target trailer**: your note's name, tags, and U-U-I-D close the report.

---

### **Feature 3: Insert into a New Note**
> **Speaker**: "When you are happy with the report, press the option to insert it into a new note. Amplenote creates a fresh note titled with your note's name plus the words Backlinks, applies the reports slash back-links tag, and places the full report inside. Two safeguards are worth knowing: if the report is larger than one hundred thousand characters, the insert is politely refused with a message steering you to the download option instead — and if anything goes wrong while saving into the new note, that freshly created note is removed again, so you are never left with a half-finished empty note."

> **TL;DR Feature:**
> - New note titled "<your note> - Backlinks", tagged reports slash back-links.
> - Over one hundred thousand characters: refused with guidance to download.
> - Failed saves clean up after themselves — no orphan notes.

---

### **Feature 4: Download Markdown**
> **Speaker**: "The second option downloads the exact same report as a Markdown file, saved through Amplenote when your version supports it. The file takes its name from your note, and if your note has no name at all, it is saved under the fallback name Untitled — never as the word null."

> **TL;DR Feature:**
> - Identical report as a Markdown file named after your note.
> - Unnamed notes use the fallback name "Untitled".

---

### **Feature 5: Edge Cases & Alerts**
> **Speaker**: "Finally, the edge cases you may actually meet. A note with no inbound links simply tells you the note has no backlinks. A note that no longer exists shows a clear note-not-found message. And if you dismiss the dialog, nothing is created and nothing is downloaded — the report simply goes away."

> **TL;DR Feature:**
> - No backlinks / note not found: clear, friendly alerts.
> - Dismissing the dialog is always safe — nothing is created or downloaded.

---

### **Conclusion & Wrap-Up**
> **Speaker**: "That is the complete Backlinks Plugin: find every inbound link, read the exact excerpts, then file the report as a new tagged note or take it with you as Markdown. The repository and documentation links are in the description below. Thanks for watching!"

---

## 4. Maintainer Code Walkthrough *(separate maintainer section — not part of the user TTS transcript)*

For a developer/maintainer audience only:

- **Entry & flow**: `backlinks.js` (3-line default export of `{ noteOption }`) → `lib/noteOption.js` orchestrates: strict UUID guard → `findNote` null-guard → handle normalization → sequential per-source fetch with `app.context.setStatus` progress and per-source `try/catch` degradation → report → prompt → Insert size guard / Download.
- **API isolation**: all `app.*` calls live in `lib/backlinksApi.js`, including `showAlert`, best-effort `setStatusMessage` (never throws), `deleteNoteByUuid` rollback, and falsy-`createNote`-UUID validation. Errors are contextualized via `describeError` (string/JSON/circular-safe, never `[object Object]`) with the original preserved as a directly-assigned `cause`.
- **Formatting purity**: `lib/formatBacklinks.js` is side-effect free — `normalizeInline`, comma-joined `formatTags`, `escapeRuleLines` for `---`/`***`/`___` excerpt lines, `formatBacklinkFailure` warning sections, `Target Note` trailer.
- **Download sink**: `lib/downloadMarkdown.js` prefers `app.saveFile(blob, filename)`, falls back to anchor + blob URL revoked in `finally`; `sanitizeDownloadFilename` strips control chars (code-point filter, deliberately no control-char regex to stay lint-clean), replaces `[/\\<>:"|?*]`, trims trailing dots/spaces, prefixes reserved device names, caps at 200 chars preserving extension.
- **Deliberate serial fetch**: retained because Amplenote concurrency safety is unverified; degradation + progress remove the all-or-nothing failure mode without changing fetch ordering guarantees.
- **Limits**: `MAX_INSERT_CHARS = 100000` pre-check prevents post-creation insert failures; rollback deletes the fresh note on insert failure (best effort, original error wins).
- **Verification**: 91 Jest tests / 7 suites (`test/`), `bundleSync.test.js` guards bundle freshness (rebuild with `node esbuild.js 34` before committing), ESLint clean. Full findings and dispositions: `ds.md` (F1–F19) and `SECURITY.md` (Warnings 2–3 accepted with revisit triggers; raw-HTML passthrough documented for one-time vault verification before shared-vault distribution).
