export const ALERT_PREFACE = "Backlinks Plugin";
export const NO_BACKLINKS_MESSAGE = "Note has no backlinks";
export const NOTE_NOT_FOUND_MESSAGE =
  "Note not found (it may have been deleted)";
export const FALLBACK_NOTE_NAME = "Untitled";

export const ACTION_INSERT = "insert";
export const ACTION_DOWNLOAD = "download";
export const BACKLINK_ACTIONS = [
  { icon: "post_add", label: "Insert into New Note", value: ACTION_INSERT },
  { icon: "download", label: "Download Markdown", value: ACTION_DOWNLOAD },
];

export const REPORT_TAGS = ["-reports/-back-links"];
export const NEW_NOTE_SUFFIX = " - Backlinks";

export const CONTENT_SEPARATOR = "\n\n";
export const SECTION_SEPARATOR = "\n\n---\n\n";
export const TRAILER_SEPARATOR = "\n\n---";

export const MARKDOWN_MIME_TYPE = "text/markdown;charset=utf-8";
export const DOWNLOAD_EXTENSION = ".md";

/** Amplenote throws from insertNoteContent above this character count. */
export const MAX_INSERT_CHARS = 100000;

/** Safety cap for generated download filenames (bytes are lower on some systems). */
export const MAX_FILENAME_LENGTH = 200;

export const DEFAULT_DOWNLOAD_FILENAME = "backlinks";

/**
 * Builds the progress message shown while backlinks load.
 * @param {number} index - 1-based index of the source being loaded.
 * @param {number} total - Total number of source notes.
 * @returns {string} Progress message.
 */
export function buildLoadingMessage(index, total) {
  return `Loading backlinks ${index}/${total}...`;
}

/**
 * Builds the message shown when a report is too large to insert.
 * @param {number} reportLength - Character count of the generated report.
 * @returns {string} The user-facing message.
 */
export function buildReportTooLargeMessage(reportLength) {
  return (
    `This report is ${reportLength} characters — over Amplenote's ` +
    `${MAX_INSERT_CHARS}-character insert limit. Choose "Download Markdown" ` +
    `instead, or reduce the number of backlinks.`
  );
}
