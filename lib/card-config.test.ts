import { describe, it, expect } from "vitest";
import {
  normalizeCardConfig,
  isHexColor,
  isRenderableConfig,
  DEFAULT_THEME,
  LIMITS,
} from "./card-config";

describe("isHexColor", () => {
  it("accepts 3/4/6/8-digit hex", () => {
    expect(isHexColor("#abc")).toBe(true);
    expect(isHexColor("#abcd")).toBe(true);
    expect(isHexColor("#aabbcc")).toBe(true);
    expect(isHexColor("#aabbccdd")).toBe(true);
  });

  it("rejects non-hex strings and non-strings", () => {
    expect(isHexColor("red")).toBe(false);
    expect(isHexColor("#ggg")).toBe(false);
    expect(isHexColor("aabbcc")).toBe(false); // missing #
    expect(isHexColor(123)).toBe(false);
    expect(isHexColor(null)).toBe(false);
  });
});

describe("normalizeCardConfig", () => {
  it("returns a safe config with defaults for empty/garbage input", () => {
    for (const bad of [null, undefined, "nope", 42, []]) {
      const c = normalizeCardConfig(bad);
      expect(c.templateId).toBe("");
      expect(c.recipientName).toBe("");
      expect(c.message).toBe("");
      expect(c.photos).toEqual([]);
      expect(c.theme).toEqual(DEFAULT_THEME);
      expect(c.musicId).toBeUndefined();
    }
  });

  it("trims and collapses whitespace, and caps length", () => {
    const c = normalizeCardConfig({
      recipientName: "  Aarav   Sharma  ",
      message: "x".repeat(LIMITS.message + 50),
    });
    expect(c.recipientName).toBe("Aarav Sharma");
    expect(c.message.length).toBe(LIMITS.message);
  });

  it("keeps only http(s) photo URLs and caps the count", () => {
    const c = normalizeCardConfig({
      photos: [
        "https://cdn.example.com/a.jpg",
        "http://example.com/b.png",
        "javascript:alert(1)",
        42,
        ...Array.from({ length: 20 }, (_, i) => `https://x/${i}.jpg`),
      ],
    });
    expect(c.photos.length).toBe(LIMITS.maxPhotos);
    expect(c.photos.every((p) => /^https?:\/\//.test(p))).toBe(true);
  });

  it("falls back to default theme colors for invalid hex", () => {
    const c = normalizeCardConfig({
      theme: { primary: "red", secondary: "#112233", font: "serif" },
    });
    expect(c.theme.primary).toBe(DEFAULT_THEME.primary); // invalid -> default
    expect(c.theme.secondary).toBe("#112233"); // valid -> kept
    expect(c.theme.font).toBe("serif");
  });

  it("falls back to default font for an unknown font key", () => {
    const c = normalizeCardConfig({ theme: { font: "wingdings" } });
    expect(c.theme.font).toBe(DEFAULT_THEME.font);
  });

  it("keeps extras only when it is a plain object", () => {
    expect(normalizeCardConfig({ extras: { a: 1 } }).extras).toEqual({ a: 1 });
    expect(normalizeCardConfig({ extras: [1, 2] }).extras).toBeUndefined();
    expect(normalizeCardConfig({ extras: "x" }).extras).toBeUndefined();
  });

  it("never throws on deeply weird input", () => {
    expect(() =>
      normalizeCardConfig({ theme: 5, photos: {}, message: {} }),
    ).not.toThrow();
  });
});

describe("isRenderableConfig", () => {
  it("is true only with a templateId and a recipient name", () => {
    const base = normalizeCardConfig({
      templateId: "confetti-burst",
      recipientName: "Aarav",
    });
    expect(isRenderableConfig(base)).toBe(true);
    expect(isRenderableConfig({ ...base, templateId: "" })).toBe(false);
    expect(isRenderableConfig({ ...base, recipientName: "" })).toBe(false);
  });
});
