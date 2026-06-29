import Link from "next/link";

interface PlaceholderPageProps {
  title: string;
  emoji: string;
  description?: string;
}

export function PlaceholderPage({ title, emoji, description }: PlaceholderPageProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-card py-20 shadow-sm">
      <span className="text-5xl">{emoji}</span>
      <h1 className="mt-4 text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-2 max-w-md text-center text-sm text-slate-500">
        {description ?? "This section is coming soon."}
      </p>
      <Link
        href="/"
        className="mt-6 text-sm font-medium text-accent hover:underline"
      >
        ← Back to Dashboard
      </Link>
    </div>
  );
}
