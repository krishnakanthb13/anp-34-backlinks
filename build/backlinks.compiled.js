(() => {
// anp-34-backlinks/lib/constants.js
var ALERT_PREFACE = "Backlinks Plugin";
var NO_BACKLINKS_MESSAGE = "Note has no backlinks";
var NOTE_NOT_FOUND_MESSAGE = "Note not found (it may have been deleted)";
var FALLBACK_NOTE_NAME = "Untitled";
var ACTION_INSERT = "insert";
var ACTION_DOWNLOAD = "download";
var BACKLINK_ACTIONS = [
  { icon: "post_add", label: "Insert into New Note", value: ACTION_INSERT },
  { icon: "download", label: "Download Markdown", value: ACTION_DOWNLOAD }
];
var REPORT_TAGS = ["-reports/-back-links"];
var NEW_NOTE_SUFFIX = " - Backlinks";
var CONTENT_SEPARATOR = "\n\n";
var SECTION_SEPARATOR = "\n\n---\n\n";
var TRAILER_SEPARATOR = "\n\n---";
var MARKDOWN_MIME_TYPE = "text/markdown;charset=utf-8";
var DOWNLOAD_EXTENSION = ".md";
var MAX_INSERT_CHARS = 1e5;
var MAX_FILENAME_LENGTH = 200;
var DEFAULT_DOWNLOAD_FILENAME = "backlinks";
function buildLoadingMessage(index, total) {
  return `Loading backlinks ${index}/${total}...`;
}
function buildReportTooLargeMessage(reportLength) {
  return `This report is ${reportLength} characters \u2014 over Amplenote's ${MAX_INSERT_CHARS}-character insert limit. Choose "Download Markdown" instead, or reduce the number of backlinks.`;
}

// anp-34-backlinks/lib/backlinksApi.js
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
function contextualError(context, error) {
  const wrapped = new Error(`Backlinks: ${context}: ${describeError(error)}`);
  wrapped.cause = error;
  return wrapped;
}
async function findNoteByUuid(app, noteUUID) {
  try {
    return await app.findNote({ uuid: noteUUID });
  } catch (error) {
    throw contextualError(`failed to find note ${noteUUID}`, error);
  }
}
async function getBacklinkHandles(app, targetNoteHandle) {
  try {
    return await app.getNoteBacklinks(targetNoteHandle);
  } catch (error) {
    throw contextualError("failed to load backlinks", error);
  }
}
async function getBacklinkContents(app, targetNoteHandle, sourceNoteHandle) {
  try {
    return await app.getNoteBacklinkContents(
      targetNoteHandle,
      sourceNoteHandle
    );
  } catch (error) {
    throw contextualError(
      `failed to load backlink contents for "${sourceNoteHandle?.name ?? "unknown note"}"`,
      error
    );
  }
}
async function promptBacklinkAction(app, reportText) {
  try {
    return await app.alert(reportText, {
      actions: BACKLINK_ACTIONS,
      preface: ALERT_PREFACE
    });
  } catch (error) {
    throw contextualError("failed to show backlinks alert", error);
  }
}
async function showAlert(app, message) {
  try {
    return await app.alert(message);
  } catch (error) {
    throw contextualError("failed to show backlinks alert", error);
  }
}
async function showNoBacklinksAlert(app) {
  return showAlert(app, NO_BACKLINKS_MESSAGE);
}
async function setStatusMessage(app, message) {
  if (typeof app?.context?.setStatus !== "function") return;
  try {
    await app.context.setStatus(message);
  } catch {
  }
}
async function deleteNoteByUuid(app, noteUUID) {
  try {
    return await app.deleteNote({ uuid: noteUUID });
  } catch (error) {
    throw contextualError(`failed to delete note ${noteUUID}`, error);
  }
}
async function createBacklinksNote(app, noteName, reportText) {
  let uuid;
  try {
    uuid = await app.createNote(noteName + NEW_NOTE_SUFFIX, REPORT_TAGS);
  } catch (error) {
    throw contextualError("failed to create backlinks note", error);
  }
  if (!uuid) {
    throw contextualError(
      "failed to create backlinks note",
      new Error("createNote returned no note UUID")
    );
  }
  try {
    await app.insertNoteContent({ uuid }, reportText);
  } catch (error) {
    try {
      await deleteNoteByUuid(app, uuid);
    } catch {
    }
    throw contextualError("failed to insert backlinks into new note", error);
  }
}

// anp-34-backlinks/lib/formatBacklinks.js
function normalizeInline(value) {
  return String(value ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
}
function formatTags(tags) {
  if (!Array.isArray(tags)) return normalizeInline(tags);
  return tags.map(normalizeInline).filter(Boolean).join(", ");
}
function escapeRuleLines(text) {
  return String(text ?? "").split("\n").map(
    (line) => /^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line) ? `\\${line}` : line
  ).join("\n");
}
function formatBacklinkEntry(sourceNoteHandle, backlinkContents) {
  const name = normalizeInline(sourceNoteHandle?.name) || FALLBACK_NOTE_NAME;
  const tags = formatTags(sourceNoteHandle?.tags ?? []);
  const contents = Array.isArray(backlinkContents) ? backlinkContents.join(CONTENT_SEPARATOR) : String(backlinkContents ?? "");
  return `Note Name: ${name}
Note Tags: ${tags}

${escapeRuleLines(contents)}`;
}
function formatBacklinkFailure(sourceNoteHandle, error) {
  const name = normalizeInline(sourceNoteHandle?.name) || FALLBACK_NOTE_NAME;
  const detail = normalizeInline(error?.message ?? String(error));
  return `Note Name: ${name}

> \u26A0\uFE0F Could not load backlinks from this note: ${detail}`;
}
function formatSourceTrailer(noteHandle) {
  const name = normalizeInline(noteHandle?.name) || FALLBACK_NOTE_NAME;
  const tags = formatTags(noteHandle?.tags ?? []);
  const uuid = normalizeInline(noteHandle?.uuid);
  return `> Target Note Name: ${name}
> Target Note Tags: ${tags}
> Target Note UUID: ${uuid}${TRAILER_SEPARATOR}`;
}
function joinBacklinkSections(sections) {
  return (Array.isArray(sections) ? sections : []).join(SECTION_SEPARATOR);
}

// anp-34-backlinks/lib/downloadMarkdown.js
function stripControlChars(value) {
  let result = "";
  for (const char of String(value ?? "")) {
    const code = char.codePointAt(0);
    if (code > 31 && code !== 127) result += char;
  }
  return result;
}
function sanitizeDownloadFilename(filename) {
  let name = stripControlChars(filename).replace(/[/\\<>:"|?*]/g, "-").replace(/\s+/g, " ").trim().replace(/[. ]+$/g, "");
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
async function downloadMarkdown(app, content, filename) {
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

// anp-34-backlinks/lib/noteOption.js
function normalizeAction(selected) {
  if (selected === ACTION_INSERT || selected === 0) return ACTION_INSERT;
  if (selected === ACTION_DOWNLOAD || selected === 1) return ACTION_DOWNLOAD;
  return null;
}
async function noteOption(app, noteUUID) {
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
    targetNoteHandle
  );
  const sourceNoteHandles = Array.isArray(rawSourceNoteHandles) ? rawSourceNoteHandles : [];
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
      buildLoadingMessage(index + 1, sourceNoteHandles.length)
    );
    try {
      const backlinkContents = await getBacklinkContents(
        app,
        targetNoteHandle,
        sourceNoteHandle
      );
      allContents.push(
        formatBacklinkEntry(sourceNoteHandle, backlinkContents)
      );
    } catch (error) {
      allContents.push(formatBacklinkFailure(sourceNoteHandle, error));
    }
  }
  allContents.push(formatSourceTrailer(noteHandle));
  const reportText = joinBacklinkSections(allContents);
  const selectedAction = normalizeAction(
    await promptBacklinkAction(app, reportText)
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
      `${noteName}${DOWNLOAD_EXTENSION}`
    );
  }
}

// anp-34-backlinks/backlinks.js
var backlinks_default = { noteOption };


return backlinks_default;
})()