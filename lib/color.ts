// Small color helpers used by templates. Pure + tested.

/**
 * Convert a validated hex color to an `rgba(...)` string with the given alpha.
 * Accepts #rgb, #rgba, #rrggbb, #rrggbbaa (alpha channel in the hex is dropped
 * in favor of the `alpha` argument). Returns transparent black for anything
 * unparseable, so a template never emits an invalid CSS color.
 */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.min(1, Math.max(0, alpha));
  let h = hex.replace(/^#/, "");

  if (h.length === 4) h = h.slice(0, 3); // #rgba -> rgb
  else if (h.length === 8) h = h.slice(0, 6); // #rrggbbaa -> rrggbb

  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join(""); // #rgb -> #rrggbb
  }

  if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) {
    return `rgba(0, 0, 0, ${a})`;
  }

  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
