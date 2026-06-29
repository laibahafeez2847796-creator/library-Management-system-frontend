type PillVariant =
  | "active"
  | "inactive"
  | "paid"
  | "pending"
  | "overdue"
  | "completed"
  | "read"
  | "unread"
  | "published"
  | "draft"
  | "borrowed"
  | "returned"
  | "cancelled"
  | "reserved";

const styles: Record<PillVariant, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  inactive: "bg-slate-100 text-slate-500 ring-slate-400/20",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  overdue: "bg-red-50 text-red-600 ring-red-500/20",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  read: "bg-slate-100 text-slate-500 ring-slate-400/20",
  unread: "bg-blue-50 text-blue-700 ring-blue-600/20",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  draft: "bg-amber-50 text-amber-700 ring-amber-600/20",
  borrowed: "bg-violet-50 text-violet-700 ring-violet-600/20",
  returned: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  cancelled: "bg-red-50 text-red-500 ring-red-500/20",
  reserved: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

interface StatusPillProps {
  variant: PillVariant;
  children: React.ReactNode;
}

export function StatusPill({ variant, children }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
