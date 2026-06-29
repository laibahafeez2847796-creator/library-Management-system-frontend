import Link from "next/link";

interface StatCardProps {
  label: string;
  value: number;
  linkLabel: string;
  href: string;
  icon: React.ReactNode;
  iconBg: string;
}

export function StatCard({ label, value, linkLabel, href, icon, iconBg }: StatCardProps) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-[#1e3a5f]">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}>
          {icon}
        </div>
      </div>
      <Link
        href={href}
        className="mt-4 inline-flex items-center text-sm font-medium text-[#3b82f6] hover:text-[#2563eb] hover:underline"
      >
        {linkLabel} →
      </Link>
    </div>
  );
}
