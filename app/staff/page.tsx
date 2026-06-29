"use client";

import { useMemo, useState } from "react";
import { MOCK_STAFF, type StaffMember } from "@/lib/library-data";
import { PageHeader, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { EntityAvatar } from "@/components/shared/EntityAvatar";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(MOCK_STAFF);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [deleting, setDeleting] = useState<StaffMember | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ name: "", role: "", email: "", phone: "", department: "", status: "active" });

  const departments = useMemo(() => [...new Set(staff.map((s) => s.department))], [staff]);

  const filtered = useMemo(() =>
    staff.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch = s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
      const matchDept = deptFilter === "all" || s.department === deptFilter;
      return matchSearch && matchDept;
    }), [staff, search, deptFilter]);

  function handleSave() {
    if (editing) {
      setStaff((prev) => prev.map((s) => s.id === editing.id ? { ...s, ...form, status: form.status as "active" | "inactive" } : s));
      setEditing(null);
      setAlert({ type: "success", message: "Staff updated" });
    } else {
      setStaff((prev) => [...prev, { id: String(Date.now()), ...form, status: form.status as "active" | "inactive" }]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Staff added" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="👨‍💼" title="Staff" description="Manage library staff and team members." action={<Button onClick={() => { setForm({ name: "", role: "", email: "", phone: "", department: "", status: "active" }); setShowAdd(true); }}>+ Add Staff</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search staff…"
        filterValue={deptFilter}
        filterOptions={[{ value: "all", label: "All Departments" }, ...departments.map((d) => ({ value: d, label: d }))]}
        onFilterChange={setDeptFilter}
      />
      {filtered.length === 0 ? (
        <EmptyState message="No staff found." emoji="👨‍💼" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Photo", "Name", "Role", "Email", "Phone", "Department", "Status", "Actions"]} />
          <tbody>
            {filtered.map((s) => (
              <DataTableRow key={s.id}>
                <DataTableCell><EntityAvatar name={s.name} /></DataTableCell>
                <DataTableCell className="font-semibold text-navy">{s.name}</DataTableCell>
                <DataTableCell className="text-slate-600">{s.role}</DataTableCell>
                <DataTableCell className="text-slate-500">{s.email}</DataTableCell>
                <DataTableCell className="text-slate-500">{s.phone}</DataTableCell>
                <DataTableCell><span className="rounded-lg bg-background px-2.5 py-1 text-xs font-medium">{s.department}</span></DataTableCell>
                <DataTableCell><StatusPill variant={s.status === "active" ? "active" : "inactive"}>{s.status}</StatusPill></DataTableCell>
                <DataTableCell>
                  <TableActions>
                    <IconButton label="Edit" onClick={() => { setForm({ name: s.name, role: s.role, email: s.email, phone: s.phone, department: s.department, status: s.status }); setEditing(s); }} />
                    <IconButton label="Delete" variant="danger" onClick={() => setDeleting(s)} />
                  </TableActions>
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Staff" : "Add Staff"}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save" : "Add Staff"}</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Staff" message={`Delete ${deleting?.name}?`} onConfirm={() => { setStaff((p) => p.filter((s) => s.id !== deleting?.id)); setDeleting(null); setAlert({ type: "success", message: "Staff removed" }); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
