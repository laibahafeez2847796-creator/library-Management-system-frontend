"use client";

import { useMemo, useState } from "react";
import { MOCK_ANNOUNCEMENTS, type AnnouncementItem } from "@/lib/library-data";
import { PageHeader, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";
import { IconButton } from "@/components/shared/DataTable";

const GRADIENTS = [
  "from-[#1e3a5f] to-[#3b82f6]",
  "from-[#6366f1] to-[#8b5cf6]",
  "from-[#0ea5e9] to-[#06b6d4]",
  "from-[#f59e0b] to-[#fbbf24]",
];

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(MOCK_ANNOUNCEMENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AnnouncementItem | null>(null);
  const [deleting, setDeleting] = useState<AnnouncementItem | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ title: "", content: "", status: "draft" });

  const filtered = useMemo(() =>
    announcements.filter((a) => {
      const q = search.toLowerCase();
      const matchSearch = a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      return matchSearch && matchStatus;
    }), [announcements, search, statusFilter]);

  function togglePublish(id: string) {
    setAnnouncements((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: a.status === "published" ? "draft" as const : "published" as const } : a)
    );
    setAlert({ type: "success", message: "Announcement status updated" });
  }

  function handleSave() {
    const gradient = GRADIENTS[announcements.length % GRADIENTS.length];
    if (editing) {
      setAnnouncements((prev) => prev.map((a) => a.id === editing.id ? { ...a, title: form.title, content: form.content, status: form.status as "published" | "draft" } : a));
      setEditing(null);
      setAlert({ type: "success", message: "Announcement updated" });
    } else {
      setAnnouncements((prev) => [{
        id: String(Date.now()),
        title: form.title,
        content: form.content,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        status: form.status as "published" | "draft",
        bannerGradient: gradient,
      }, ...prev]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Announcement created" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="📢" title="Announcements" description="Publish news and updates for library members." action={<Button onClick={() => { setForm({ title: "", content: "", status: "draft" }); setShowAdd(true); }}>+ Add Announcement</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search announcements…"
        filterValue={statusFilter}
        filterOptions={[
          { value: "all", label: "All Status" },
          { value: "published", label: "Published" },
          { value: "draft", label: "Draft" },
        ]}
        onFilterChange={setStatusFilter}
      />
      {filtered.length === 0 ? (
        <EmptyState message="No announcements found." emoji="📢" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((a) => (
            <article key={a.id} className="group overflow-hidden rounded-xl bg-card shadow-sm transition hover:shadow-md">
              <div className={`relative h-32 bg-gradient-to-r ${a.bannerGradient} p-6`}>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnY0em0wLTZoLTJ2LTRoMnY0em0tNiA2aC0ydi00aDJ2NHptMC02aC0ydi00aDJ2NHptLTYgNmgtdi00aDJ2NHptMC02aC0ydi00aDJ2NHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
                <h3 className="relative text-lg font-bold text-white drop-shadow">{a.title}</h3>
                <div className="absolute right-4 top-4 flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <IconButton label="Edit" onClick={() => { setForm({ title: a.title, content: a.content, status: a.status }); setEditing(a); }} />
                  <IconButton label="Delete" variant="danger" onClick={() => setDeleting(a)} />
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <StatusPill variant={a.status === "published" ? "published" : "draft"}>{a.status}</StatusPill>
                  <span className="text-xs text-slate-400">{a.date}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{a.content}</p>
                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => togglePublish(a.id)}>
                    {a.status === "published" ? "📴 Unpublish" : "📢 Publish"}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Announcement" : "Add Announcement"}>
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Description" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={[{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }]} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save" : "Create"}</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Announcement" message={`Delete "${deleting?.title}"?`} onConfirm={() => { setAnnouncements((p) => p.filter((a) => a.id !== deleting?.id)); setDeleting(null); setAlert({ type: "success", message: "Announcement deleted" }); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
