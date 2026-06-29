"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildReservations, type ReservationRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { DataTable, DataTableHead, DataTableRow, DataTableCell, TableActions, IconButton } from "@/components/shared/DataTable";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Alert } from "@/components/ui/Alert";

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => { if (!cancelled) setReservations(buildReservations(b, m)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    reservations.filter((r) =>
      r.bookTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.memberName.toLowerCase().includes(search.toLowerCase())
    ), [reservations, search]);

  function cancelReservation(id: string) {
    setReservations((prev) => prev.map((r) => r.id === id ? { ...r, status: "cancelled" as const } : r));
    setAlert({ type: "success", message: "Reservation cancelled" });
  }

  const statusVariant = (s: ReservationRecord["status"]) =>
    s === "active" ? "reserved" : s === "expired" ? "inactive" : "cancelled";

  return (
    <div className="space-y-6">
      <PageHeader emoji="📅" title="Reservations" description="Manage book reservations and hold requests." action={<Button onClick={() => setShowAdd(true)}>+ Add Reservation</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search reservations…" />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No reservations found." emoji="📅" />
      ) : (
        <DataTable>
          <DataTableHead columns={["Book", "Member", "Reservation Date", "Expiry Date", "Status", "Actions"]} />
          <tbody>
            {filtered.map((r) => (
              <DataTableRow key={r.id}>
                <DataTableCell className="font-medium text-navy">📖 {r.bookTitle}</DataTableCell>
                <DataTableCell className="text-slate-600">{r.memberName}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.reservationDate}</DataTableCell>
                <DataTableCell className="text-slate-500">{r.expiryDate}</DataTableCell>
                <DataTableCell><StatusPill variant={statusVariant(r.status)}>{r.status}</StatusPill></DataTableCell>
                <DataTableCell>
                  {r.status === "active" && (
                    <TableActions>
                      <IconButton label="Cancel Reservation" variant="danger" onClick={() => cancelReservation(r.id)} />
                    </TableActions>
                  )}
                </DataTableCell>
              </DataTableRow>
            ))}
          </tbody>
        </DataTable>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Reservation">
        <div className="space-y-4">
          <Select label="Book" options={[{ value: "1", label: "The Great Gatsby" }, { value: "2", label: "1984" }]} />
          <Select label="Member" options={[{ value: "1", label: "John Smith" }, { value: "2", label: "Emma Wilson" }]} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={() => { setShowAdd(false); setAlert({ type: "success", message: "Reservation created" }); }}>Create Reservation</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
