import { jest } from "@jest/globals";
import { downloadMarkdown } from "../lib/downloadMarkdown.js";

// Minimal DOM/URL stub: captures the created anchor and blob URL.
function installDomStub() {
  const captured = { blob: null, appended: false, removed: false, clicked: false, revoked: null };
  const link = {
    href: "",
    download: "",
    click() {
      captured.clicked = true;
    },
  };
  globalThis.document = {
    createElement: jest.fn(() => link),
    body: {
      appendChild: jest.fn(() => {
        captured.appended = true;
      }),
      removeChild: jest.fn(() => {
        captured.removed = true;
      }),
    },
  };
  URL.createObjectURL = jest.fn((blob) => {
    captured.blob = blob;
    return "blob:mock-url";
  });
  URL.revokeObjectURL = jest.fn((url) => {
    captured.revoked = url;
  });
  return { captured, link };
}

describe("downloadMarkdown — Happy Path", () => {
  it("downloads the content as a markdown blob with the given filename", async () => {
    const { captured, link } = installDomStub();
    downloadMarkdown("# Report\nbody", "Target.md");
    expect(link.download).toBe("Target.md");
    expect(captured.blob).toBeInstanceOf(Blob);
    expect(captured.blob.type).toBe("text/markdown;charset=utf-8");
    await expect(captured.blob.text()).resolves.toBe("# Report\nbody");
  });

  it("appends, clicks, removes the anchor and revokes the object URL", () => {
    const { captured, link } = installDomStub();
    downloadMarkdown("content", "Target.md");
    expect(document.body.appendChild).toHaveBeenCalledWith(link);
    expect(captured.appended).toBe(true);
    expect(captured.clicked).toBe(true);
    expect(captured.removed).toBe(true);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
    expect(captured.revoked).toBe("blob:mock-url");
  });
});

describe("downloadMarkdown — Edge Cases", () => {
  it("downloads empty content without throwing", async () => {
    const { captured } = installDomStub();
    expect(() => downloadMarkdown("", "empty.md")).not.toThrow();
    await expect(captured.blob.text()).resolves.toBe("");
  });

  it("treats a null filename as an empty download name", () => {
    const { link } = installDomStub();
    expect(() => downloadMarkdown("content", null)).not.toThrow();
    expect(link.download).toBe("");
  });
});

describe("downloadMarkdown — Regression", () => {
  it("replaces path separators and invalid filename characters (security fix)", () => {
    const { link } = installDomStub();
    downloadMarkdown("content", 'Ev/il\\Na:me*?<>\"|.md');
    expect(link.download).toBe("Ev-il-Na-me------.md");
    expect(link.download).not.toMatch(/[/\\]/);
  });

  it("leaves normal filenames unchanged", () => {
    const { link } = installDomStub();
    downloadMarkdown("content", "My Normal Note - 2026.md");
    expect(link.download).toBe("My Normal Note - 2026.md");
  });
});
