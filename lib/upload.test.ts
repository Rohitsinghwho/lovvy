import { describe, it, expect } from "vitest";
import {
  validateImageFile,
  extensionForType,
  MAX_UPLOAD_BYTES,
} from "./upload";

describe("validateImageFile", () => {
  it("accepts jpg/png/webp under the size limit", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validateImageFile({ type, size: 1000 })).toEqual({ ok: true });
    }
  });

  it("rejects non-image and disallowed types", () => {
    for (const type of ["image/gif", "image/svg+xml", "application/pdf", ""]) {
      const r = validateImageFile({ type, size: 1000 });
      expect(r.ok).toBe(false);
    }
  });

  it("rejects files over the size limit", () => {
    const r = validateImageFile({
      type: "image/jpeg",
      size: MAX_UPLOAD_BYTES + 1,
    });
    expect(r.ok).toBe(false);
  });

  it("accepts a file exactly at the limit", () => {
    expect(
      validateImageFile({ type: "image/png", size: MAX_UPLOAD_BYTES }),
    ).toEqual({ ok: true });
  });
});

describe("extensionForType", () => {
  it("maps known types", () => {
    expect(extensionForType("image/png")).toBe("png");
    expect(extensionForType("image/webp")).toBe("webp");
    expect(extensionForType("image/jpeg")).toBe("jpg");
  });

  it("defaults unknown types to jpg", () => {
    expect(extensionForType("image/tiff")).toBe("jpg");
  });
});
