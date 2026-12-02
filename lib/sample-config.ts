// Sample CardConfigs used by the dev preview route and as test fixtures.
// Not shipped to real users — these just exercise templates with realistic data.

import type { CardConfig } from "./types";
import { DEFAULT_THEME } from "./card-config";

// Inline gradient placeholders (data URIs) so photo-forward templates have
// something to show in the dev preview without depending on the network.
function gradientPhoto(a: string, b: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='300' height='300' fill='url(#g)'/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const SAMPLE_PHOTOS = [
  gradientPhoto("#f0abfc", "#6366f1"),
  gradientPhoto("#fca5a5", "#f59e0b"),
  gradientPhoto("#5eead4", "#0ea5e9"),
  gradientPhoto("#a5b4fc", "#ec4899"),
];

// Templates whose preview should include sample photos.
const PHOTO_PREVIEW_TEMPLATES = new Set(["photo-collage"]);

/** A baseline sample config for a given template id. */
export function sampleConfig(templateId: string): CardConfig {
  return {
    templateId,
    recipientName: "Aarav",
    senderName: "Riya",
    message:
      "Happy Birthday, Aarav! May this year bring you endless laughter, big wins, and cake whenever you want it. So glad you were born. 🎉",
    photos: PHOTO_PREVIEW_TEMPLATES.has(templateId) ? SAMPLE_PHOTOS : [],
    theme: { ...DEFAULT_THEME },
  };
}
