import { describe, expect, it } from "vitest";
import { inspectMedia } from "../../src/features/cms/media";

describe("CMS media restrictions", () => {
  it("rejects disguised, oversized and truncated files", async () => {
    await expect(
      inspectMedia(new File(["<svg/>"], "wrong.png", { type: "image/png" })),
    ).rejects.toThrow();
    await expect(
      inspectMedia(
        new File([new Uint8Array(800_001)], "large.pdf", {
          type: "application/pdf",
        }),
      ),
    ).rejects.toThrow();
    await expect(
      inspectMedia(
        new File(["%PDF-1.7"], "truncated.pdf", { type: "application/pdf" }),
      ),
    ).rejects.toThrow();
  });

  it("accepts a checked PNG fixture and rejects changed chunk bytes", async () => {
    const bytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVQImWPwMEz6DwADewHbE6iLygAAAABJRU5ErkJggg==",
      "base64",
    );
    const image = await inspectMedia(
      new File([bytes], "test.png", { type: "image/png" }),
    );
    expect({ width: image.width, height: image.height }).toEqual({
      width: 1,
      height: 1,
    });
    bytes[29] ^= 1;
    await expect(
      inspectMedia(new File([bytes], "test.png", { type: "image/png" })),
    ).rejects.toThrow();
  });
});
