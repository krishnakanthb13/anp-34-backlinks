import {
  ACTION_DOWNLOAD,
  ACTION_INSERT,
  DOWNLOAD_EXTENSION,
} from "./constants.js";
import {
  createBacklinksNote,
  findNoteByUuid,
  getBacklinkContents,
  getBacklinkHandles,
  promptBacklinkAction,
  showNoBacklinksAlert,
} from "./backlinksApi.js";
import {
  formatBacklinkEntry,
  formatSourceTrailer,
  joinBacklinkSections,
} from "./formatBacklinks.js";
import { downloadMarkdown } from "./downloadMarkdown.js";

/**
 * Note option handler: shows a note's backlinks and lets the user
 * insert them into a new note or download them as Markdown.
 * @param {object} app - The Amplenote app object.
 * @param {string} noteUUID - UUID of the note whose backlinks to show.
 * @returns {Promise<void>}
 */
export async function noteOption(app, noteUUID) {
  if (!noteUUID) {
    throw new Error("Backlinks: noteUUID is required");
  }
  const targetNoteHandle = { uuid: noteUUID };
  const noteHandle = await findNoteByUuid(app, noteUUID);
  const sourceNoteHandles = await getBacklinkHandles(app, targetNoteHandle);
  if (!sourceNoteHandles?.length) {
    await showNoBacklinksAlert(app);
    return;
  }
  const allContents = [];
  for (const sourceNoteHandle of sourceNoteHandles) {
    const backlinkContents = await getBacklinkContents(
      app,
      targetNoteHandle,
      sourceNoteHandle,
    );
    allContents.push(formatBacklinkEntry(sourceNoteHandle, backlinkContents));
  }
  allContents.push(formatSourceTrailer(noteHandle));
  const reportText = joinBacklinkSections(allContents);
  const selectedAction = await promptBacklinkAction(app, reportText);
  if (selectedAction === ACTION_INSERT) {
    await createBacklinksNote(app, noteHandle.name, reportText);
  } else if (selectedAction === ACTION_DOWNLOAD) {
    downloadMarkdown(reportText, `${noteHandle.name}${DOWNLOAD_EXTENSION}`);
  }
  // Otherwise the user dismissed the alert (null) — nothing to do.
}
