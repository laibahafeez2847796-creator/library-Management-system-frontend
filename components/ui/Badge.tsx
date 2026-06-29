type BadgeVariant = "available" | "borrowed" | "premium" | "standard" | "default";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const styles: Record<BadgeVariant, string> = {
  available: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  borrowed: "bg-red-50 text-red-600 ring-red-500/20",
  premium: "bg-violet-50 text-violet-700 ring-violet-600/20",
  standard: "bg-sky-50 text-sky-700 ring-sky-600/20",
  default: "bg-slate-50 text-slate-600 ring-slate-500/20",
};

export function Badge({ variant = "default", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
