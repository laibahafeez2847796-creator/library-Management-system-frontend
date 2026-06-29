import type { ReactNode } from "react";

interface PageToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterValue?: string;
  filterOptions?: { value: string; label: string }[];
  onFilterChange?: (value: string) => void;
  filterLabel?: string;
  children?: ReactNode;
}

export function PageToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  filterValue,
  filterOptions,
  onFilterChange,
  filterLabel = "Filter",
  children,
}: PageToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg bg-background py-2 pl-9 pr-3 text-sm text-slate-900 ring-1 ring-border/50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>
        {filterOptions && onFilterChange && (
          <select
            value={filterValue}
            onChange={(e) => onFilterChange(e.target.value)}
            aria-label={filterLabel}
            className="rounded-lg bg-background px-3 py-2 text-sm text-slate-700 ring-1 ring-border/50 focus:outline-none focus:ring-2 focus:ring-accent/30"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
