interface PageHeaderProps {
  emoji: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ emoji, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy">
          <span className="text-2xl">{emoji}</span>
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-navy" />
    </div>
  );
}

export function EmptyState({ message, emoji = "📭" }: { message: string; emoji?: string }) {
  return (
    <div className="rounded-xl bg-card py-16 text-center shadow-sm">
      <span className="text-4xl">{emoji}</span>
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}
