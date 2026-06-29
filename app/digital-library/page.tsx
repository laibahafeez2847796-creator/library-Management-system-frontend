"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks } from "@/lib/api";
import { buildDigitalLibrary, type DigitalResource } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { BookCover } from "@/components/books/BookCover";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const FORMAT_ICONS: Record<DigitalResource["format"], string> = {
  "E-book": "📱",
  Audiobook: "🎧",
  Journal: "📰",
  Magazine: "📖",
};

const FORMAT_TABS = ["all", "E-book", "Audiobook", "Journal", "Magazine"] as const;

export default function DigitalLibraryPage() {
  const [resources, setResources] = useState<DigitalResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formatFilter, setFormatFilter] = useState<string>("all");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getBooks()
      .then((books) => { if (!cancelled) setResources(buildDigitalLibrary(books)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    resources.filter((r) => {
      const q = search.toLowerCase();
      const matchSearch = r.title.toLowerCase().includes(q) || r.author.toLowerCase().includes(q);
      const matchFormat = formatFilter === "all" || r.format === formatFilter;
      return matchSearch && matchFormat;
    }), [resources, search, formatFilter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: resources.length };
    for (const r of resources) c[r.format] = (c[r.format] ?? 0) + 1;
    return c;
  }, [resources]);

  return (
    <div className="space-y-6">
      <PageHeader emoji="🌐" title="Digital Library" description="E-books, audiobooks, journals, and magazines available online." />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search digital library…"
        filterValue={formatFilter}
        filterOptions={FORMAT_TABS.map((f) => ({ value: f, label: f === "all" ? "All Formats" : f }))}
        onFilterChange={setFormatFilter}
      />

      <div className="flex flex-wrap gap-2">
        {FORMAT_TABS.filter((f) => f !== "all").map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormatFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${formatFilter === f ? "bg-navy text-white" : "bg-card text-slate-600 shadow-sm hover:bg-background"}`}
          >
            {FORMAT_ICONS[f]} {f} ({counts[f] ?? 0})
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No digital resources found." emoji="🌐" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r, i) => (
            <article key={r.id} className="flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-center bg-background p-6">
                <BookCover title={r.title} author={r.author} index={i} size="lg" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{FORMAT_ICONS[r.format]}</span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">{r.format}</span>
                </div>
                <h3 className="mt-2 font-semibold text-navy line-clamp-2">{r.title}</h3>
                <p className="text-sm text-slate-500">{r.author}</p>
                <p className="mt-1 text-xs text-slate-400">{r.size} · ISBN {r.isbn}</p>
                <div className="mt-auto flex gap-2 pt-4">
                  <Button variant="secondary" className="flex-1 !px-2 !py-1.5 !text-xs" onClick={() => setAlert({ type: "success", message: `Downloading ${r.title}…` })}>⬇ Download</Button>
                  <Button className="flex-1 !px-2 !py-1.5 !text-xs" onClick={() => setAlert({ type: "success", message: `Opening ${r.title} online…` })}>📖 Read Online</Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
