// Renders a single template by id with a sample CardConfig.
// Reachable at /preview/<templateId>. Dev route.
//
// The known template ids are prerendered via generateStaticParams. The route is
// marked blocking (instant = false) because it reads `params`; unknown ids fall
// through to notFound() (404).

import { notFound } from "next/navigation";
import { getTemplate, getTemplateIds } from "@/lib/templates";
import { sampleConfig } from "@/lib/sample-config";

export const instant = false;

export function generateStaticParams() {
  return getTemplateIds().map((templateId) => ({ templateId }));
}

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template) notFound();

  const Template = template.component;
  return <Template config={sampleConfig(templateId)} />;
}
