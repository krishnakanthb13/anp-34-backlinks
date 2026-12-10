import {
  ALERT_PREFACE,
  BACKLINK_ACTIONS,
  NEW_NOTE_SUFFIX,
  NO_BACKLINKS_MESSAGE,
  REPORT_TAGS,
} from "./constants.js";

/**
 * Renders a thrown value as readable error detail without ever yielding
 * "[object Object]" for plain objects.
 * @param {unknown} error - The original thrown value.
 * @returns {string} Human-readable detail.
 */
function describeError(error) {
  if (error == null) return "unknown error";
  if (typeof error === "string") return error;
  if (typeof error?.message === "string" && error.message) {
    return error.message;
  }
  try {
    return JSON.stringify(error) ?? String(error);
  } catch {
    return String(error);
  }
}

/**
 * Wraps an underlying error with Backlinks context for diagnostics.
 * The original error is preserved as `cause` (assigned directly for
 * compatibility with older webviews).
 * @param {string} context - Description of the failed operation.
 * @param {unknown} error - The original error thrown by the app API.
 * @returns {Error} A contextual error preserving the original as `cause`.
 */
function contextualError(context, error) {
  const wrapped = new Error(`Backlinks: ${context}: ${describeError(error)}`);
  wrapped.cause = error;
  return wrapped;
}

/**
 * Finds a note by UUID.
 * @param {object} app - The Amplenote app object.
 * @param {string} noteUUID - UUID of the note to find.
 * @returns {Promise<object|null>} The note handle, or null when not found.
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
 * @returns {Promise<string|number|null>} The selected action value/index, or null.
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
 * Shows a plain alert message.
 * @param {object} app - The Amplenote app object.
 * @param {string} message - The message to display.
 * @returns {Promise<*>} The result of the alert call.
 */
export async function showAlert(app, message) {
  try {
    return await app.alert(message);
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
  return showAlert(app, NO_BACKLINKS_MESSAGE);
}

/**
 * Sets a best-effort status message; progress must never break the report.
 * @param {object} app - The Amplenote app object.
 * @param {string} message - Status text.
 * @returns {Promise<void>}
 */
export async function setStatusMessage(app, message) {
  if (typeof app?.context?.setStatus !== "function") return;
  try {
    await app.context.setStatus(message);
  } catch {
    // Progress is optional; ignore host failures.
  }
}

/**
 * Deletes a note by UUID (restorable for 30 days).
 * @param {object} app - The Amplenote app object.
 * @param {string} noteUUID - UUID of the note to delete.
 * @returns {Promise<boolean>} Whether the note existed and was deleted.
 */
export async function deleteNoteByUuid(app, noteUUID) {
  try {
    return await app.deleteNote({ uuid: noteUUID });
  } catch (error) {
    throw contextualError(`failed to delete note ${noteUUID}`, error);
  }
}

/**
 * Creates a new note titled "<noteName> - Backlinks" containing the report.
 * If inserting the report fails, the freshly created note is deleted again
 * (best effort) so no orphan note is left behind.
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
  if (!uuid) {
    throw contextualError(
      "failed to create backlinks note",
      new Error("createNote returned no note UUID"),
    );
  }
  try {
    await app.insertNoteContent({ uuid: uuid }, reportText);
  } catch (error) {
    try {
      await deleteNoteByUuid(app, uuid);
    } catch {
      // Best-effort cleanup; the insert failure is what the user needs to see.
    }
    throw contextualError("failed to insert backlinks into new note", error);
  }
}
