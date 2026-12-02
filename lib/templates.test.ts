import { describe, it, expect, vi } from "vitest";

// The registry imports the template components, which transitively import
// canvas-confetti. Mock it so the (browser-only) library never runs in Node.
vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

import {
  listTemplates,
  getTemplate,
  templateExists,
  getTemplateIds,
} from "./templates";
import { MAX_PHOTOS } from "./upload";

const ALLOWED_CATEGORIES = ["birthday", "anniversary", "festival", "farewell"];
const ALLOWED_FIELDS = ["message", "photos", "music", "theme"];

describe("template registry", () => {
  it("exposes the registered templates", () => {
    const ids = getTemplateIds();
    expect(ids).toEqual([
      "confetti-burst",
      "gift-unwrap",
      "cake-candles",
      "photo-collage",
    ]);
    expect(listTemplates()).toHaveLength(4);
  });

  it("getTemplate returns the right template, or undefined", () => {
    expect(getTemplate("gift-unwrap")?.name).toBe("Gift Unwrap");
    expect(getTemplate("does-not-exist")).toBeUndefined();
  });

  it("templateExists reflects the registry", () => {
    expect(templateExists("confetti-burst")).toBe(true);
    expect(templateExists("nope")).toBe(false);
  });

  it("every template is well-formed", () => {
    for (const t of listTemplates()) {
      expect(t.id).toMatch(/^[a-z0-9-]+$/);
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.description.length).toBeGreaterThan(0);
      expect(ALLOWED_CATEGORIES).toContain(t.category);
      expect(typeof t.component).toBe("function");
      expect(t.editableFields.length).toBeGreaterThan(0);
      expect(t.editableFields.every((f) => ALLOWED_FIELDS.includes(f))).toBe(
        true,
      );
      expect(typeof t.isPremium).toBe("boolean");
      // Photo limit must be sane: at least 1, no more than the global ceiling.
      expect(t.maxPhotos).toBeGreaterThanOrEqual(1);
      expect(t.maxPhotos).toBeLessThanOrEqual(MAX_PHOTOS);
    }
  });

  it("has unique ids", () => {
    const ids = getTemplateIds();
    expect(new Set(ids).size).toBe(ids.length);
  });
});
