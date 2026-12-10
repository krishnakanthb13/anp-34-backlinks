import { jest } from "@jest/globals";
import { noteOption } from "../lib/noteOption.js";
import {
  BACKLINK_ACTIONS,
  NOTE_NOT_FOUND_MESSAGE,
} from "../lib/constants.js";

// Factory pattern: sensible default mock app, override per test.
function makeMockApp(overrides = {}) {
  const sources = [
    { name: "Src1", tags: ["a", "b"] },
    { name: "Src2", tags: [] },
  ];
  return {
    findNote: jest.fn(async ({ uuid }) => ({
      name: "Target",
      tags: ["t1"],
      uuid,
    })),
    getNoteBacklinks: jest.fn(async () => sources),
    getNoteBacklinkContents: jest.fn(async (_target, source) => [
      `content of ${source.name} A`,
      `content of ${source.name} B`,
    ]),
    alert: jest.fn(async () => "insert"),
    createNote: jest.fn(async () => "new-uuid"),
    insertNoteContent: jest.fn(async () => {}),
    deleteNote: jest.fn(async () => true),
    context: { setStatus: jest.fn(async () => {}) },
    ...overrides,
  };
}

const EXPECTED_REPORT =
  "Note Name: Src1\nNote Tags: a, b\n\ncontent of Src1 A\n\ncontent of Src1 B" +
  "\n\n---\n\n" +
  "Note Name: Src2\nNote Tags: \n\ncontent of Src2 A\n\ncontent of Src2 B" +
  "\n\n---\n\n" +
  "> Target Note Name: Target\n> Target Note Tags: t1\n> Target Note UUID: u-1\n\n---";

// Minimal DOM/URL stub for the download branch.
function installDomStub() {
  const captured = { blob: null };
  const link = { href: "", download: "", click() {} };
  globalThis.document = {
    createElement: jest.fn(() => link),
    body: { appendChild: jest.fn(), removeChild: jest.fn() },
  };
  URL.createObjectURL = jest.fn((blob) => {
    captured.blob = blob;
    return "blob:mock-url";
  });
  URL.revokeObjectURL = jest.fn();
  return { captured, link };
}

describe("noteOption — Happy Path", () => {
  it("shows the exact report and inserts it into a new note on 'insert'", async () => {
    const app = makeMockApp();
    await noteOption(app, "u-1");
    expect(app.findNote).toHaveBeenCalledWith({ uuid: "u-1" });
    expect(app.getNoteBacklinkContents).toHaveBeenCalledTimes(2);
    expect(app.alert).toHaveBeenCalledWith(EXPECTED_REPORT, {
      actions: BACKLINK_ACTIONS,
      preface: "Backlinks Plugin",
    });
    expect(app.createNote).toHaveBeenCalledWith("Target - Backlinks", [
      "-reports/-back-links",
    ]);
    expect(app.insertNoteContent).toHaveBeenCalledWith(
      { uuid: "new-uuid" },
      EXPECTED_REPORT,
    );
  });

  it("reports load progress through app.context.setStatus", async () => {
    const app = makeMockApp();
    await noteOption(app, "u-1");
    expect(app.context.setStatus).toHaveBeenNthCalledWith(
      1,
      "Loading backlinks 1/2...",
    );
    expect(app.context.setStatus).toHaveBeenNthCalledWith(
      2,
      "Loading backlinks 2/2...",
    );
  });

  it("downloads the exact report as '<note name>.md' on 'download'", async () => {
    const { captured, link } = installDomStub();
    const app = makeMockApp({ alert: jest.fn(async () => "download") });
    await noteOption(app, "u-1");
    expect(app.createNote).not.toHaveBeenCalled();
    expect(link.download).toBe("Target.md");
    await expect(captured.blob.text()).resolves.toBe(EXPECTED_REPORT);
  });

  it("uses app.saveFile for downloads when available", async () => {
    installDomStub();
    const saveFile = jest.fn(async () => {});
    const app = makeMockApp({
      alert: jest.fn(async () => "download"),
      saveFile,
    });
    await noteOption(app, "u-1");
    expect(saveFile).toHaveBeenCalledTimes(1);
    const [blob, filename] = saveFile.mock.calls[0];
    expect(blob).toBeInstanceOf(Blob);
    expect(filename).toBe("Target.md");
    expect(globalThis.document.createElement).not.toHaveBeenCalled();
  });
});

describe("noteOption — Edge Cases", () => {
  it("alerts 'Note has no backlinks' when the backlink list is empty", async () => {
    const app = makeMockApp({ getNoteBacklinks: jest.fn(async () => []) });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith("Note has no backlinks");
    expect(app.createNote).not.toHaveBeenCalled();
  });

  it("treats a non-array backlink result as no backlinks", async () => {
    const app = makeMockApp({
      getNoteBacklinks: jest.fn(async () => "abc"),
    });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith("Note has no backlinks");
    expect(app.getNoteBacklinkContents).not.toHaveBeenCalled();
  });

  it("alerts a clear message and stops when the note is not found", async () => {
    const app = makeMockApp({ findNote: jest.fn(async () => null) });
    await expect(noteOption(app, "gone")).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith(NOTE_NOT_FOUND_MESSAGE);
    expect(app.getNoteBacklinks).not.toHaveBeenCalled();
    expect(app.createNote).not.toHaveBeenCalled();
  });

  it("uses a fallback title when the note name is null (insert)", async () => {
    const app = makeMockApp({
      findNote: jest.fn(async ({ uuid }) => ({
        name: null,
        tags: [],
        uuid,
      })),
    });
    await noteOption(app, "u-1");
    expect(app.createNote).toHaveBeenCalledWith("Untitled - Backlinks", [
      "-reports/-back-links",
    ]);
  });

  it("uses a fallback filename when the note name is null (download)", async () => {
    const { link } = installDomStub();
    const app = makeMockApp({
      findNote: jest.fn(async ({ uuid }) => ({
        name: null,
        tags: [],
        uuid,
      })),
      alert: jest.fn(async () => "download"),
    });
    await noteOption(app, "u-1");
    expect(link.download).toBe("Untitled.md");
  });

  it("keeps the report when one source fails to load", async () => {
    const app = makeMockApp({
      getNoteBacklinkContents: jest.fn(async (_target, source) => {
        if (source.name === "Src1") throw new Error("boom");
        return [`content of ${source.name} A`];
      }),
    });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    const inserted = app.insertNoteContent.mock.calls[0][1];
    expect(inserted).toContain("Could not load backlinks from this note");
    expect(inserted).toContain("content of Src2 A");
    expect(app.createNote).toHaveBeenCalledTimes(1);
  });

  it("refuses to insert a report over the 100k limit and explains why", async () => {
    const app = makeMockApp({
      getNoteBacklinkContents: jest.fn(async () => ["x".repeat(120000)]),
      alert: jest.fn(async () => "insert"),
    });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).not.toHaveBeenCalled();
    const messages = app.alert.mock.calls.map((call) => call[0]);
    expect(messages[1]).toContain("insert limit");
  });

  it("accepts a zero-based action index (0 = insert, 1 = download)", async () => {
    const insertApp = makeMockApp({ alert: jest.fn(async () => 0) });
    await noteOption(insertApp, "u-1");
    expect(insertApp.createNote).toHaveBeenCalledTimes(1);

    const { link } = installDomStub();
    const downloadApp = makeMockApp({ alert: jest.fn(async () => 1) });
    await noteOption(downloadApp, "u-1");
    expect(downloadApp.createNote).not.toHaveBeenCalled();
    expect(link.download).toBe("Target.md");
  });

  it("does nothing when the user dismisses the alert (null action)", async () => {
    const app = makeMockApp({ alert: jest.fn(async () => null) });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).not.toHaveBeenCalled();
    expect(app.insertNoteContent).not.toHaveBeenCalled();
  });

  it("does nothing for an unknown action value", async () => {
    const app = makeMockApp({
      alert: jest.fn(async () => "something-else"),
    });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).not.toHaveBeenCalled();
  });
});

describe("noteOption — Error Handling", () => {
  it("throws a clear error when noteUUID is missing and never calls the API", async () => {
    for (const badUuid of ["", "   ", undefined, null, 42]) {
      const app = makeMockApp();
      await expect(noteOption(app, badUuid)).rejects.toThrow(
        "Backlinks: noteUUID is required",
      );
      expect(app.findNote).not.toHaveBeenCalled();
    }
  });

  it("propagates contextual errors from the API layer", async () => {
    const app = makeMockApp({
      findNote: jest.fn(async () => {
        throw new Error("boom");
      }),
    });
    await expect(noteOption(app, "u-1")).rejects.toThrow(
      "Backlinks: failed to find note u-1: boom",
    );
  });

  it("does not fail the report when status reporting fails", async () => {
    const app = makeMockApp({
      context: {
        setStatus: jest.fn(async () => {
          throw new Error("no status");
        }),
      },
    });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).toHaveBeenCalledTimes(1);
  });
});

describe("noteOption — Regression", () => {
  it("does not crash on a null backlink list (regression: pre-guard .length crash)", async () => {
    const app = makeMockApp({ getNoteBacklinks: jest.fn(async () => null) });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith("Note has no backlinks");
  });

  it("sanitizes a hostile note name in the downloaded filename (security fix)", async () => {
    const { link } = installDomStub();
    const app = makeMockApp({
      findNote: jest.fn(async ({ uuid }) => ({
        name: "a/b\\c",
        tags: [],
        uuid,
      })),
      alert: jest.fn(async () => "download"),
    });
    await noteOption(app, "u-1");
    expect(link.download).toBe("a-b-c.md");
  });

  it("preserves the contextual error cause through the handler (refactor regression)", async () => {
    const original = new Error("boom");
    const app = makeMockApp({
      findNote: jest.fn(async () => {
        throw original;
      }),
    });
    const error = await noteOption(app, "u-1").catch((e) => e);
    expect(error.message).toMatch(/failed to find note u-1/);
    expect(error.cause).toBe(original);
  });
});
