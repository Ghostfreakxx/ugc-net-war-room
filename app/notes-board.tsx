"use client";

import { useMemo, useState } from "react";

// Shared layout for the notes pages: search, jump-to-section chips and a
// "new for 2024–26" filter, so a long page can be revised fast on a phone.

export type NoteSection = { title: string; items: string[]; isNew?: boolean };

const slug = (title: string) =>
  "s-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function NotesBoard({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: NoteSection[];
}) {
  const [query, setQuery] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const newCount = sections.filter((s) => s.isNew).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections
      .filter((s) => !onlyNew || s.isNew)
      .map((s) => {
        if (!q || s.title.toLowerCase().includes(q)) return s;
        return { ...s, items: s.items.filter((i) => i.toLowerCase().includes(q)) };
      })
      .filter((s) => s.items.length > 0);
  }, [sections, query, onlyNew]);

  const itemCount = visible.reduce((n, s) => n + s.items.length, 0);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
      <p className="text-slate-400 mb-5 max-w-3xl">{subtitle}</p>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 mb-6 space-y-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search: Rawls, Article 324, BRICS, 2025…"
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-fuchsia-500"
        />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {newCount > 0 && (
            <button
              type="button"
              onClick={() => setOnlyNew((v) => !v)}
              className={`rounded-full px-4 py-2 font-medium transition ${
                onlyNew ? "bg-amber-500 text-slate-950" : "bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
              }`}
            >
              🆕 {onlyNew ? "Showing only 2024–26 updates" : `Only 2024–26 updates (${newCount} sections)`}
            </button>
          )}
          <span className="text-slate-400">
            {visible.length} sections · {itemCount} notes
          </span>
        </div>
        <details className="group">
          <summary className="cursor-pointer text-sm text-purple-300 select-none">Jump to a section</summary>
          <div className="mt-3 flex flex-wrap gap-2">
            {visible.map((s) => (
              <a
                key={s.title}
                href={`#${slug(s.title)}`}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  s.isNew ? "bg-amber-500/15 text-amber-200" : "bg-slate-800 text-slate-300"
                } hover:bg-fuchsia-600 hover:text-white`}
              >
                {s.isNew ? "🆕 " : ""}
                {s.title}
              </a>
            ))}
          </div>
        </details>
      </div>

      {visible.length === 0 && (
        <p className="text-slate-400">Nothing matches &quot;{query}&quot;. Try a shorter word.</p>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {visible.map((section) => (
          <section
            key={section.title}
            id={slug(section.title)}
            className={`scroll-mt-20 rounded-2xl border p-5 ${
              section.isNew ? "border-amber-500/50 bg-amber-500/5" : "border-slate-800 bg-slate-900/70"
            }`}
          >
            <h2 className={`text-xl md:text-2xl font-bold mb-4 ${section.isNew ? "text-amber-200" : "text-purple-300"}`}>
              {section.isNew && (
                <span className="mr-2 align-middle text-xs rounded-full bg-amber-500 text-slate-950 px-2 py-0.5">NEW</span>
              )}
              {section.title}
            </h2>
            <ol className="space-y-2">
              {section.items.map((item, index) => (
                <li key={index} className="flex gap-3 rounded-xl bg-slate-950 px-4 py-3">
                  <span className={`font-bold shrink-0 ${section.isNew ? "text-amber-300" : "text-purple-300"}`}>
                    {index + 1}.
                  </span>
                  <span className="text-slate-200 leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <a
        href="#"
        aria-label="Back to top"
        className="fixed bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-fuchsia-600/90 text-lg font-bold shadow-lg shadow-black/40"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        ↑
      </a>
    </main>
  );
}
