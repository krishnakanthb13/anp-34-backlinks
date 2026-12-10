import {
  CONTENT_SEPARATOR,
  SECTION_SEPARATOR,
  TRAILER_SEPARATOR,
} from "./constants.js";

/**
 * Formats one source note's backlink excerpts as a report section.
 * @param {object} sourceNoteHandle - Handle of the note containing the backlink.
 * @param {string[]} backlinkContents - Backlink content excerpts from that note.
 * @returns {string} The formatted report section.
 */
export function formatBacklinkEntry(sourceNoteHandle, backlinkContents) {
  const name = sourceNoteHandle?.name ?? "";
  const tags = sourceNoteHandle?.tags ?? [];
  const contents = Array.isArray(backlinkContents)
    ? backlinkContents.join(CONTENT_SEPARATOR)
    : String(backlinkContents ?? "");
  return `Note Name: ${name}\nNote Tag's: ${tags}\n\n${contents}`;
}

/**
 * Formats the source-note trailer appended at the end of the report.
 * @param {object} noteHandle - Handle of the target (source) note.
 * @returns {string} The formatted trailer section.
 */
export function formatSourceTrailer(noteHandle) {
  const name = noteHandle?.name ?? "";
  const tags = noteHandle?.tags ?? [];
  const uuid = noteHandle?.uuid ?? "";
  return `> Source Note Name: ${name}\n> Source Note Tag's: ${tags}\n> Source Note UUID: ${uuid}${TRAILER_SEPARATOR}`;
}

/**
 * Joins report sections with a horizontal-rule separator.
 * @param {string[]} sections - The report sections to join.
 * @returns {string} The joined report text.
 */
export function joinBacklinkSections(sections) {
  return (Array.isArray(sections) ? sections : []).join(SECTION_SEPARATOR);
}
