import { describe, it, expect } from "vitest";
import { withAlpha } from "./color";

describe("withAlpha", () => {
  it("converts a 6-digit hex to rgba", () => {
    expect(withAlpha("#ec4899", 0.5)).toBe("rgba(236, 72, 153, 0.5)");
  });

  it("expands a 3-digit hex", () => {
    expect(withAlpha("#f0a", 1)).toBe("rgba(255, 0, 170, 1)");
  });

  it("drops the alpha channel from an 8-digit hex", () => {
    expect(withAlpha("#ec489980", 0.2)).toBe("rgba(236, 72, 153, 0.2)");
  });

  it("clamps alpha into [0, 1]", () => {
    expect(withAlpha("#000000", 5)).toBe("rgba(0, 0, 0, 1)");
    expect(withAlpha("#000000", -2)).toBe("rgba(0, 0, 0, 0)");
  });

  it("falls back to transparent black for unparseable input", () => {
    expect(withAlpha("not-a-color", 0.3)).toBe("rgba(0, 0, 0, 0.3)");
  });
});
