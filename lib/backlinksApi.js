import {
  ALERT_PREFACE,
  BACKLINK_ACTIONS,
  NEW_NOTE_SUFFIX,
  NO_BACKLINKS_MESSAGE,
  REPORT_TAGS,
} from "./constants.js";

/**
 * Wraps an underlying error with Backlinks context for diagnostics.
 * @param {string} context - Description of the failed operation.
 * @param {unknown} error - The original error thrown by the app API.
 * @returns {Error} A contextual error preserving the original as `cause`.
 */
function contextualError(context, error) {
  const detail = error?.message ?? String(error);
  return new Error(`Backlinks: ${context}: ${detail}`, { cause: error });
}

/**
 * Finds a note by UUID.
 * @param {object} app - The Amplenote app object.
 * @param {string} noteUUID - UUID of the note to find.
 * @returns {Promise<object>} The note handle.
 */
export async function findNoteByUuid(app, noteUUID) {
  try {
    return await app.findNote({ uuid: noteUUID });
  } catch (error) {
    throw contextualError(`failed to find note ${noteUUID}`, error);
  }
}

/**
 * Gets the handles of notes that link to the target note.
 * @param {object} app - The Amplenote app object.
 * @param {object} targetNoteHandle - Handle of the target note.
 * @returns {Promise<object[]>} Handles of notes containing backlinks.
 */
export async function getBacklinkHandles(app, targetNoteHandle) {
  try {
    return await app.getNoteBacklinks(targetNoteHandle);
  } catch (error) {
    throw contextualError("failed to load backlinks", error);
  }
}

/**
 * Gets the backlink excerpts from a source note.
 * @param {object} app - The Amplenote app object.
 * @param {object} targetNoteHandle - Handle of the target note.
 * @param {object} sourceNoteHandle - Handle of the note containing the backlink.
 * @returns {Promise<string[]>} Backlink content excerpts.
 */
export async function getBacklinkContents(
  app,
  targetNoteHandle,
  sourceNoteHandle,
) {
  try {
    return await app.getNoteBacklinkContents(
      targetNoteHandle,
      sourceNoteHandle,
    );
  } catch (error) {
    throw contextualError(
      `failed to load backlink contents for "${sourceNoteHandle?.name ?? "unknown note"}"`,
      error,
    );
  }
}

/**
 * Shows the backlinks report and prompts for Insert vs Download.
 * @param {object} app - The Amplenote app object.
 * @param {string} reportText - The formatted backlinks report.
 * @returns {Promise<string|null>} The selected action value, or null if dismissed.
 */
export async function promptBacklinkAction(app, reportText) {
  try {
    return await app.alert(reportText, {
      actions: BACKLINK_ACTIONS,
      preface: ALERT_PREFACE,
    });
  } catch (error) {
    throw contextualError("failed to show backlinks alert", error);
  }
}

/**
 * Shows an alert that the note has no backlinks.
 * @param {object} app - The Amplenote app object.
 * @returns {Promise<*>} The result of the alert call.
 */
export async function showNoBacklinksAlert(app) {
  try {
    return await app.alert(NO_BACKLINKS_MESSAGE);
  } catch (error) {
    throw contextualError("failed to show backlinks alert", error);
  }
}

/**
 * Creates a new note titled "<noteName> - Backlinks" containing the report.
 * @param {object} app - The Amplenote app object.
 * @param {string} noteName - Name of the source note.
 * @param {string} reportText - The formatted backlinks report.
 * @returns {Promise<void>}
 */
export async function createBacklinksNote(app, noteName, reportText) {
  let uuid;
  try {
    uuid = await app.createNote(noteName + NEW_NOTE_SUFFIX, REPORT_TAGS);
  } catch (error) {
    throw contextualError("failed to create backlinks note", error);
  }
  try {
    await app.insertNoteContent({ uuid: uuid }, reportText);
  } catch (error) {
    throw contextualError("failed to insert backlinks into new note", error);
  }
}
