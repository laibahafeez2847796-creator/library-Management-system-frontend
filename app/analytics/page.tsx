"use client";

import { useEffect, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildCategoryData } from "@/components/dashboard/CategoryChart";
import { buildCategories } from "@/lib/library-data";
import { buildMonthlyBorrowStats, getBorrowCount } from "@/lib/dashboard";
import { BorrowChart } from "@/components/dashboard/BorrowChart";
import { CategoryChart } from "@/components/dashboard/CategoryChart";
import { PageHeader, LoadingSpinner } from "@/components/shared/PageHeader";
import { EntityAvatar } from "@/components/shared/EntityAvatar";

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [monthly, setMonthly] = useState<{ month: string; count: number }[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number; color: string }[]>([]);
  const [topCats, setTopCats] = useState<{ name: string; count: number; icon: string }[]>([]);
  const [topBooks, setTopBooks] = useState<{ title: string; count: number }[]>([]);
  const [topMembers, setTopMembers] = useState<{ name: string; count: number }[]>([]);
  const [cards, setCards] = useState({ borrows: 0, books: 0, members: 0, avgRating: 0 });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([books, members]) => {
        if (!cancelled) {
          const borrowed = books.filter((b) => b.status === "borrowed").length;
          setMonthly(buildMonthlyBorrowStats(borrowed));
          setCategories(buildCategoryData(books));
          setTopCats(buildCategories(books));
          setTopBooks(
            [...books]
              .sort((a, b) => getBorrowCount(b) - getBorrowCount(a))
              .slice(0, 5)
              .map((b) => ({ title: b.title, count: getBorrowCount(b) }))
          );
          setTopMembers(
            members.slice(0, 5).map((m, i) => ({ name: m.name, count: 8 - i + (i % 3) }))
          );
          setCards({
            borrows: borrowed + 42,
            books: books.length,
            members: members.length,
            avgRating: 4.3,
          });
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader emoji="📈" title="Analytics" description="Deep insights into library performance and trends." />
      {loading ? <LoadingSpinner /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Borrows", value: cards.borrows, icon: "📤", trend: "+12%" },
              { label: "Active Books", value: cards.books, icon: "📚", trend: "+3" },
              { label: "Active Members", value: cards.members, icon: "👥", trend: "+5" },
              { label: "Avg. Rating", value: cards.avgRating, icon: "⭐", trend: "+0.2" },
            ].map((c) => (
              <div key={c.label} className="rounded-xl bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{c.icon}</span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-600">{c.trend}</span>
                </div>
                <p className="mt-3 text-sm text-slate-500">{c.label}</p>
                <p className="mt-1 text-3xl font-bold text-navy">{c.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Borrow Statistics</h3>
              <BorrowChart data={monthly} />
            </div>
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Books by Category</h3>
              <CategoryChart categories={categories} />
            </div>
          </div>

          <div className="rounded-xl bg-card p-6 shadow-sm">
            <h3 className="mb-4 font-semibold text-navy">Monthly Activity</h3>
            <BorrowChart data={monthly} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Most Borrowed Books</h3>
              <div className="space-y-3">
                {topBooks.map((b, i) => (
                  <div key={b.title} className="flex items-center gap-3 rounded-lg bg-background p-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-sm font-bold text-white">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-navy">{b.title}</p>
                      <p className="text-xs text-slate-400">{b.count} borrows</p>
                    </div>
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-card">
                      <div className="h-full rounded-full bg-accent/70" style={{ width: `${(b.count / (topBooks[0]?.count || 1)) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-card p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-navy">Top Members</h3>
              <div className="space-y-3">
                {topMembers.map((m, i) => (
                  <div key={m.name} className="flex items-center gap-3 rounded-lg bg-background p-3">
                    <EntityAvatar name={m.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-navy">{m.name}</p>
                      <p className="text-xs text-slate-400">{m.count} books borrowed</p>
                    </div>
                    <span className="text-sm font-semibold text-accent">#{i + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
