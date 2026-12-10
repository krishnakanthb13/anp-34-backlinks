import { jest } from "@jest/globals";
import { noteOption } from "../lib/noteOption.js";
import { BACKLINK_ACTIONS } from "../lib/constants.js";

// Factory pattern: sensible default mock app, override per test.
function makeMockApp(overrides = {}) {
  const sources = [
    { name: "Src1", tags: ["a", "b"] },
    { name: "Src2", tags: [] },
  ];
  return {
    findNote: jest.fn(async ({ uuid }) => ({ name: "Target", tags: ["t1"], uuid })),
    getNoteBacklinks: jest.fn(async () => sources),
    getNoteBacklinkContents: jest.fn(async (_target, source) => [
      `content of ${source.name} A`,
      `content of ${source.name} B`,
    ]),
    alert: jest.fn(async () => "insert"),
    createNote: jest.fn(async () => "new-uuid"),
    insertNoteContent: jest.fn(async () => {}),
    ...overrides,
  };
}

const EXPECTED_REPORT =
  "Note Name: Src1\nNote Tag's: a,b\n\ncontent of Src1 A\n\ncontent of Src1 B" +
  "\n\n---\n\n" +
  "Note Name: Src2\nNote Tag's: \n\ncontent of Src2 A\n\ncontent of Src2 B" +
  "\n\n---\n\n" +
  "> Source Note Name: Target\n> Source Note Tag's: t1\n> Source Note UUID: u-1\n\n---";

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
    expect(app.insertNoteContent).toHaveBeenCalledWith({ uuid: "new-uuid" }, EXPECTED_REPORT);
  });

  it("downloads the exact report as '<note name>.md' on 'download'", async () => {
    installDomStub();
    const { captured, link } = installDomStub();
    const app = makeMockApp({ alert: jest.fn(async () => "download") });
    await noteOption(app, "u-1");
    expect(app.createNote).not.toHaveBeenCalled();
    expect(link.download).toBe("Target.md");
    await expect(captured.blob.text()).resolves.toBe(EXPECTED_REPORT);
  });
});

describe("noteOption — Edge Cases", () => {
  it("alerts 'Note has no backlinks' when the backlink list is empty", async () => {
    const app = makeMockApp({ getNoteBacklinks: jest.fn(async () => []) });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith("Note has no backlinks");
    expect(app.createNote).not.toHaveBeenCalled();
  });

  it("does nothing when the user dismisses the alert (null action)", async () => {
    const app = makeMockApp({ alert: jest.fn(async () => null) });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).not.toHaveBeenCalled();
    expect(app.insertNoteContent).not.toHaveBeenCalled();
  });

  it("does nothing for an unknown action value", async () => {
    const app = makeMockApp({ alert: jest.fn(async () => "something-else") });
    await expect(noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.createNote).not.toHaveBeenCalled();
  });
});

describe("noteOption — Error Handling", () => {
  it("throws a clear error when noteUUID is missing and never calls the API", async () => {
    for (const badUuid of ["", undefined, null]) {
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

  it("propagates contextual content-load errors naming the source note", async () => {
    const app = makeMockApp({
      getNoteBacklinkContents: jest.fn(async () => {
        throw new Error("boom");
      }),
    });
    await expect(noteOption(app, "u-1")).rejects.toThrow(
      'Backlinks: failed to load backlink contents for "Src1": boom',
    );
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
      findNote: jest.fn(async ({ uuid }) => ({ name: "a/b\\c", tags: [], uuid })),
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
