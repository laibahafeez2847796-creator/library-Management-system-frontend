"use client";

import { useMemo, useState } from "react";
import { MOCK_RESOURCES, type ResourceItem } from "@/lib/library-data";
import { PageHeader, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";

const TYPE_ICONS: Record<ResourceItem["type"], string> = {
  PDF: "📄",
  "E-book": "📖",
  "Study Material": "📝",
  "User Guide": "📋",
};

export default function ResourcesPage() {
  const [resources, setResources] = useState<ResourceItem[]>(MOCK_RESOURCES);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showUpload, setShowUpload] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ title: "", type: "PDF" as ResourceItem["type"] });

  const filtered = useMemo(() =>
    resources.filter((r) => {
      const matchSearch = r.title.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === "all" || r.type === typeFilter;
      return matchSearch && matchType;
    }), [resources, search, typeFilter]);

  const grouped = useMemo(() => {
    const groups: Record<string, ResourceItem[]> = {};
    for (const r of filtered) {
      (groups[r.type] ??= []).push(r);
    }
    return groups;
  }, [filtered]);

  return (
    <div className="space-y-6">
      <PageHeader emoji="📁" title="Resources" description="PDF documents, e-books, study materials, and user guides." action={<Button onClick={() => setShowUpload(true)}>⬆ Upload Resource</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search resources…"
        filterValue={typeFilter}
        filterOptions={[
          { value: "all", label: "All Types" },
          { value: "PDF", label: "PDF Documents" },
          { value: "E-book", label: "E-books" },
          { value: "Study Material", label: "Study Materials" },
          { value: "User Guide", label: "User Guides" },
        ]}
        onFilterChange={setTypeFilter}
      />
      {filtered.length === 0 ? (
        <EmptyState message="No resources found." emoji="📁" />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([type, items]) => (
            <section key={type}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-navy">
                <span>{TYPE_ICONS[type as ResourceItem["type"]] ?? "📁"}</span>
                {type}
                <span className="text-sm font-normal text-slate-400">({items.length})</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => (
                  <article key={r.id} className="flex items-center gap-4 rounded-xl bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-background text-2xl">{r.icon}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-navy">{r.title}</h3>
                      <p className="text-xs text-slate-400">{r.type} · {r.size}</p>
                    </div>
                    <Button variant="secondary" className="!px-3 !py-1.5 !text-xs shrink-0" onClick={() => setAlert({ type: "success", message: `Downloading ${r.title}…` })}>⬇</Button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Upload Resource">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ResourceItem["type"] })} options={[
            { value: "PDF", label: "PDF Document" },
            { value: "E-book", label: "E-book" },
            { value: "Study Material", label: "Study Material" },
            { value: "User Guide", label: "User Guide" },
          ]} />
          <div className="rounded-lg border-2 border-dashed border-border/60 bg-background p-8 text-center text-sm text-slate-400">
            Drag & drop file here or click to browse
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowUpload(false)}>Cancel</Button>
            <Button onClick={() => {
              setResources((prev) => [...prev, { id: String(Date.now()), title: form.title, type: form.type, size: "1.0 MB", icon: TYPE_ICONS[form.type], category: form.type }]);
              setShowUpload(false);
              setAlert({ type: "success", message: "Resource uploaded" });
            }}>Upload</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
