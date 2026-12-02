// Dev-only index of all templates, linking to each preview.
// Handy while building templates; not part of the user-facing product.

import Link from "next/link";
import { listTemplates } from "@/lib/templates";

export default function PreviewIndexPage() {
  const templates = listTemplates();

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Template previews</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        Dev route — renders each template with a sample card.
      </p>

      <ul className="mt-8 space-y-3">
        {templates.map((t) => (
          <li key={t.id}>
            <Link
              href={`/preview/${t.id}`}
              className="block rounded-xl border border-black/10 p-4 transition-colors hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.04]"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{t.name}</span>
                <span className="text-xs text-zinc-400">{t.category}</span>
              </div>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {t.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
