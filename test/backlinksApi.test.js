import { jest } from "@jest/globals";
import {
  createBacklinksNote,
  findNoteByUuid,
  getBacklinkContents,
  getBacklinkHandles,
  promptBacklinkAction,
  showNoBacklinksAlert,
} from "../lib/backlinksApi.js";
import { BACKLINK_ACTIONS, NO_BACKLINKS_MESSAGE } from "../lib/constants.js";

// Factory pattern: sensible default mock app, override per test.
function makeMockApp(overrides = {}) {
  return {
    findNote: jest.fn(async ({ uuid }) => ({ name: "Target", tags: ["t1"], uuid })),
    getNoteBacklinks: jest.fn(async () => [{ name: "Src", tags: [] }]),
    getNoteBacklinkContents: jest.fn(async () => ["excerpt"]),
    alert: jest.fn(async () => "insert"),
    createNote: jest.fn(async () => "new-uuid"),
    insertNoteContent: jest.fn(async () => {}),
    ...overrides,
  };
}

describe("findNoteByUuid — Happy Path", () => {
  it("calls app.findNote with a uuid handle and returns the note", async () => {
    const app = makeMockApp();
    await expect(findNoteByUuid(app, "u-1")).resolves.toEqual({
      name: "Target",
      tags: ["t1"],
      uuid: "u-1",
    });
    expect(app.findNote).toHaveBeenCalledWith({ uuid: "u-1" });
  });
});

describe("getBacklinkHandles — Happy Path", () => {
  it("calls app.getNoteBacklinks with the target handle", async () => {
    const app = makeMockApp();
    const target = { uuid: "u-1" };
    await expect(getBacklinkHandles(app, target)).resolves.toEqual([{ name: "Src", tags: [] }]);
    expect(app.getNoteBacklinks).toHaveBeenCalledWith(target);
  });
});

describe("getBacklinkContents — Happy Path", () => {
  it("calls app.getNoteBacklinkContents with target and source handles", async () => {
    const app = makeMockApp();
    const target = { uuid: "u-1" };
    const source = { name: "Src", tags: [] };
    await expect(getBacklinkContents(app, target, source)).resolves.toEqual(["excerpt"]);
    expect(app.getNoteBacklinkContents).toHaveBeenCalledWith(target, source);
  });
});

describe("promptBacklinkAction — Happy Path", () => {
  it("alerts with the report, actions, and plugin preface", async () => {
    const app = makeMockApp();
    await expect(promptBacklinkAction(app, "REPORT")).resolves.toBe("insert");
    expect(app.alert).toHaveBeenCalledWith("REPORT", {
      actions: BACKLINK_ACTIONS,
      preface: "Backlinks Plugin",
    });
  });
});

describe("promptBacklinkAction — Edge Cases", () => {
  it("passes through null when the user dismisses the alert", async () => {
    const app = makeMockApp({ alert: jest.fn(async () => null) });
    await expect(promptBacklinkAction(app, "REPORT")).resolves.toBeNull();
  });
});

describe("showNoBacklinksAlert — Happy Path", () => {
  it("alerts with only the no-backlinks message", async () => {
    const app = makeMockApp();
    await showNoBacklinksAlert(app);
    expect(app.alert).toHaveBeenCalledWith(NO_BACKLINKS_MESSAGE);
    expect(app.alert.mock.calls[0]).toHaveLength(1);
  });
});

describe("createBacklinksNote — Happy Path", () => {
  it("creates the suffixed note with report tags, then inserts the report", async () => {
    const app = makeMockApp();
    await createBacklinksNote(app, "Target", "REPORT");
    expect(app.createNote).toHaveBeenCalledWith("Target - Backlinks", ["-reports/-back-links"]);
    expect(app.insertNoteContent).toHaveBeenCalledWith({ uuid: "new-uuid" }, "REPORT");
    expect(app.createNote.mock.invocationCallOrder[0]).toBeLessThan(
      app.insertNoteContent.mock.invocationCallOrder[0],
    );
  });
});

describe("backlinksApi — Error Handling", () => {
  it("wraps findNote failures with context and preserves the cause", async () => {
    const original = new Error("boom");
    const app = makeMockApp({ findNote: jest.fn(async () => { throw original; }) });
    const error = await findNoteByUuid(app, "u-1").catch((e) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("Backlinks: failed to find note u-1: boom");
    expect(error.cause).toBe(original);
  });

  it("wraps getNoteBacklinks failures with context", async () => {
    const app = makeMockApp({
      getNoteBacklinks: jest.fn(async () => { throw new Error("boom"); }),
    });
    await expect(getBacklinkHandles(app, { uuid: "u-1" })).rejects.toThrow(
      "Backlinks: failed to load backlinks: boom",
    );
  });

  it("wraps getNoteBacklinkContents failures with the source note name", async () => {
    const app = makeMockApp({
      getNoteBacklinkContents: jest.fn(async () => { throw new Error("boom"); }),
    });
    await expect(
      getBacklinkContents(app, { uuid: "u-1" }, { name: "Src" }),
    ).rejects.toThrow('Backlinks: failed to load backlink contents for "Src": boom');
  });

  it("wraps alert failures with context", async () => {
    const app = makeMockApp({
      alert: jest.fn(async () => { throw new Error("boom"); }),
    });
    await expect(promptBacklinkAction(app, "REPORT")).rejects.toThrow(
      "Backlinks: failed to show backlinks alert: boom",
    );
    await expect(showNoBacklinksAlert(app)).rejects.toThrow(
      "Backlinks: failed to show backlinks alert: boom",
    );
  });

  it("does not swallow createNote failures and skips the insert", async () => {
    const app = makeMockApp({
      createNote: jest.fn(async () => { throw new Error("boom"); }),
    });
    await expect(createBacklinksNote(app, "Target", "REPORT")).rejects.toThrow(
      "Backlinks: failed to create backlinks note: boom",
    );
    expect(app.insertNoteContent).not.toHaveBeenCalled();
  });

  it("wraps insertNoteContent failures with context", async () => {
    const app = makeMockApp({
      insertNoteContent: jest.fn(async () => { throw new Error("boom"); }),
    });
    await expect(createBacklinksNote(app, "Target", "REPORT")).rejects.toThrow(
      "Backlinks: failed to insert backlinks into new note: boom",
    );
    expect(app.createNote).toHaveBeenCalledTimes(1);
  });
});

describe("backlinksApi — Regression", () => {
  it("never swallows API errors (regression: contextual rethrow with cause)", async () => {
    const original = new Error("boom");
    const app = makeMockApp({ findNote: jest.fn(async () => { throw original; }) });
    await expect(findNoteByUuid(app, "u-1")).rejects.toThrow(/failed to find note/);
    await expect(findNoteByUuid(app, "u-1").catch((e) => e.cause)).resolves.toBe(original);
  });
});
