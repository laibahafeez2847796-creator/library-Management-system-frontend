"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks } from "@/lib/api";
import { buildCategories, categorySlug, type CategoryInfo } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { CategoryImage } from "@/components/shared/EntityAvatar";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<CategoryInfo | null>(null);
  const [deleting, setDeleting] = useState<CategoryInfo | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ name: "", description: "", status: "active" });

  useEffect(() => {
    let cancelled = false;
    getBooks()
      .then((books) => { if (!cancelled) setCategories(buildCategories(books)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    return categories.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [categories, search, statusFilter]);

  function openAdd() {
    setForm({ name: "", description: "", status: "active" });
    setShowAdd(true);
  }

  function openEdit(cat: CategoryInfo) {
    setForm({ name: cat.name, description: cat.description, status: cat.status });
    setEditing(cat);
  }

  function handleSave() {
    if (editing) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editing.id ? { ...c, name: form.name, description: form.description, status: form.status as "active" | "inactive" } : c
        )
      );
      setEditing(null);
      setAlert({ type: "success", message: "Category updated successfully" });
    } else {
      const slug = categorySlug(form.name);
      if (categories.some((c) => c.id === slug)) {
        setAlert({ type: "error", message: "A category with this name already exists." });
        return;
      }
      const newCat: CategoryInfo = {
        id: slug,
        name: form.name,
        description: form.description,
        count: 0,
        icon: "📚",
        status: form.status as "active" | "inactive",
      };
      setCategories((prev) => [...prev, newCat]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Category added successfully" });
    }
  }

  function handleDelete() {
    if (!deleting) return;
    setCategories((prev) => prev.filter((c) => c.id !== deleting.id));
    setDeleting(null);
    setAlert({ type: "success", message: "Category deleted" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="📂"
        title="Categories"
        description="Organize your library collection with categories."
        action={<Button onClick={openAdd}>+ Add Category</Button>}
      />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search categories…"
        filterValue={statusFilter}
        filterOptions={[
          { value: "all", label: "All Status" },
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ]}
        onFilterChange={setStatusFilter}
      />
      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState message="No categories found." emoji="📂" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Category", "Name", "Description", "Total Books", "Status", "Actions"]} />
          <tbody>
            {filtered.map((cat) => (
              <DataTableRow key={cat.id}>
                <DataTableCell>
                  <div className="flex items-center gap-3">
                    <CategoryImage name={cat.name} icon={cat.icon} />
                    <span className="text-lg">{cat.icon}</span>
                  </div>
                </DataTableCell>
                <DataTableCell className="font-semibold text-navy">{cat.name}</DataTableCell>
                <DataTableCell className="max-w-xs text-slate-600">{cat.description}</DataTableCell>
                <DataTableCell>
                  <span className="rounded-lg bg-background px-3 py-1 font-medium text-navy">{cat.count}</span>
                </DataTableCell>
                <DataTableCell>
                  <StatusPill variant={cat.status === "active" ? "active" : "inactive"}>{cat.status}</StatusPill>
                </DataTableCell>
                <DataTableCell>
                  <TableActions>
                    <IconButton label="Edit" onClick={() => openEdit(cat)} />
                    <IconButton label="Delete" variant="danger" onClick={() => setDeleting(cat)} />
                  </TableActions>
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Category" : "Add Category"}>
        <div className="space-y-4">
          <Input label="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save Changes" : "Add Category"}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleting} title="Delete Category" message={`Are you sure you want to delete "${deleting?.name}"?`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
