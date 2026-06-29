"use client";

import { useEffect, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildCategoryData } from "@/components/dashboard/CategoryChart";
import { buildMonthlyBorrowStats } from "@/lib/dashboard";
import { buildFines as buildFineRecords } from "@/lib/library-data";
import { BorrowChart } from "@/components/dashboard/BorrowChart";
import { CategoryChart } from "@/components/dashboard/CategoryChart";
import { PageHeader, LoadingSpinner } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [stats, setStats] = useState({ books: 0, members: 0, borrowed: 0, fines: 0 });
  const [monthly, setMonthly] = useState<{ month: string; count: number }[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number; color: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([books, members]) => {
        if (!cancelled) {
          const borrowed = books.filter((b) => b.status === "borrowed").length;
          const fines = buildFineRecords(books, members);
          setStats({ books: books.length, members: members.length, borrowed, fines: fines.reduce((s, f) => s + f.amount, 0) });
          setMonthly(buildMonthlyBorrowStats(borrowed));
          setCategories(buildCategoryData(books));
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        emoji="📊"
        title="Reports"
        description="Generate and export library reports."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setAlert({ type: "success", message: "PDF report exported" })}>📄 Export PDF</Button>
            <Button variant="secondary" onClick={() => setAlert({ type: "success", message: "Excel report exported" })}>📊 Export Excel</Button>
          </div>
        }
      />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <div className="flex items-center gap-3 rounded-xl bg-card p-4 shadow-sm">
        <span className="text-sm font-medium text-slate-600">Filter by Date:</span>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="rounded-lg bg-background px-3 py-2 text-sm text-slate-700 ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30"
        >
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
          <option value="365">Last Year</option>
        </select>
      </div>
      {loading ? <LoadingSpinner /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Books Report", value: stats.books, icon: "📚", color: "text-navy" },
              { label: "Member Report", value: stats.members, icon: "👥", color: "text-accent" },
              { label: "Borrow Report", value: stats.borrowed, icon: "📤", color: "text-violet-600" },
              { label: "Fine Report", value: `$${stats.fines.toFixed(2)}`, icon: "💰", color: "text-red-500" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{item.icon}</span>
                  <Button variant="ghost" className="!px-2 !py-1 !text-xs" onClick={() => setAlert({ type: "success", message: `${item.label} exported` })}>⬇</Button>
                </div>
                <p className="mt-3 text-sm text-slate-500">{item.label}</p>
                <p className={`mt-1 text-3xl font-bold ${item.color}`}>{item.value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Borrow Trends</h3>
              <BorrowChart data={monthly} />
            </div>
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Books by Category</h3>
              <CategoryChart categories={categories} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
