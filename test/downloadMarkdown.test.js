import { jest } from "@jest/globals";
import { downloadMarkdown } from "../lib/downloadMarkdown.js";

// Minimal DOM/URL stub: captures the created anchor and blob URL.
function installDomStub({ failAppend = false } = {}) {
  const captured = {
    blob: null,
    appended: false,
    removed: false,
    clicked: false,
    revoked: null,
  };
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
        if (failAppend) throw new Error("append failed");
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
    await downloadMarkdown({}, "# Report\nbody", "Target.md");
    expect(link.download).toBe("Target.md");
    expect(captured.blob).toBeInstanceOf(Blob);
    expect(captured.blob.type).toBe("text/markdown;charset=utf-8");
    await expect(captured.blob.text()).resolves.toBe("# Report\nbody");
  });

  it("appends, clicks, removes the anchor and revokes the object URL", async () => {
    const { captured, link } = installDomStub();
    await downloadMarkdown({}, "content", "Target.md");
    expect(document.body.appendChild).toHaveBeenCalledWith(link);
    expect(captured.appended).toBe(true);
    expect(captured.clicked).toBe(true);
    expect(captured.removed).toBe(true);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
    expect(captured.revoked).toBe("blob:mock-url");
  });

  it("prefers app.saveFile and skips the DOM when it is available", async () => {
    installDomStub();
    const app = { saveFile: jest.fn(async () => {}) };
    await downloadMarkdown(app, "# Report", "Target.md");
    expect(app.saveFile).toHaveBeenCalledTimes(1);
    const [blob, filename] = app.saveFile.mock.calls[0];
    expect(blob).toBeInstanceOf(Blob);
    expect(filename).toBe("Target.md");
    expect(globalThis.document.createElement).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    await expect(blob.text()).resolves.toBe("# Report");
  });
});

describe("downloadMarkdown — Edge Cases", () => {
  it("downloads empty content without throwing", async () => {
    const { captured } = installDomStub();
    await expect(
      downloadMarkdown({}, "", "empty.md"),
    ).resolves.toBeUndefined();
    await expect(captured.blob.text()).resolves.toBe("");
  });

  it("falls back to a default name for a null filename", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", null);
    expect(link.download).toBe("backlinks");
  });

  it("strips control characters and trailing dots", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", "a\nb\tc.md");
    expect(link.download).toBe("abc.md");

    await downloadMarkdown({}, "content", "Foo...");
    expect(link.download).toBe("Foo");
  });

  it("prefixes reserved Windows device names", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", "CON.md");
    expect(link.download).toBe("_CON.md");
  });

  it("caps very long filenames while keeping the extension", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", `${"a".repeat(300)}.md`);
    expect(link.download.length).toBe(200);
    expect(link.download.endsWith(".md")).toBe(true);
  });

  it("revokes the object URL even when appending the anchor fails", async () => {
    const { captured } = installDomStub({ failAppend: true });
    await expect(
      downloadMarkdown({}, "content", "Target.md"),
    ).rejects.toThrow("append failed");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
    expect(captured.revoked).toBe("blob:mock-url");
    expect(captured.removed).toBe(false);
  });

  it("propagates app.saveFile failures", async () => {
    installDomStub();
    const app = {
      saveFile: jest.fn(async () => {
        throw new Error("save failed");
      }),
    };
    await expect(
      downloadMarkdown(app, "content", "Target.md"),
    ).rejects.toThrow("save failed");
  });
});

describe("downloadMarkdown — Regression", () => {
  it("replaces path separators and invalid filename characters (security fix)", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", 'Ev/il\\Na:me*?<>"|.md');
    expect(link.download).toBe("Ev-il-Na-me------.md");
    expect(link.download).not.toMatch(/[/\\<>:"|?*]/);
  });

  it("leaves normal filenames unchanged", async () => {
    const { link } = installDomStub();
    await downloadMarkdown({}, "content", "My Normal Note - 2026.md");
    expect(link.download).toBe("My Normal Note - 2026.md");
  });
});
