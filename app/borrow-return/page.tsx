"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildBorrowRecords, type BorrowRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";

export default function BorrowReturnPage() {
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showBorrow, setShowBorrow] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => { if (!cancelled) setRecords(buildBorrowRecords(b, m)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    records.filter((r) => {
      const q = search.toLowerCase();
      const matchSearch = r.bookTitle.toLowerCase().includes(q) || r.memberName.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || r.status === statusFilter;
      return matchSearch && matchStatus;
    }), [records, search, statusFilter]);

  function handleReturn(id: string) {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: "returned" as const, returnDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) } : r
      )
    );
    setAlert({ type: "success", message: "Book returned successfully" });
  }

  function handleBorrow() {
    setShowBorrow(false);
    setAlert({ type: "success", message: "Book borrowed successfully" });
  }

  const statusVariant = (s: BorrowRecord["status"]) =>
    s === "returned" ? "returned" : s === "overdue" ? "overdue" : "borrowed";

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="🔄"
        title="Borrow & Return"
        description="Track book lending and returns across the library."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setAlert({ type: "success", message: "Bulk return processed" })}>↩ Return Book</Button>
            <Button onClick={() => setShowBorrow(true)}>📤 Borrow Book</Button>
          </div>
        }
      />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search records…"
        filterValue={statusFilter}
        filterOptions={[
          { value: "all", label: "All Status" },
          { value: "borrowed", label: "Borrowed" },
          { value: "returned", label: "Returned" },
          { value: "overdue", label: "Overdue" },
        ]}
        onFilterChange={setStatusFilter}
      />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No borrow records found." emoji="🔄" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Book", "Member", "Borrow Date", "Due Date", "Return Date", "Status", "Actions"]} />
          <tbody>
            {filtered.map((r) => (
              <DataTableRow key={r.id}>
                <DataTableCell className="font-medium text-navy">📖 {r.bookTitle}</DataTableCell>
                <DataTableCell className="text-slate-600">{r.memberName}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.borrowDate}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.dueDate}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.returnDate ?? "—"}</DataTableCell>
                <DataTableCell><StatusPill variant={statusVariant(r.status)}>{r.status}</StatusPill></DataTableCell>
                <DataTableCell>
                  {r.status !== "returned" && (
                    <TableActions>
                      <IconButton label="Return Book" variant="success" onClick={() => handleReturn(r.id)} />
                    </TableActions>
                  )}
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <Modal open={showBorrow} onClose={() => setShowBorrow(false)} title="Borrow Book">
        <div className="space-y-4">
          <Select label="Select Book" options={[{ value: "1", label: "The Great Gatsby" }, { value: "2", label: "1984" }]} defaultValue="1" />
          <Select label="Select Member" options={[{ value: "1", label: "John Smith" }, { value: "2", label: "Emma Wilson" }]} defaultValue="1" />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowBorrow(false)}>Cancel</Button>
            <Button onClick={handleBorrow}>Confirm Borrow</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
