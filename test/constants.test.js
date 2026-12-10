import {
  ACTION_DOWNLOAD,
  ACTION_INSERT,
  ALERT_PREFACE,
  BACKLINK_ACTIONS,
  CONTENT_SEPARATOR,
  DOWNLOAD_EXTENSION,
  MARKDOWN_MIME_TYPE,
  NEW_NOTE_SUFFIX,
  NO_BACKLINKS_MESSAGE,
  REPORT_TAGS,
  SECTION_SEPARATOR,
  TRAILER_SEPARATOR,
} from "../lib/constants.js";

describe("constants — Happy Path", () => {
  it("defines the exact alert texts", () => {
    expect(ALERT_PREFACE).toBe("Backlinks Plugin");
    expect(NO_BACKLINKS_MESSAGE).toBe("Note has no backlinks");
  });

  it("defines the insert/download action values and actions list", () => {
    expect(ACTION_INSERT).toBe("insert");
    expect(ACTION_DOWNLOAD).toBe("download");
    expect(BACKLINK_ACTIONS).toEqual([
      { icon: "post_add", label: "Insert into New Note", value: "insert" },
      { icon: "download", label: "Download Markdown", value: "download" },
    ]);
  });

  it("defines the report note title suffix and tags", () => {
    expect(NEW_NOTE_SUFFIX).toBe(" - Backlinks");
    expect(REPORT_TAGS).toEqual(["-reports/-back-links"]);
  });

  it("defines the separators and download constants", () => {
    expect(CONTENT_SEPARATOR).toBe("\n\n");
    expect(SECTION_SEPARATOR).toBe("\n\n---\n\n");
    expect(TRAILER_SEPARATOR).toBe("\n\n---");
    expect(MARKDOWN_MIME_TYPE).toBe("text/markdown;charset=utf-8");
    expect(DOWNLOAD_EXTENSION).toBe(".md");
  });
});

describe("constants — Edge Cases", () => {
  it("keeps BACKLINK_ACTIONS values in sync with the ACTION_* constants", () => {
    expect(BACKLINK_ACTIONS).toHaveLength(2);
    expect(BACKLINK_ACTIONS[0].value).toBe(ACTION_INSERT);
    expect(BACKLINK_ACTIONS[1].value).toBe(ACTION_DOWNLOAD);
  });
});
