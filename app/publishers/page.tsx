"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks } from "@/lib/api";
import { buildPublishers, type PublisherInfo } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { EntityAvatar } from "@/components/shared/EntityAvatar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";

export default function PublishersPage() {
  const [publishers, setPublishers] = useState<PublisherInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<PublisherInfo | null>(null);
  const [deleting, setDeleting] = useState<PublisherInfo | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ name: "", country: "", email: "", phone: "", website: "" });

  useEffect(() => {
    let cancelled = false;
    getBooks()
      .then((books) => { if (!cancelled) setPublishers(buildPublishers(books)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    publishers.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.country.toLowerCase().includes(search.toLowerCase())
    ), [publishers, search]);

  function handleSave() {
    if (editing) {
      setPublishers((prev) => prev.map((p) => p.id === editing.id ? { ...p, ...form } : p));
      setEditing(null);
      setAlert({ type: "success", message: "Publisher updated" });
    } else {
      setPublishers((prev) => [...prev, { id: form.name.toLowerCase().replace(/\s+/g, "-"), ...form, bookCount: 0, books: [] }]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Publisher added" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="🏢" title="Publishers" description="Manage publishing partners and their catalog." action={<Button onClick={() => { setForm({ name: "", country: "", email: "", phone: "", website: "" }); setShowAdd(true); }}>+ Add Publisher</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search publishers…" />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No publishers found." emoji="🏢" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Logo", "Publisher", "Country", "Email", "Phone", "Website", "Books", "Actions"]} />
          <tbody>
            {filtered.map((pub) => (
              <DataTableRow key={pub.id}>
                <DataTableCell><EntityAvatar name={pub.name} size="md" /></DataTableCell>
                <DataTableCell className="font-semibold text-navy">{pub.name}</DataTableCell>
                <DataTableCell className="text-slate-600">{pub.country}</DataTableCell>
                <DataTableCell className="text-slate-500">{pub.email}</DataTableCell>
                <DataTableCell className="text-slate-500">{pub.phone}</DataTableCell>
                <DataTableCell><a href={pub.website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{pub.website.replace("https://", "")}</a></DataTableCell>
                <DataTableCell><span className="rounded-lg bg-background px-2.5 py-1 font-medium">{pub.bookCount}</span></DataTableCell>
                <DataTableCell>
                  <TableActions>
                    <IconButton label="Edit" onClick={() => { setForm({ name: pub.name, country: pub.country, email: pub.email, phone: pub.phone, website: pub.website }); setEditing(pub); }} />
                    <IconButton label="Delete" variant="danger" onClick={() => setDeleting(pub)} />
                  </TableActions>
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Publisher" : "Add Publisher"}>
        <div className="space-y-4">
          <Input label="Publisher Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save" : "Add Publisher"}</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Publisher" message={`Delete "${deleting?.name}"?`} onConfirm={() => { setPublishers((p) => p.filter((x) => x.id !== deleting?.id)); setDeleting(null); setAlert({ type: "success", message: "Publisher deleted" }); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
