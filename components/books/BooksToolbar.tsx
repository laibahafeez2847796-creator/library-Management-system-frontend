"use client";

interface BooksToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  category: string;
  categories: string[];
  onCategoryChange: (v: string) => void;
  total: number;
  showing: number;
}

export function BooksToolbar({
  search,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  total,
  showing,
}: BooksToolbarProps) {
  return (
    <div className="rounded-2xl bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <svg
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search books by title or author..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl bg-background py-3 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 ring-1 ring-border/40 transition focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="rounded-xl bg-background px-4 py-3 text-sm text-slate-700 ring-1 ring-border/40 focus:outline-none focus:ring-2 focus:ring-accent/40 lg:w-52"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <p className="mt-3 text-xs text-slate-400">
        Showing {showing} of {total} books
      </p>
    </div>
  );
}
