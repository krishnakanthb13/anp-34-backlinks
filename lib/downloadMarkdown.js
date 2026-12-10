import { MARKDOWN_MIME_TYPE } from "./constants.js";

/**
 * Replaces path separators and Windows-invalid filename characters
 * (`/ \ < > : " | ? *`) with `-` so a note name cannot smuggle
 * directory components into the downloaded filename.
 * @param {string} filename - The requested download filename.
 * @returns {string} The sanitized filename.
 */
function sanitizeDownloadFilename(filename) {
  return String(filename ?? "").replace(/[/\\<>:"|?*]/g, "-");
}

/**
 * Downloads text content as a Markdown file via a temporary anchor element.
 * @param {string} content - The Markdown content to download.
 * @param {string} filename - The suggested download filename.
 * @returns {void}
 */
export function downloadMarkdown(content, filename) {
  const blob = new Blob([content], { type: MARKDOWN_MIME_TYPE });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = sanitizeDownloadFilename(filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
