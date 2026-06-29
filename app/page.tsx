"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import type { Book, Member } from "@/lib/types";
import {
  buildBorrowedMeta,
  buildMonthlyBorrowStats,
  buildRecentActivity,
  buildTopCategories,
  formatDate,
  getBorrowCount,
  getJoinDate,
  getRating,
  isReserved,
} from "@/lib/dashboard";
import { HeroBanner } from "@/components/dashboard/HeroBanner";
import { StatCard } from "@/components/dashboard/StatCard";
import { CategoryChart, buildCategoryData } from "@/components/dashboard/CategoryChart";
import { BookCover } from "@/components/books/BookCover";
import { DashboardCard, EmptyState } from "@/components/dashboard/DashboardCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { BorrowChart } from "@/components/dashboard/BorrowChart";
import { Alert } from "@/components/ui/Alert";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-amber-400">★</span>
      <span className="text-sm font-semibold text-slate-700">{rating.toFixed(1)}</span>
    </div>
  );
}

function CategoryBar({ name, count, max }: { name: string; count: number; max: number }) {
  const pct = max > 0 ? (count / max) * 100 : 0;
  return (
    <li className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{name}</span>
        <span className="text-slate-500">{count} books</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-background">
        <div
          className="h-full rounded-full bg-accent/70 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </li>
  );
}

export default function DashboardPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [booksData, membersData] = await Promise.all([getBooks(), getMembers()]);
        if (!cancelled) {
          setBooks(booksData);
          setMembers(membersData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard data");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const borrowedMeta = buildBorrowedMeta(books, members);
    const overdue = borrowedMeta.filter((m) => m.isOverdue);
    const upcoming = borrowedMeta.filter(
      (m) => !m.isOverdue && m.daysUntilDue >= 0 && m.daysUntilDue <= 7
    );
    const reserved = books.filter(isReserved);

    return {
      totalBooks: books.length,
      totalMembers: members.length,
      borrowed: books.filter((b) => b.status === "borrowed").length,
      available: books.filter((b) => b.status === "available").length,
      overdue: overdue.length,
      reserved: reserved.length,
      borrowedMeta,
      overdueList: overdue,
      upcomingList: upcoming,
      reservedList: reserved,
    };
  }, [books, members]);

  const topCategories = useMemo(() => buildTopCategories(books), [books]);
  const categoryChartData = useMemo(() => buildCategoryData(books), [books]);
  const mostBorrowed = useMemo(
    () =>
      [...books]
        .sort((a, b) => getBorrowCount(b) - getBorrowCount(a))
        .slice(0, 5),
    [books]
  );
  const newMembers = useMemo(() => [...members].reverse().slice(0, 5), [members]);
  const recentBooks = useMemo(() => [...books].reverse().slice(0, 5), [books]);
  const topRated = useMemo(
    () => [...books].sort((a, b) => getRating(b) - getRating(a)).slice(0, 5),
    [books]
  );
  const monthlyStats = useMemo(
    () => buildMonthlyBorrowStats(stats.borrowed),
    [stats.borrowed]
  );
  const activities = useMemo(
    () => buildRecentActivity(books, members, stats.borrowedMeta),
    [books, members, stats.borrowedMeta]
  );

  return (
    <div className="dashboard-animate space-y-6">
      <HeroBanner />

      {error && <Alert type="error" message={error} onDismiss={() => setError("")} />}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-navy" />
        </div>
      ) : (
        <>
          {/* Statistics */}
          <section>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-navy">
              <span>📈</span> Dashboard Statistics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard
                label="Total Books"
                value={stats.totalBooks}
                linkLabel="View books"
                href="/books"
                iconBg="bg-blue-50"
                icon={<span className="text-lg">📚</span>}
              />
              <StatCard
                label="Total Members"
                value={stats.totalMembers}
                linkLabel="View members"
                href="/members"
                iconBg="bg-emerald-50"
                icon={<span className="text-lg">👥</span>}
              />
              <StatCard
                label="Books Borrowed"
                value={stats.borrowed}
                linkLabel="Transactions"
                href="/transactions"
                iconBg="bg-violet-50"
                icon={<span className="text-lg">🔄</span>}
              />
              <StatCard
                label="Available Books"
                value={stats.available}
                linkLabel="Browse"
                href="/books"
                iconBg="bg-orange-50"
                icon={<span className="text-lg">✅</span>}
              />
              <StatCard
                label="Overdue Books"
                value={stats.overdue}
                linkLabel="View overdue"
                href="/borrow-return"
                iconBg="bg-red-50"
                icon={<span className="text-lg">⏰</span>}
              />
              <StatCard
                label="Reserved Books"
                value={stats.reserved}
                linkLabel="Reservations"
                href="/reservations"
                iconBg="bg-sky-50"
                icon={<span className="text-lg">📅</span>}
              />
            </div>
          </section>

          {/* Quick Actions */}
          <DashboardCard title="Quick Actions" emoji="⚡">
            <QuickActions />
          </DashboardCard>

          {/* Charts row */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DashboardCard title="Borrow Statistics" emoji="📊">
              <BorrowChart data={monthlyStats} />
            </DashboardCard>
            <DashboardCard title="Book Category Chart" emoji="🥧" href="/categories">
              <CategoryChart categories={categoryChartData} />
            </DashboardCard>
          </div>

          {/* Categories + Most Borrowed */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DashboardCard title="Top Categories" emoji="📚" href="/categories">
              {topCategories.length === 0 ? (
                <EmptyState message="No categories yet." />
              ) : (
                <ul className="space-y-4">
                  {topCategories.map((cat) => (
                    <CategoryBar
                      key={cat.name}
                      name={cat.name}
                      count={cat.count}
                      max={topCategories[0]?.count ?? 1}
                    />
                  ))}
                </ul>
              )}
            </DashboardCard>

            <DashboardCard title="Most Borrowed Books" emoji="🔥" href="/books">
              {mostBorrowed.length === 0 ? (
                <EmptyState message="No books in the catalog yet." />
              ) : (
                <ul className="space-y-3">
                  {mostBorrowed.map((book, i) => (
                    <li
                      key={book.id}
                      className="flex items-center gap-3 rounded-lg bg-background p-3 transition hover:bg-blue-50/50"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      <BookCover title={book.title} index={i} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{book.title}</p>
                        <p className="truncate text-xs text-slate-400">{book.author}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-600">
                        {getBorrowCount(book)} borrows
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>
          </div>

          {/* New Members + Recently Added */}
          <div className="grid gap-6 lg:grid-cols-2">
            <DashboardCard title="New Members" emoji="👥" href="/members">
              {newMembers.length === 0 ? (
                <EmptyState message="No members registered yet." />
              ) : (
                <ul className="space-y-3">
                  {newMembers.map((member) => (
                    <li
                      key={member.id}
                      className="flex items-center gap-3 rounded-lg bg-background p-3 transition hover:bg-emerald-50/50"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{member.name}</p>
                        <p className="truncate text-xs text-slate-400">{member.email}</p>
                      </div>
                      <span className="shrink-0 text-xs text-slate-500">
                        {formatDate(getJoinDate(member))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>

            <DashboardCard title="Recently Added Books" emoji="📖" href="/books">
              {recentBooks.length === 0 ? (
                <EmptyState message="No books added yet." />
              ) : (
                <ul className="space-y-3">
                  {recentBooks.map((book, i) => (
                    <li
                      key={book.id}
                      className="flex items-center gap-3 rounded-lg bg-background p-3 transition hover:bg-blue-50/50"
                    >
                      <BookCover title={book.title} index={i} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{book.title}</p>
                        <p className="truncate text-xs text-slate-400">{book.author}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                        {book.category}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>
          </div>

          {/* Due + Overdue + Top Rated */}
          <div className="grid gap-6 lg:grid-cols-3">
            <DashboardCard title="Upcoming Due Books" emoji="📅">
              {stats.upcomingList.length === 0 ? (
                <EmptyState message="No books due in the next 7 days." />
              ) : (
                <ul className="space-y-3">
                  {stats.upcomingList.slice(0, 5).map(({ book, dueDate, daysUntilDue }) => (
                    <li key={book.id} className="rounded-lg bg-background p-3">
                      <p className="truncate text-sm font-medium text-slate-800">{book.title}</p>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Due {formatDate(dueDate)}</span>
                        <span className="font-medium text-amber-600">
                          {daysUntilDue === 0 ? "Due today" : `${daysUntilDue} days left`}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>

            <DashboardCard title="Overdue Books" emoji="⏰" href="/borrow-return">
              {stats.overdueList.length === 0 ? (
                <EmptyState message="No overdue books. Great job!" />
              ) : (
                <ul className="space-y-3">
                  {stats.overdueList.slice(0, 5).map(({ book, member, dueDate, daysUntilDue }) => (
                    <li key={book.id} className="rounded-lg bg-red-50/50 p-3">
                      <p className="truncate text-sm font-medium text-slate-800">{book.title}</p>
                      <p className="truncate text-xs text-slate-500">{member.name}</p>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Due {formatDate(dueDate)}</span>
                        <span className="font-medium text-red-500">
                          {Math.abs(daysUntilDue)} days overdue
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>

            <DashboardCard title="Top Rated Books" emoji="⭐" href="/reviews">
              {topRated.length === 0 ? (
                <EmptyState message="No rated books yet." />
              ) : (
                <ul className="space-y-3">
                  {topRated.map((book, i) => (
                    <li
                      key={book.id}
                      className="flex items-center gap-3 rounded-lg bg-background p-3 transition hover:bg-amber-50/50"
                    >
                      <BookCover title={book.title} index={i + 2} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">{book.title}</p>
                        <p className="truncate text-xs text-slate-400">{book.author}</p>
                      </div>
                      <StarRating rating={getRating(book)} />
                    </li>
                  ))}
                </ul>
              )}
            </DashboardCard>
          </div>

          {/* Recent Activity */}
          <DashboardCard title="Recent Activity" emoji="📢" href="/activity-logs">
            {activities.length === 0 ? (
              <EmptyState message="No recent activity." />
            ) : (
              <ul className="space-y-2">
                {activities.map((activity) => (
                  <li
                    key={activity.id}
                    className="flex items-start gap-3 rounded-lg bg-background px-3 py-2.5 transition hover:bg-blue-50/40"
                  >
                    <span className="mt-0.5 text-base">{activity.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-700">{activity.message}</p>
                      <p className="text-xs text-slate-400">{activity.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </DashboardCard>
        </>
      )}
    </div>
  );
}
