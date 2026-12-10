import {
  ACTION_DOWNLOAD,
  ACTION_INSERT,
  DOWNLOAD_EXTENSION,
  FALLBACK_NOTE_NAME,
  MAX_INSERT_CHARS,
  NOTE_NOT_FOUND_MESSAGE,
  buildLoadingMessage,
  buildReportTooLargeMessage,
} from "./constants.js";
import {
  createBacklinksNote,
  findNoteByUuid,
  getBacklinkContents,
  getBacklinkHandles,
  promptBacklinkAction,
  setStatusMessage,
  showAlert,
  showNoBacklinksAlert,
} from "./backlinksApi.js";
import {
  formatBacklinkEntry,
  formatBacklinkFailure,
  formatSourceTrailer,
  joinBacklinkSections,
} from "./formatBacklinks.js";
import { downloadMarkdown } from "./downloadMarkdown.js";

/**
 * Maps the alert result to a known action. Hosts normally return the action
 * `value`; the zero-based index is accepted for older hosts.
 * @param {unknown} selected - Raw value returned by `app.alert`.
 * @returns {string|null} The normalized action, or null for dismiss/unknown.
 */
function normalizeAction(selected) {
  if (selected === ACTION_INSERT || selected === 0) return ACTION_INSERT;
  if (selected === ACTION_DOWNLOAD || selected === 1) return ACTION_DOWNLOAD;
  return null;
}

/**
 * Note option handler: shows a note's backlinks and lets the user
 * insert them into a new note or download them as Markdown.
 * @param {object} app - The Amplenote app object.
 * @param {string} noteUUID - UUID of the note whose backlinks to show.
 * @returns {Promise<void>}
 */
export async function noteOption(app, noteUUID) {
  if (typeof noteUUID !== "string" || !noteUUID.trim()) {
    throw new Error("Backlinks: noteUUID is required");
  }
  const targetNoteHandle = { uuid: noteUUID };
  const noteHandle = await findNoteByUuid(app, noteUUID);
  if (!noteHandle) {
    await showAlert(app, NOTE_NOT_FOUND_MESSAGE);
    return;
  }

  const rawSourceNoteHandles = await getBacklinkHandles(
    app,
    targetNoteHandle,
  );
  const sourceNoteHandles = Array.isArray(rawSourceNoteHandles)
    ? rawSourceNoteHandles
    : [];
  if (!sourceNoteHandles.length) {
    await showNoBacklinksAlert(app);
    return;
  }

  const noteName = (noteHandle.name ?? "").trim() || FALLBACK_NOTE_NAME;
  const allContents = [];
  for (let index = 0; index < sourceNoteHandles.length; index += 1) {
    const sourceNoteHandle = sourceNoteHandles[index];
    await setStatusMessage(
      app,
      buildLoadingMessage(index + 1, sourceNoteHandles.length),
    );
    try {
      const backlinkContents = await getBacklinkContents(
        app,
        targetNoteHandle,
        sourceNoteHandle,
      );
      allContents.push(
        formatBacklinkEntry(sourceNoteHandle, backlinkContents),
      );
    } catch (error) {
      // A single source failing must not discard the whole report.
      allContents.push(formatBacklinkFailure(sourceNoteHandle, error));
    }
  }
  allContents.push(formatSourceTrailer(noteHandle));
  const reportText = joinBacklinkSections(allContents);

  const selectedAction = normalizeAction(
    await promptBacklinkAction(app, reportText),
  );
  if (selectedAction === ACTION_INSERT) {
    if (reportText.length > MAX_INSERT_CHARS) {
      await showAlert(app, buildReportTooLargeMessage(reportText.length));
      return;
    }
    await createBacklinksNote(app, noteName, reportText);
  } else if (selectedAction === ACTION_DOWNLOAD) {
    await downloadMarkdown(
      app,
      reportText,
      `${noteName}${DOWNLOAD_EXTENSION}`,
    );
  }
  // Otherwise the user dismissed the alert (null/-1) — nothing to do.
}
