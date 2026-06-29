"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks } from "@/lib/api";
import { buildAuthors, type AuthorInfo } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { EntityAvatar } from "@/components/shared/EntityAvatar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";
import { IconButton } from "@/components/shared/DataTable";

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<AuthorInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AuthorInfo | null>(null);
  const [deleting, setDeleting] = useState<AuthorInfo | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ name: "", bio: "", nationality: "" });

  useEffect(() => {
    let cancelled = false;
    getBooks()
      .then((books) => { if (!cancelled) setAuthors(buildAuthors(books)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    authors.filter((a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.nationality.toLowerCase().includes(search.toLowerCase())
    ), [authors, search]);

  function handleSave() {
    if (editing) {
      setAuthors((prev) => prev.map((a) => a.id === editing.id ? { ...a, ...form } : a));
      setEditing(null);
      setAlert({ type: "success", message: "Author updated" });
    } else {
      setAuthors((prev) => [...prev, { id: form.name.toLowerCase().replace(/\s+/g, "-"), ...form, bookCount: 0, books: [] }]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Author added" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="✍️" title="Authors" description="Manage authors and their published works." action={<Button onClick={() => { setForm({ name: "", bio: "", nationality: "" }); setShowAdd(true); }}>+ Add Author</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search authors…" />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No authors found." emoji="✍️" />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((author) => (
            <article key={author.id} className="group relative overflow-hidden rounded-xl bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="absolute right-4 top-4 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <IconButton label="Edit" onClick={() => { setForm({ name: author.name, bio: author.bio, nationality: author.nationality }); setEditing(author); }} />
                <IconButton label="Delete" variant="danger" onClick={() => setDeleting(author)} />
              </div>
              <div className="flex items-start gap-4">
                <EntityAvatar name={author.name} size="xl" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-navy">{author.name}</h3>
                  <p className="mt-0.5 text-sm text-accent">{author.nationality}</p>
                  <p className="mt-2 text-xs font-medium text-slate-400">{author.bookCount} book{author.bookCount !== 1 ? "s" : ""} in collection</p>
                </div>
              </div>
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">{author.bio}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {author.books.slice(0, 3).map((b) => (
                  <span key={b.id} className="rounded-full bg-background px-2.5 py-0.5 text-xs text-slate-500">{b.title}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Author" : "Add Author"}>
        <div className="space-y-4">
          <Input label="Author Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Nationality" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
          <Input label="Biography" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save" : "Add Author"}</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Author" message={`Delete "${deleting?.name}"?`} onConfirm={() => { setAuthors((p) => p.filter((a) => a.id !== deleting?.id)); setDeleting(null); setAlert({ type: "success", message: "Author deleted" }); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
