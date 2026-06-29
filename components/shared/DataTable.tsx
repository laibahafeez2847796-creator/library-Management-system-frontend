import type { ReactNode } from "react";

interface DataTableProps {
  children: ReactNode;
  className?: string;
}

export function DataTable({ children, className = "" }: DataTableProps) {
  return (
    <div className={`overflow-x-auto rounded-xl bg-card shadow-sm ${className}`}>
      <table className="w-full min-w-[640px] text-sm">{children}</table>
    </div>
  );
}

interface DataTableHeadProps {
  columns: string[];
}

export function DataTableHead({ columns }: DataTableHeadProps) {
  return (
    <thead>
      <tr className="bg-background text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
        {columns.map((col) => (
          <th key={col} className="whitespace-nowrap px-5 py-3.5">
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

interface DataTableRowProps {
  children: ReactNode;
}

export function DataTableRow({ children }: DataTableRowProps) {
  return (
    <tr className="border-t border-border/30 transition-colors hover:bg-background/60">{children}</tr>
  );
}

interface DataTableCellProps {
  children: ReactNode;
  className?: string;
}

export function DataTableCell({ children, className = "" }: DataTableCellProps) {
  return <td className={`px-5 py-3.5 ${className}`}>{children}</td>;
}

export function TableActions({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-1">{children}</div>;
}

export function IconButton({
  label,
  onClick,
  variant = "default",
}: {
  label: string;
  onClick?: () => void;
  variant?: "default" | "danger" | "success";
}) {
  const icons: Record<string, string> = {
    Edit: "✏️",
    Delete: "🗑️",
    View: "👁️",
    Pay: "💳",
    Cancel: "✕",
    Publish: "📢",
    Unpublish: "📴",
    Download: "⬇️",
    Read: "📖",
    Return: "↩️",
    Borrow: "📤",
    Mark: "✓",
  };
  const key = Object.keys(icons).find((k) => label.includes(k)) ?? "Edit";
  const colors = {
    default: "text-slate-500 hover:bg-slate-100 hover:text-navy",
    danger: "text-red-400 hover:bg-red-50 hover:text-red-600",
    success: "text-emerald-500 hover:bg-emerald-50 hover:text-emerald-700",
  };

  return (
    <button
      type="button"
      title={label}
      onClick={onClick}
      className={`rounded-lg p-1.5 text-sm transition ${colors[variant]}`}
    >
      {icons[key]}
    </button>
  );
}
