"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildFines, MOCK_FINE_HISTORY, type FineRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function FinesPage() {
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => { if (!cancelled) setFines(buildFines(b, m)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    fines.filter((f) =>
      f.memberName.toLowerCase().includes(search.toLowerCase()) ||
      f.bookTitle.toLowerCase().includes(search.toLowerCase())
    ), [fines, search]);

  const totalOutstanding = filtered.filter((f) => f.status !== "paid").reduce((s, f) => s + f.amount, 0);

  function payFine(id: string) {
    setFines((prev) => prev.map((f) => f.id === id ? { ...f, status: "paid" as const } : f));
    setAlert({ type: "success", message: "Fine paid successfully" });
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="💰" title="Fines" description="Track overdue fines and payment status." />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-card p-5 shadow-sm">
          <p className="text-sm text-slate-500">Outstanding Fines</p>
          <p className="mt-1 text-2xl font-bold text-red-500">${totalOutstanding.toFixed(2)}</p>
        </div>
        <div className="rounded-xl bg-card p-5 shadow-sm">
          <p className="text-sm text-slate-500">Pending Payments</p>
          <p className="mt-1 text-2xl font-bold text-navy">{filtered.filter((f) => f.status !== "paid").length}</p>
        </div>
        <div className="rounded-xl bg-card p-5 shadow-sm">
          <p className="text-sm text-slate-500">Paid This Month</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">${MOCK_FINE_HISTORY.reduce((s, f) => s + f.amount, 0).toFixed(2)}</p>
        </div>
      </div>

      <PageToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search fines…" />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No outstanding fines." emoji="💰" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Member", "Book", "Fine Amount", "Due Date", "Payment Status", "Actions"]} />
          <tbody>
            {filtered.map((f) => (
              <DataTableRow key={f.id}>
                <DataTableCell className="font-medium text-navy">{f.memberName}</DataTableCell>
                <DataTableCell className="text-slate-600">{f.bookTitle}</DataTableCell>
                <DataTableCell className="font-semibold text-red-500">${f.amount.toFixed(2)}</DataTableCell>
                <DataTableCell className="text-slate-500">{f.dueDate}</DataTableCell>
                <DataTableCell><StatusPill variant={f.status === "paid" ? "paid" : f.status === "overdue" ? "overdue" : "pending"}>{f.status}</StatusPill></DataTableCell>
                <DataTableCell>
                  {f.status !== "paid" && (
                    <TableActions>
                      <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => payFine(f.id)}>💳 Pay Fine</Button>
                    </TableActions>
                  )}
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <DashboardCard title="Fine History" emoji="📋">
        <div className="space-y-3">
          {MOCK_FINE_HISTORY.map((h) => (
            <div key={h.id} className="flex items-center justify-between rounded-lg bg-background p-3 text-sm">
              <div>
                <p className="font-medium text-navy">{h.memberName}</p>
                <p className="text-slate-500">{h.bookTitle} · Paid {h.paidDate}</p>
              </div>
              <span className="font-semibold text-emerald-600">${h.amount.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
}
