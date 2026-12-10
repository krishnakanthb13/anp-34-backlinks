import { jest } from "@jest/globals";
import plugin from "../backlinks.js";

function makeMockApp(overrides = {}) {
  return {
    findNote: jest.fn(async ({ uuid }) => ({ name: "Target", tags: [], uuid })),
    getNoteBacklinks: jest.fn(async () => []),
    getNoteBacklinkContents: jest.fn(async () => []),
    alert: jest.fn(async () => null),
    createNote: jest.fn(async () => "new-uuid"),
    insertNoteContent: jest.fn(async () => {}),
    ...overrides,
  };
}

describe("backlinks entry — Happy Path", () => {
  it("exports a plugin object exposing only noteOption", () => {
    expect(Object.keys(plugin)).toEqual(["noteOption"]);
    expect(typeof plugin.noteOption).toBe("function");
  });

  it("delegates noteOption calls to the handler (empty backlinks alert)", async () => {
    const app = makeMockApp();
    await expect(plugin.noteOption(app, "u-1")).resolves.toBeUndefined();
    expect(app.findNote).toHaveBeenCalledWith({ uuid: "u-1" });
    expect(app.alert).toHaveBeenCalledWith("Note has no backlinks");
  });
});

describe("backlinks entry — Edge Cases", () => {
  it("propagates the missing-UUID guard from the handler", async () => {
    const app = makeMockApp();
    await expect(plugin.noteOption(app, "")).rejects.toThrow(
      "Backlinks: noteUUID is required",
    );
    expect(app.findNote).not.toHaveBeenCalled();
  });
});
