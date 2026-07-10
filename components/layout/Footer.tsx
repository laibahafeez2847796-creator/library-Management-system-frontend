import Link from "next/link";

const quickLinks = [
  { href: "/books", label: "Books" },
  { href: "/members", label: "Members" },
  { href: "/borrow-return", label: "Borrow & Return" },
  { href: "/reports", label: "Reports" },
  { href: "/digital-library", label: "Digital Library" },
];

const supportLinks = [
  { href: "/resources", label: "Resources" },
  { href: "/announcements", label: "Announcements" },
  { href: "/settings", label: "Settings" },
  { href: "/profile", label: "Profile" },
  { href: "/login", label: "Help & Login" },
];

export function Footer() {
  return (
    <footer className="mt-auto shrink-0 border-t border-border/60 bg-card">
      <div className="px-6 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📚</span>
              <span className="font-serif text-lg font-semibold text-navy">Library MS</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
              Organize books, manage members, and inspire reading — your complete library management solution.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy">Quick Links</h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-500 transition hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy">Support</h3>
            <ul className="mt-3 space-y-2">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-500 transition hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>📍 123 Book Street, Reading City</li>
              <li>
                <a href="mailto:info@library.com" className="transition hover:text-accent">
                  ✉️ info@library.com
                </a>
              </li>
              <li>📞 +1 (555) 123-4567</li>
              <li>🕐 Mon–Fri: 9 AM – 8 PM</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 border-t border-border/40 px-6 py-4 text-xs text-slate-400 sm:flex-row">
        <span>© {new Date().getFullYear()} Library Management System. All rights reserved.</span>
        <span>Made with ❤️ for book lovers</span>
      </div>
    </footer>
  );
}
