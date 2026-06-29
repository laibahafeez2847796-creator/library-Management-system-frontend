"use client";

import Link from "next/link";

const actions = [
  { href: "/books", label: "Add Book", emoji: "📚", color: "hover:bg-blue-50 hover:text-blue-700" },
  { href: "/members", label: "Add Member", emoji: "👥", color: "hover:bg-emerald-50 hover:text-emerald-700" },
  { href: "/borrow-return", label: "Borrow Book", emoji: "🔄", color: "hover:bg-violet-50 hover:text-violet-700" },
  { href: "/borrow-return", label: "Return Book", emoji: "↩️", color: "hover:bg-amber-50 hover:text-amber-700" },
  { href: "/reports", label: "Generate Report", emoji: "📊", color: "hover:bg-rose-50 hover:text-rose-700" },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {actions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className={`flex flex-col items-center gap-2 rounded-xl bg-background p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${action.color}`}
        >
          <span className="text-2xl">{action.emoji}</span>
          <span className="text-xs font-medium text-slate-700">{action.label}</span>
        </Link>
      ))}
    </div>
  );
}
