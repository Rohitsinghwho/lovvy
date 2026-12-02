// Sample CardConfigs used by the dev preview route and as test fixtures.
// Not shipped to real users — these just exercise templates with realistic data.

import type { CardConfig } from "./types";
import { DEFAULT_THEME } from "./card-config";

/** A baseline sample config for a given template id. */
export function sampleConfig(templateId: string): CardConfig {
  return {
    templateId,
    recipientName: "Aarav",
    senderName: "Riya",
    message:
      "Happy Birthday, Aarav! May this year bring you endless laughter, big wins, and cake whenever you want it. So glad you were born. 🎉",
    photos: [],
    theme: { ...DEFAULT_THEME },
  };
}
