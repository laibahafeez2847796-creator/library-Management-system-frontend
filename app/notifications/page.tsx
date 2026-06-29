"use client";

import { useMemo, useState } from "react";
import { MOCK_NOTIFICATIONS, type NotificationItem } from "@/lib/library-data";
import { PageHeader, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { StatusPill } from "@/components/shared/StatusPill";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";
import { IconButton } from "@/components/shared/DataTable";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("all");
  const [showSend, setShowSend] = useState(false);
  const [deleting, setDeleting] = useState<NotificationItem | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ title: "", message: "" });

  const filtered = useMemo(() =>
    notifications.filter((n) => {
      const q = search.toLowerCase();
      const matchSearch = n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
      const matchRead = readFilter === "all" || (readFilter === "read" ? n.read : !n.read);
      return matchSearch && matchRead;
    }), [notifications, search, readFilter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setAlert({ type: "success", message: "All notifications marked as read" });
  }

  function sendNotification() {
    setNotifications((prev) => [{
      id: String(Date.now()),
      title: form.title,
      message: form.message,
      time: "Just now",
      datetime: new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }),
      icon: "🔔",
      read: false,
    }, ...prev]);
    setShowSend(false);
    setForm({ title: "", message: "" });
    setAlert({ type: "success", message: "Notification sent" });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="🔔"
        title="Notifications"
        description={`${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={markAllRead}>✓ Mark All Read</Button>
            <Button onClick={() => setShowSend(true)}>📤 Send Notification</Button>
          </div>
        }
      />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search notifications…"
        filterValue={readFilter}
        filterOptions={[
          { value: "all", label: "All" },
          { value: "unread", label: "Unread" },
          { value: "read", label: "Read" },
        ]}
        onFilterChange={setReadFilter}
      />
      {filtered.length === 0 ? (
        <EmptyState message="No notifications found." emoji="🔔" />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <article
              key={n.id}
              className={`flex items-start gap-4 rounded-xl p-5 shadow-sm transition hover:shadow-md ${n.read ? "bg-card" : "bg-blue-50/50 ring-1 ring-blue-100"}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background text-xl shadow-sm">{n.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-navy">{n.title}</h3>
                  <StatusPill variant={n.read ? "read" : "unread"}>{n.read ? "Read" : "Unread"}</StatusPill>
                </div>
                <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                <p className="mt-2 text-xs text-slate-400">{n.datetime} · {n.time}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                {!n.read && <IconButton label="Mark as Read" variant="success" onClick={() => markRead(n.id)} />}
                <IconButton label="Delete Notification" variant="danger" onClick={() => setDeleting(n)} />
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={showSend} onClose={() => setShowSend(false)} title="Send Notification">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowSend(false)}>Cancel</Button>
            <Button onClick={sendNotification}>Send</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Notification" message="Delete this notification?" onConfirm={() => { setNotifications((p) => p.filter((n) => n.id !== deleting?.id)); setDeleting(null); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
