import { describe, it, expect } from "vitest";
import { slugify, randomToken, generateCardSlug } from "./slug";

describe("slugify", () => {
  it("lowercases and hyphenates spaces", () => {
    expect(slugify("Happy Birthday Aarav")).toBe("happy-birthday-aarav");
  });

  it("collapses runs of non-alphanumerics into a single hyphen", () => {
    expect(slugify("Riya   &&&   Mom!!!")).toBe("riya-mom");
  });

  it("strips accents/diacritics", () => {
    expect(slugify("Sören café")).toBe("soren-cafe");
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("---edge---")).toBe("edge");
  });

  it("caps length at 40 characters with no trailing hyphen", () => {
    const out = slugify("a".repeat(100));
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith("-")).toBe(false);
  });

  it("returns an empty string for input with no usable characters", () => {
    expect(slugify("🎉🎂")).toBe("");
  });
});

describe("randomToken", () => {
  it("has the requested length", () => {
    expect(randomToken(6, () => 0).length).toBe(6);
  });

  it("only uses the unambiguous alphabet (no 0/o/1/l/i)", () => {
    // Walk the full [0,1) range deterministically to exercise every slot.
    let i = 0;
    const token = randomToken(30, () => (i++ % 30) / 30);
    expect(token).toMatch(/^[23456789abcdefghjkmnpqrstuvwxyz]+$/);
  });

  it("is deterministic given a seeded random source", () => {
    const seeded = () => 0; // always picks the first alphabet char ("2")
    expect(randomToken(4, seeded)).toBe("2222");
  });
});

describe("generateCardSlug", () => {
  it("combines a slugified name with a random suffix", () => {
    const slug = generateCardSlug("Aarav Sharma", () => 0);
    expect(slug).toBe("aarav-sharma-222222");
  });

  it("falls back to 'card' when the name has no usable characters", () => {
    expect(generateCardSlug("🎉", () => 0)).toBe("card-222222");
  });
});
