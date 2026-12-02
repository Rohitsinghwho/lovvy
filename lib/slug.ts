// Slug + token helpers for public card links (e.g. /c/aarav-7h2k9).
// Pure functions with no side effects, so they are easy to unit-test.
// `random` is injectable so tests can make token generation deterministic.

/**
 * Turn arbitrary text into a URL-safe, lowercase, hyphenated base.
 * Handles accents/diacritics, collapses runs of non-alphanumerics into a
 * single hyphen, trims stray hyphens, and caps length so slugs stay short.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFKD") // split accented chars into base + combining mark
    .replace(/[̀-ͯ]/g, "") // drop the combining marks
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // anything not a-z/0-9 becomes a hyphen
    .replace(/^-+|-+$/g, "") // trim leading/trailing hyphens
    .slice(0, 40)
    .replace(/-+$/g, ""); // slice may leave a trailing hyphen; trim again
}

// Unambiguous alphabet: no 0/o/1/l/i to avoid confusion when read aloud.
const TOKEN_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

/**
 * Generate a short random token from the unambiguous alphabet.
 * `random` defaults to Math.random but can be injected for deterministic tests.
 */
export function randomToken(
  length = 6,
  random: () => number = Math.random,
): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[Math.floor(random() * TOKEN_ALPHABET.length)];
  }
  return out;
}

/**
 * Build a human-readable, collision-resistant slug for a card:
 * a slugified name plus a random suffix. Falls back to "card" when the
 * name has no usable characters (e.g. emoji-only input).
 */
export function generateCardSlug(
  name: string,
  random: () => number = Math.random,
): string {
  const base = slugify(name) || "card";
  return `${base}-${randomToken(6, random)}`;
}
