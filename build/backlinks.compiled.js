(() => {
// anp-34-backlinks/lib/constants.js
var ALERT_PREFACE = "Backlinks Plugin";
var NO_BACKLINKS_MESSAGE = "Note has no backlinks";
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

// anp-34-backlinks/lib/backlinksApi.js
function contextualError(context, error) {
  const detail = error?.message ?? String(error);
  return new Error(`Backlinks: ${context}: ${detail}`, { cause: error });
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
async function showNoBacklinksAlert(app) {
  try {
    return await app.alert(NO_BACKLINKS_MESSAGE);
  } catch (error) {
    throw contextualError("failed to show backlinks alert", error);
  }
}
async function createBacklinksNote(app, noteName, reportText) {
  let uuid;
  try {
    uuid = await app.createNote(noteName + NEW_NOTE_SUFFIX, REPORT_TAGS);
  } catch (error) {
    throw contextualError("failed to create backlinks note", error);
  }
  try {
    await app.insertNoteContent({ uuid }, reportText);
  } catch (error) {
    throw contextualError("failed to insert backlinks into new note", error);
  }
}

// anp-34-backlinks/lib/formatBacklinks.js
function formatBacklinkEntry(sourceNoteHandle, backlinkContents) {
  const name = sourceNoteHandle?.name ?? "";
  const tags = sourceNoteHandle?.tags ?? [];
  const contents = Array.isArray(backlinkContents) ? backlinkContents.join(CONTENT_SEPARATOR) : String(backlinkContents ?? "");
  return `Note Name: ${name}
Note Tag's: ${tags}

${contents}`;
}
function formatSourceTrailer(noteHandle) {
  const name = noteHandle?.name ?? "";
  const tags = noteHandle?.tags ?? [];
  const uuid = noteHandle?.uuid ?? "";
  return `> Source Note Name: ${name}
> Source Note Tag's: ${tags}
> Source Note UUID: ${uuid}${TRAILER_SEPARATOR}`;
}
function joinBacklinkSections(sections) {
  return (Array.isArray(sections) ? sections : []).join(SECTION_SEPARATOR);
}

// anp-34-backlinks/lib/downloadMarkdown.js
function sanitizeDownloadFilename(filename) {
  return String(filename ?? "").replace(/[/\\<>:"|?*]/g, "-");
}
function downloadMarkdown(content, filename) {
  const blob = new Blob([content], { type: MARKDOWN_MIME_TYPE });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = sanitizeDownloadFilename(filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

// anp-34-backlinks/lib/noteOption.js
async function noteOption(app, noteUUID) {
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
      sourceNoteHandle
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
}

// anp-34-backlinks/backlinks.js
var backlinks_default = { noteOption };


return backlinks_default;
})()