"use client";

// Renders the selected template inside a phone-shaped frame so the live preview
// looks like the real shared card on a phone. The template fills the frame
// (TemplateFrame is min-h-full flex-1).

import { getTemplate } from "@/lib/templates";
import type { CardConfig } from "@/lib/types";

export function PhonePreview({ config }: { config: CardConfig }) {
  const template = getTemplate(config.templateId);
  if (!template) return null;

  const Template = template.component;

  return (
    <div className="mx-auto flex aspect-[9/19] w-full max-w-[300px] flex-col overflow-hidden rounded-[2.2rem] border-[10px] border-zinc-900 bg-black shadow-2xl dark:border-zinc-700">
      {/* key on templateId: remount when the template changes so its intro
          animation (and confetti) plays again. Text edits re-render in place. */}
      <Template key={config.templateId} config={config} />
    </div>
  );
}
