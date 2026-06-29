"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildActivityLogs, type ActivityLogRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { EntityAvatar } from "@/components/shared/EntityAvatar";

const MODULE_COLORS: Record<string, string> = {
  Books: "bg-blue-50 text-blue-700",
  Members: "bg-violet-50 text-violet-700",
  "Borrow & Return": "bg-emerald-50 text-emerald-700",
  Reservations: "bg-sky-50 text-sky-700",
  Notifications: "bg-amber-50 text-amber-700",
  Announcements: "bg-pink-50 text-pink-700",
  Reports: "bg-indigo-50 text-indigo-700",
  Authentication: "bg-slate-100 text-slate-600",
};

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => { if (!cancelled) setLogs(buildActivityLogs(b, m)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const modules = useMemo(() => [...new Set(logs.map((l) => l.module))], [logs]);

  const filtered = useMemo(() =>
    logs.filter((l) => {
      const q = search.toLowerCase();
      const matchSearch = l.userName.toLowerCase().includes(q) || l.activity.toLowerCase().includes(q);
      const matchModule = moduleFilter === "all" || l.module === moduleFilter;
      return matchSearch && matchModule;
    }), [logs, search, moduleFilter]);

  return (
    <div className="space-y-6">
      <PageHeader emoji="📝" title="Activity Logs" description="Audit trail of all system activities." />
      <PageToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search logs…"
        filterValue={moduleFilter}
        filterOptions={[{ value: "all", label: "All Modules" }, ...modules.map((m) => ({ value: m, label: m }))]}
        onFilterChange={setModuleFilter}
      />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No activity logs found." emoji="📝" />
      ) : (
        <div className="relative space-y-0">
          <div className="absolute bottom-4 left-6 top-4 w-px bg-border/60" aria-hidden />
          {filtered.map((log) => (
            <article key={log.id} className="relative flex gap-4 pb-6 pl-14">
              <div className="absolute left-4 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-card ring-2 ring-accent/30">
                <div className="h-2 w-2 rounded-full bg-accent" />
              </div>
              <div className="flex-1 rounded-xl bg-card p-4 shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <EntityAvatar name={log.userName} size="sm" />
                    <div>
                      <p className="font-semibold text-navy">{log.userName}</p>
                      <p className="text-sm text-slate-600">{log.activity}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${MODULE_COLORS[log.module] ?? "bg-slate-100 text-slate-600"}`}>
                    {log.module}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-400">{log.datetime}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
