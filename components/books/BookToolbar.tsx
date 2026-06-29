"use client";

interface BookToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  category: string;
  categories: string[];
  onCategoryChange: (v: string) => void;
  view: "grid" | "list";
  onViewChange: (v: "grid" | "list") => void;
}

export function BookToolbar({
  search,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  view,
  onViewChange,
}: BookToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg bg-background py-2.5 pl-10 pr-4 text-sm ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30"
        />
      </div>
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="rounded-lg bg-background px-3 py-2.5 text-sm ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <div className="flex rounded-lg bg-background p-1 ring-1 ring-border/50">
        <button
          type="button"
          onClick={() => onViewChange("grid")}
          className={`rounded-md px-3 py-1.5 text-sm transition ${view === "grid" ? "bg-navy text-white" : "text-slate-500 hover:text-navy"}`}
          aria-label="Grid view"
        >
          ⊞
        </button>
        <button
          type="button"
          onClick={() => onViewChange("list")}
          className={`rounded-md px-3 py-1.5 text-sm transition ${view === "list" ? "bg-navy text-white" : "text-slate-500 hover:text-navy"}`}
          aria-label="List view"
        >
          ☰
        </button>
      </div>
    </div>
  );
}
