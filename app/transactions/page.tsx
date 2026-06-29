"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildTransactions, type TransactionRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function TransactionsPage() {
  const [records, setRecords] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => { if (!cancelled) setRecords(buildTransactions(b, m)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const q = search.toLowerCase();
      const matchSearch = r.bookTitle.toLowerCase().includes(q) || r.memberName.toLowerCase().includes(q) || r.transactionId.toLowerCase().includes(q);
      const matchFilter = filter === "all" || r.type === filter || (filter === "overdue" && r.status === "overdue");
      return matchSearch && matchFilter;
    });
  }, [records, search, filter]);

  const paymentVariant = (s: TransactionRecord["paymentStatus"]) =>
    s === "paid" ? "paid" : s === "pending" ? "pending" : "completed";

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="📜"
        title="Transactions"
        description="Complete history of borrow and return transactions."
        action={<Button variant="secondary" onClick={() => setAlert({ type: "success", message: "Transaction report exported" })}>⬇ Export</Button>}
      />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search transactions…"
        filterValue={filter}
        filterOptions={[
          { value: "all", label: "All Types" },
          { value: "borrow", label: "Borrowed" },
          { value: "return", label: "Returned" },
          { value: "overdue", label: "Overdue" },
        ]}
        onFilterChange={setFilter}
      />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No transactions found." emoji="📜" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Transaction ID", "Book", "Member", "Borrow Date", "Return Date", "Fine", "Payment", "Status"]} />
          <tbody>
            {filtered.map((r) => (
              <DataTableRow key={r.id}>
                <DataTableCell className="font-mono text-xs text-slate-500">{r.transactionId}</DataTableCell>
                <DataTableCell className="font-medium text-navy">{r.bookTitle}</DataTableCell>
                <DataTableCell className="text-slate-600">{r.memberName}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.borrowDate}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.returnDate ?? "—"}</DataTableCell>
                <DataTableCell className="font-medium">{r.fineAmount > 0 ? `$${r.fineAmount.toFixed(2)}` : "—"}</DataTableCell>
                <DataTableCell><StatusPill variant={paymentVariant(r.paymentStatus)}>{r.paymentStatus}</StatusPill></DataTableCell>
                <DataTableCell><StatusPill variant={r.status === "overdue" ? "overdue" : r.status === "completed" ? "completed" : "borrowed"}>{r.status}</StatusPill></DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}
    </div>
  );
}
