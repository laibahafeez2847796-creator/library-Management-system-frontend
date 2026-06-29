import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-h-screen flex-col pl-64">
        <Header />
        <main className="flex-1 p-6">{children}</main>
        <footer className="flex shrink-0 items-center justify-between bg-card px-6 py-4 text-xs text-slate-400">
          <span>© 2024 Library Management System. All rights reserved.</span>
          <span>Made with ❤️ for book lovers</span>
        </footer>
      </div>
    </div>
  );
}
