import {
  DEFAULT_DOWNLOAD_FILENAME,
  MARKDOWN_MIME_TYPE,
  MAX_FILENAME_LENGTH,
} from "./constants.js";

/**
 * Removes ASCII control characters (including newlines and tabs) without
 * using a control-character regular expression.
 * @param {unknown} value - Raw value.
 * @returns {string} Value with control characters removed.
 */
function stripControlChars(value) {
  let result = "";
  for (const char of String(value ?? "")) {
    const code = char.codePointAt(0);
    if (code > 0x1f && code !== 0x7f) result += char;
  }
  return result;
}

/**
 * Sanitizes a download filename: strips control characters, replaces path
 * separators and Windows-invalid characters, normalizes whitespace, avoids
 * reserved device names, and caps the length while preserving a short
 * extension.
 * @param {string} filename - The requested download filename.
 * @returns {string} The sanitized filename.
 */
function sanitizeDownloadFilename(filename) {
  let name = stripControlChars(filename)
    .replace(/[/\\<>:"|?*]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "");

  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(name)) {
    name = `_${name}`;
  }
  if (!name) name = DEFAULT_DOWNLOAD_FILENAME;

  if (name.length <= MAX_FILENAME_LENGTH) return name;

  const extension = name.match(/\.(md|markdown)$/i)?.[0] ?? "";
  const base = extension ? name.slice(0, -extension.length) : name;
  const maxBaseLength = Math.max(1, MAX_FILENAME_LENGTH - extension.length);
  return base.slice(0, maxBaseLength) + extension;
}

/**
 * Downloads text content as a Markdown file. Prefers the documented
 * `app.saveFile` API (works cross-platform); falls back to a temporary
 * anchor element when it is unavailable.
 * @param {object} app - The Amplenote app object.
 * @param {string} content - The Markdown content to download.
 * @param {string} filename - The suggested download filename.
 * @returns {Promise<void>}
 */
export async function downloadMarkdown(app, content, filename) {
  const blob = new Blob([content], { type: MARKDOWN_MIME_TYPE });
  const safeFilename = sanitizeDownloadFilename(filename);

  if (typeof app?.saveFile === "function") {
    await app.saveFile(blob, safeFilename);
    return;
  }

  const url = URL.createObjectURL(blob);
  let link;
  let appended = false;
  try {
    link = document.createElement("a");
    link.href = url;
    link.download = safeFilename;
    document.body.appendChild(link);
    appended = true;
    link.click();
  } finally {
    if (appended) document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
