import {
  formatBacklinkEntry,
  formatSourceTrailer,
  joinBacklinkSections,
} from "../lib/formatBacklinks.js";

const SOURCE = { name: "Src1", tags: ["a", "b"] };
const TARGET = { name: "Target", tags: ["t1"], uuid: "u-1" };

describe("formatBacklinkEntry — Happy Path", () => {
  it("formats name, tags, and excerpts joined by blank lines", () => {
    expect(formatBacklinkEntry(SOURCE, ["A", "B"])).toBe(
      "Note Name: Src1\nNote Tag's: a,b\n\nA\n\nB",
    );
  });

  it("formats an empty tags array as an empty tag list", () => {
    expect(formatBacklinkEntry({ name: "Src2", tags: [] }, ["A"])).toBe(
      "Note Name: Src2\nNote Tag's: \n\nA",
    );
  });
});

describe("formatBacklinkEntry — Edge Cases", () => {
  it("returns a trailing blank line when contents are empty", () => {
    expect(formatBacklinkEntry(SOURCE, [])).toBe(
      "Note Name: Src1\nNote Tag's: a,b\n\n",
    );
  });

  it("defaults name and tags when the handle is null", () => {
    expect(formatBacklinkEntry(null, ["x"])).toBe("Note Name: \nNote Tag's: \n\nx");
  });

  it("defaults tags when the handle has no tags property", () => {
    expect(formatBacklinkEntry({ name: "Src" }, ["x"])).toBe(
      "Note Name: Src\nNote Tag's: \n\nx",
    );
  });

  it("renders empty contents when contents are null", () => {
    expect(formatBacklinkEntry(SOURCE, null)).toBe("Note Name: Src1\nNote Tag's: a,b\n\n");
  });

  it("passes through a non-array contents value as a string", () => {
    expect(formatBacklinkEntry(SOURCE, "single excerpt")).toBe(
      "Note Name: Src1\nNote Tag's: a,b\n\nsingle excerpt",
    );
  });
});

describe("formatSourceTrailer — Happy Path", () => {
  it("formats the quoted source trailer ending with the rule separator", () => {
    expect(formatSourceTrailer(TARGET)).toBe(
      "> Source Note Name: Target\n> Source Note Tag's: t1\n> Source Note UUID: u-1\n\n---",
    );
  });
});

describe("formatSourceTrailer — Edge Cases", () => {
  it("defaults all fields when the handle is null", () => {
    expect(formatSourceTrailer(null)).toBe(
      "> Source Note Name: \n> Source Note Tag's: \n> Source Note UUID: \n\n---",
    );
  });
});

describe("joinBacklinkSections — Happy Path", () => {
  it("joins sections with the horizontal-rule separator", () => {
    expect(joinBacklinkSections(["x", "y"])).toBe("x\n\n---\n\ny");
  });

  it("returns a single section unchanged", () => {
    expect(joinBacklinkSections(["only"])).toBe("only");
  });
});

describe("joinBacklinkSections — Edge Cases", () => {
  it("returns an empty string for an empty sections array", () => {
    expect(joinBacklinkSections([])).toBe("");
  });

  it("returns an empty string for non-array input", () => {
    expect(joinBacklinkSections(null)).toBe("");
    expect(joinBacklinkSections("nope")).toBe("");
  });
});

describe("format helpers — Error Handling", () => {
  it("does not throw on null handles or contents", () => {
    expect(() => formatBacklinkEntry(undefined, undefined)).not.toThrow();
    expect(() => formatSourceTrailer(undefined)).not.toThrow();
    expect(() => joinBacklinkSections(undefined)).not.toThrow();
  });

  it("stringifies non-array numeric contents instead of throwing", () => {
    expect(formatBacklinkEntry(SOURCE, 42)).toBe("Note Name: Src1\nNote Tag's: a,b\n\n42");
  });
});
