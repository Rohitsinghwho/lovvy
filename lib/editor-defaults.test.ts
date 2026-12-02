import { describe, it, expect } from "vitest";
import { THEME_PRESETS, FONT_LABELS, blankConfig } from "./editor-defaults";
import { isHexColor, DEFAULT_THEME, FONT_KEYS } from "./card-config";

describe("blankConfig", () => {
  it("creates an empty card for the given template with the default theme", () => {
    const c = blankConfig("gift-unwrap");
    expect(c.templateId).toBe("gift-unwrap");
    expect(c.recipientName).toBe("");
    expect(c.senderName).toBe("");
    expect(c.message).toBe("");
    expect(c.photos).toEqual([]);
    expect(c.theme).toEqual(DEFAULT_THEME);
  });

  it("returns a fresh theme object (not a shared reference)", () => {
    const a = blankConfig("x");
    const b = blankConfig("y");
    a.theme.primary = "#000000";
    expect(b.theme.primary).toBe(DEFAULT_THEME.primary);
  });
});

describe("THEME_PRESETS", () => {
  it("every preset has valid hex colors and a known font key", () => {
    for (const p of THEME_PRESETS) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(isHexColor(p.theme.primary)).toBe(true);
      expect(isHexColor(p.theme.secondary)).toBe(true);
      expect(FONT_KEYS).toContain(p.theme.font);
    }
  });

  it("has unique preset names", () => {
    const names = THEME_PRESETS.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("FONT_LABELS", () => {
  it("labels every font key", () => {
    for (const key of FONT_KEYS) {
      expect(FONT_LABELS[key]?.length).toBeGreaterThan(0);
    }
  });
});
