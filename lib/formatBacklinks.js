import {
  CONTENT_SEPARATOR,
  FALLBACK_NOTE_NAME,
  SECTION_SEPARATOR,
  TRAILER_SEPARATOR,
} from "./constants.js";

/**
 * Collapses a value to a single trimmed line so names and tags cannot break
 * the report header structure.
 * @param {unknown} value - Raw value.
 * @returns {string} A single-line string.
 */
function normalizeInline(value) {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Renders a note's tags as a readable, comma-separated list.
 * @param {unknown} tags - Tag array (or any raw value).
 * @returns {string} Formatted tag list.
 */
function formatTags(tags) {
  if (!Array.isArray(tags)) return normalizeInline(tags);
  return tags.map(normalizeInline).filter(Boolean).join(", ");
}

/**
 * Escapes lines that are only a Markdown horizontal rule so excerpt content
 * cannot be mistaken for a section separator.
 * @param {string} text - Excerpt content.
 * @returns {string} Content with rule-only lines escaped.
 */
function escapeRuleLines(text) {
  return String(text ?? "")
    .split("\n")
    .map((line) =>
      /^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line) ? `\\${line}` : line,
    )
    .join("\n");
}

/**
 * Formats one source note's backlink excerpts as a report section.
 * @param {object} sourceNoteHandle - Handle of the note containing the backlink.
 * @param {string[]} backlinkContents - Backlink content excerpts from that note.
 * @returns {string} The formatted report section.
 */
export function formatBacklinkEntry(sourceNoteHandle, backlinkContents) {
  const name =
    normalizeInline(sourceNoteHandle?.name) || FALLBACK_NOTE_NAME;
  const tags = formatTags(sourceNoteHandle?.tags ?? []);
  const contents = Array.isArray(backlinkContents)
    ? backlinkContents.join(CONTENT_SEPARATOR)
    : String(backlinkContents ?? "");
  return `Note Name: ${name}\nNote Tags: ${tags}\n\n${escapeRuleLines(contents)}`;
}

/**
 * Formats a section for a source note whose backlinks could not be loaded,
 * so one failure degrades gracefully instead of aborting the whole report.
 * @param {object} sourceNoteHandle - Handle of the failed source note.
 * @param {unknown} error - The error that prevented loading.
 * @returns {string} The formatted failure section.
 */
export function formatBacklinkFailure(sourceNoteHandle, error) {
  const name =
    normalizeInline(sourceNoteHandle?.name) || FALLBACK_NOTE_NAME;
  const detail = normalizeInline(error?.message ?? String(error));
  return `Note Name: ${name}\n\n> ⚠️ Could not load backlinks from this note: ${detail}`;
}

/**
 * Formats the target-note trailer appended at the end of the report.
 * @param {object} noteHandle - Handle of the target note.
 * @returns {string} The formatted trailer section.
 */
export function formatSourceTrailer(noteHandle) {
  const name = normalizeInline(noteHandle?.name) || FALLBACK_NOTE_NAME;
  const tags = formatTags(noteHandle?.tags ?? []);
  const uuid = normalizeInline(noteHandle?.uuid);
  return `> Target Note Name: ${name}\n> Target Note Tags: ${tags}\n> Target Note UUID: ${uuid}${TRAILER_SEPARATOR}`;
}

/**
 * Joins report sections with a horizontal-rule separator.
 * @param {string[]} sections - The report sections to join.
 * @returns {string} The joined report text.
 */
export function joinBacklinkSections(sections) {
  return (Array.isArray(sections) ? sections : []).join(SECTION_SEPARATOR);
}
