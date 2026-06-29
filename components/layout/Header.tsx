"use client";

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-end gap-4 bg-card/80 px-6 backdrop-blur-md">
      <button
        type="button"
        className="relative rounded-lg p-2 text-slate-500 transition hover:bg-background hover:text-slate-700"
        aria-label="Notifications"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
      </button>

      <div className="flex items-center gap-3 rounded-lg py-1 pl-1 pr-2 transition hover:bg-background">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
          A
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-slate-800">Admin</p>
          <p className="text-xs text-slate-400">Administrator</p>
        </div>
        <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </header>
  );
}
