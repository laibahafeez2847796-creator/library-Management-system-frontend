"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBooks, getMembers } from "@/lib/api";
import { PageHeader, LoadingSpinner } from "@/components/shared/PageHeader";

export default function LibraryPage() {
  const [stats, setStats] = useState({ books: 0, members: 0, borrowed: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([books, members]) => {
        if (!cancelled) {
          setStats({
            books: books.length,
            members: members.length,
            borrowed: books.filter((b) => b.status === "borrowed").length,
            categories: new Set(books.map((b) => b.category)).size,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setStats({ books: 0, members: 0, borrowed: 0, categories: 0 });
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const sections = [
    { emoji: "📚", title: "Book Catalog", desc: "Browse our complete collection", href: "/books" },
    { emoji: "🗂️", title: "Categories", desc: "Books by genre and topic", href: "/categories" },
    { emoji: "✍️", title: "Authors", desc: "Meet our featured writers", href: "/authors" },
    { emoji: "🌐", title: "Digital Library", desc: "E-books and digital resources", href: "/digital-library" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader emoji="🏛️" title="Library" description="Welcome to the central hub of our library management system." />
      {loading ? <LoadingSpinner /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Books", value: stats.books, color: "text-blue-600" },
              { label: "Members", value: stats.members, color: "text-emerald-600" },
              { label: "Borrowed", value: stats.borrowed, color: "text-violet-600" },
              { label: "Categories", value: stats.categories, color: "text-amber-600" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-card p-5 shadow-sm">
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {sections.map((s) => (
              <Link key={s.href} href={s.href} className="group rounded-xl bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <span className="text-3xl">{s.emoji}</span>
                <h3 className="mt-3 font-semibold text-navy group-hover:text-accent">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
