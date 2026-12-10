import {
  formatBacklinkEntry,
  formatBacklinkFailure,
  formatSourceTrailer,
  joinBacklinkSections,
} from "../lib/formatBacklinks.js";

const SOURCE = { name: "Src1", tags: ["a", "b"] };
const TARGET = { name: "Target", tags: ["t1"], uuid: "u-1" };

describe("formatBacklinkEntry — Happy Path", () => {
  it("formats name, comma-separated tags, and excerpts joined by blank lines", () => {
    expect(formatBacklinkEntry(SOURCE, ["A", "B"])).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\nA\n\nB",
    );
  });

  it("formats an empty tags array as an empty tag list", () => {
    expect(formatBacklinkEntry({ name: "Src2", tags: [] }, ["A"])).toBe(
      "Note Name: Src2\nNote Tags: \n\nA",
    );
  });
});

describe("formatBacklinkEntry — Edge Cases", () => {
  it("returns a trailing blank line when contents are empty", () => {
    expect(formatBacklinkEntry(SOURCE, [])).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\n",
    );
  });

  it("falls back to the default name when the handle is null", () => {
    expect(formatBacklinkEntry(null, ["x"])).toBe(
      "Note Name: Untitled\nNote Tags: \n\nx",
    );
  });

  it("defaults tags when the handle has no tags property", () => {
    expect(formatBacklinkEntry({ name: "Src" }, ["x"])).toBe(
      "Note Name: Src\nNote Tags: \n\nx",
    );
  });

  it("renders empty contents when contents are null", () => {
    expect(formatBacklinkEntry(SOURCE, null)).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\n",
    );
  });

  it("passes through a non-array contents value as a string", () => {
    expect(formatBacklinkEntry(SOURCE, "single excerpt")).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\nsingle excerpt",
    );
  });

  it("collapses newlines in names and tags to keep the header on one line", () => {
    expect(
      formatBacklinkEntry({ name: "A\nB", tags: ["x\ny", "z"] }, ["c"]),
    ).toBe("Note Name: A B\nNote Tags: x y, z\n\nc");
  });

  it("escapes horizontal-rule-only lines so excerpts cannot split sections", () => {
    expect(formatBacklinkEntry(SOURCE, ["above\n---\nbelow"])).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\nabove\n\\---\nbelow",
    );
    expect(formatBacklinkEntry(SOURCE, ["***"])).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\n\\***",
    );
  });
});

describe("formatBacklinkFailure", () => {
  it("renders a readable failure section naming the source note", () => {
    expect(formatBacklinkFailure({ name: "Src" }, new Error("boom"))).toBe(
      "Note Name: Src\n\n> ⚠️ Could not load backlinks from this note: boom",
    );
  });

  it("falls back to the default name and stringifies non-Errors", () => {
    expect(formatBacklinkFailure(null, "nope")).toBe(
      "Note Name: Untitled\n\n> ⚠️ Could not load backlinks from this note: nope",
    );
  });

  it("collapses newlines in the error detail", () => {
    expect(formatBacklinkFailure({ name: "Src" }, new Error("a\nb"))).toBe(
      "Note Name: Src\n\n> ⚠️ Could not load backlinks from this note: a b",
    );
  });
});

describe("formatSourceTrailer — Happy Path", () => {
  it("formats the quoted target trailer ending with the rule separator", () => {
    expect(formatSourceTrailer(TARGET)).toBe(
      "> Target Note Name: Target\n> Target Note Tags: t1\n> Target Note UUID: u-1\n\n---",
    );
  });
});

describe("formatSourceTrailer — Edge Cases", () => {
  it("defaults name and fields when the handle is null", () => {
    expect(formatSourceTrailer(null)).toBe(
      "> Target Note Name: Untitled\n> Target Note Tags: \n> Target Note UUID: \n\n---",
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
    expect(() => formatBacklinkFailure(undefined, undefined)).not.toThrow();
    expect(() => joinBacklinkSections(undefined)).not.toThrow();
  });

  it("stringifies non-array numeric contents instead of throwing", () => {
    expect(formatBacklinkEntry(SOURCE, 42)).toBe(
      "Note Name: Src1\nNote Tags: a, b\n\n42",
    );
  });
});
