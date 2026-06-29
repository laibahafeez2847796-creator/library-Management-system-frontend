import Link from "next/link";

interface DashboardCardProps {
  title: string;
  emoji: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: React.ReactNode;
}

export function DashboardCard({
  title,
  emoji,
  href,
  linkLabel = "View all",
  className = "",
  children,
}: DashboardCardProps) {
  return (
    <section
      className={`rounded-xl bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-navy">
          <span className="text-lg leading-none">{emoji}</span>
          {title}
        </h2>
        {href && (
          <Link
            href={href}
            className="shrink-0 text-sm font-medium text-accent transition hover:text-[#2563eb] hover:underline"
          >
            {linkLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="py-8 text-center text-sm text-slate-400">{message}</p>;
}
