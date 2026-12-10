import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const bundlePath = path.join(here, "..", "build", "backlinks.compiled.js");

describe("compiled bundle — freshness", () => {
  it("contains the current source symbols (rebuild with: node esbuild.js 34)", async () => {
    const bundle = await readFile(bundlePath, "utf8");
    const markers = [
      "sanitizeDownloadFilename",
      "MAX_INSERT_CHARS",
      "buildReportTooLargeMessage",
      "deleteNoteByUuid",
      "formatBacklinkFailure",
      "setStatusMessage",
      "Target Note Name",
    ];
    for (const marker of markers) {
      expect(bundle).toContain(marker);
    }
  });

  it("does not contain removed legacy strings", async () => {
    const bundle = await readFile(bundlePath, "utf8");
    expect(bundle).not.toContain("Note Tag's");
    expect(bundle).not.toContain("Source Note Name");
  });
});
