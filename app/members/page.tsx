"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createMember, deleteMember, getBooks, getMembers, updateMember } from "@/lib/api";
import type { CreateMemberInput, Member } from "@/lib/types";
import { getJoinDate, formatDate, getMemberBorrowedCount, getMemberStatus } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { EntityAvatar } from "@/components/shared/EntityAvatar";
import { StatusPill } from "@/components/shared/StatusPill";
import { MemberForm } from "@/components/members/MemberForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Awaited<ReturnType<typeof getBooks>>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewing, setViewing] = useState<Member | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async () => {
    const [m, b] = await Promise.all([getMembers(), getBooks()]);
    setMembers(m);
    setBooks(b);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMembers(), getBooks()])
      .then(([m, b]) => { if (!cancelled) { setMembers(m); setBooks(b); } })
      .catch(() => { if (!cancelled) setAlert({ type: "error", message: "Failed to load members" }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    members.filter((m) => {
      const q = search.toLowerCase();
      const matchSearch = m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.phone.includes(q);
      const matchType = typeFilter === "all" || m.membership_type === typeFilter;
      return matchSearch && matchType;
    }), [members, search, typeFilter]);

  async function handleCreate(data: CreateMemberInput) {
    await createMember(data);
    setShowCreate(false);
    setAlert({ type: "success", message: "Member created" });
    await load();
  }

  async function handleUpdate(data: CreateMemberInput) {
    if (!editing) return;
    await updateMember(editing.id, data);
    setEditing(null);
    setAlert({ type: "success", message: "Member updated" });
    await load();
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await deleteMember(deleting.id);
      setDeleting(null);
      setAlert({ type: "success", message: "Member deleted" });
      await load();
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="👥" title="Members" description="Manage library members and membership profiles." action={<Button onClick={() => setShowCreate(true)}>+ Add Member</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search members…"
        filterValue={typeFilter}
        filterOptions={[
          { value: "all", label: "All Types" },
          { value: "premium", label: "Premium" },
          { value: "standard", label: "Standard" },
        ]}
        onFilterChange={setTypeFilter}
      />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No members found." emoji="👥" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Member", "Email", "Phone", "Type", "Join Date", "Borrowed", "Status", "Actions"]} />
          <tbody>
            {filtered.map((member) => {
              const status = getMemberStatus(member);
              const borrowed = getMemberBorrowedCount(member, books);
              return (
                <DataTableRow key={member.id}>
                  <DataTableCell>
                    <div className="flex items-center gap-3">
                      <EntityAvatar name={member.name} />
                      <span className="font-semibold text-navy">{member.name}</span>
                    </div>
                  </DataTableCell>
                  <DataTableCell className="text-slate-600">{member.email}</DataTableCell>
                  <DataTableCell className="text-slate-500">{member.phone}</DataTableCell>
                  <DataTableCell><Badge variant={member.membership_type === "premium" ? "premium" : "standard"}>{member.membership_type}</Badge></DataTableCell>
                  <DataTableCell className="text-slate-500">{formatDate(getJoinDate(member))}</DataTableCell>
                  <DataTableCell><span className="rounded-lg bg-background px-2.5 py-1 font-medium">{borrowed}</span></DataTableCell>
                  <DataTableCell><StatusPill variant={status === "active" ? "active" : "inactive"}>{status}</StatusPill></DataTableCell>
                  <DataTableCell>
                    <TableActions>
                      <IconButton label="View Profile" onClick={() => setViewing(member)} />
                      <IconButton label="Edit" onClick={() => setEditing(member)} />
                      <IconButton label="Delete" variant="danger" onClick={() => setDeleting(member)} />
                    </TableActions>
                  </DataTableCell>
                </DataTableRow>
              );
            })}
          </tbody>
        </DataTable>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Member Profile">
        {viewing && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <EntityAvatar name={viewing.name} size="xl" />
              <div>
                <h3 className="text-lg font-semibold text-navy">{viewing.name}</h3>
                <Badge variant={viewing.membership_type === "premium" ? "premium" : "standard"}>{viewing.membership_type}</Badge>
              </div>
            </div>
            <div className="grid gap-3 rounded-lg bg-background p-4 text-sm">
              <p><span className="text-slate-400">Email:</span> {viewing.email}</p>
              <p><span className="text-slate-400">Phone:</span> {viewing.phone}</p>
              <p><span className="text-slate-400">Joined:</span> {formatDate(getJoinDate(viewing))}</p>
              <p><span className="text-slate-400">Borrowed Books:</span> {getMemberBorrowedCount(viewing, books)}</p>
            </div>
            <Link href="/profile" className="text-sm font-medium text-accent hover:underline">View full profile →</Link>
          </div>
        )}
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add Member"><MemberForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} /></Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit Member">{editing && <MemberForm initial={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />}</Modal>
      <ConfirmDialog open={!!deleting} title="Delete Member" message={`Delete ${deleting?.name}?`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={deleteLoading} />
    </div>
  );
}
