"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

interface NavItem {
  href: string;
  label: string;
  emoji: string;
}

const mainNav: NavItem[] = [
  { href: "/", label: "Dashboard", emoji: "🏠" },
  { href: "/library", label: "Library", emoji: "🏛️" },
  { href: "/books", label: "Books", emoji: "📚" },
  { href: "/categories", label: "Categories", emoji: "🗂️" },
  { href: "/authors", label: "Authors", emoji: "✍️" },
  { href: "/publishers", label: "Publishers", emoji: "🏢" },
  { href: "/members", label: "Members", emoji: "👥" },
  { href: "/borrow-return", label: "Borrow & Return", emoji: "🔄" },
  { href: "/reservations", label: "Reservations", emoji: "📅" },
  { href: "/transactions", label: "Transactions", emoji: "📜" },
  { href: "/fines", label: "Fines", emoji: "💰" },
  { href: "/reviews", label: "Reviews", emoji: "⭐" },
  { href: "/notifications", label: "Notifications", emoji: "🔔" },
  { href: "/resources", label: "Resources", emoji: "📁" },
  { href: "/reports", label: "Reports", emoji: "📊" },
  { href: "/analytics", label: "Analytics", emoji: "📈" },
  { href: "/staff", label: "Staff", emoji: "👨‍💼" },
  { href: "/activity-logs", label: "Activity Logs", emoji: "📝" },
  { href: "/announcements", label: "Announcements", emoji: "📢" },
  { href: "/digital-library", label: "Digital Library", emoji: "🌐" },
];

const bottomNav: NavItem[] = [
  { href: "/settings", label: "Settings", emoji: "⚙️" },
  { href: "/profile", label: "Profile", emoji: "👤" },
];

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active =
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <Link
      href={item.href}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
        active
          ? "bg-[#EBF4FF] text-navy"
          : "text-slate-600 hover:bg-background hover:text-slate-900"
      }`}
    >
      <span className="text-base leading-none">{item.emoji}</span>
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex h-screen w-64 flex-col bg-sidebar shadow-[2px_0_12px_rgba(15,23,42,0.03)]">
      <div className="flex h-16 shrink-0 items-center gap-2.5 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-white">
          <span className="text-lg">📚</span>
        </div>
        <span className="text-base font-semibold text-navy">Library System</span>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {mainNav.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}

        <div className="my-3 h-px bg-border/60" />

        {bottomNav.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>

      <div className="shrink-0 space-y-1 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-red-500 transition hover:bg-red-50"
        >
          <span className="text-base leading-none">🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}
