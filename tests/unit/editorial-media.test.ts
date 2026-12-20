import { describe, expect, it } from "vitest";
import { editorialMedia } from "@/features/cms/editorial-media";

const certificateDocument = "9a76aef7-2a36-49de-8fd8-1a388a6c4e6d";
const item = {
  title: "Synthetic course",
  issuer: "Synthetic issuer",
  kind: "TRAINING",
  description: "A certificate fixture",
  certificateDocument,
};

describe("editorial media publication", () => {
  it("requires review when publishing an attached certificate", () => {
    expect(editorialMedia("ACHIEVEMENTS", [item])).toEqual([
      {
        id: certificateDocument,
        category: "certificate",
        mimeType: "application/pdf",
      },
    ]);
    expect(() => editorialMedia("ACHIEVEMENTS", [item], true)).toThrow(
      /Review/,
    );
    expect(
      editorialMedia(
        "ACHIEVEMENTS",
        [{ ...item, certificateReviewed: true }],
        true,
      ),
    ).toHaveLength(1);
  });

  it("rejects unsafe certificate verification links and raw file locations", () => {
    expect(() =>
      editorialMedia("ACHIEVEMENTS", [
        { ...item, verificationUrl: "javascript:void(0)" },
      ]),
    ).toThrow();
    expect(() =>
      editorialMedia("ACHIEVEMENTS", [
        { ...item, certificateDocument: "/private/file.pdf" },
      ]),
    ).toThrow();
  });
});
