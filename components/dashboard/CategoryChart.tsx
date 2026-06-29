interface CategoryData {
  name: string;
  count: number;
  color: string;
}

interface CategoryChartProps {
  categories: CategoryData[];
}

export function CategoryChart({ categories }: CategoryChartProps) {
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  if (total === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-400">No categories yet.</p>
    );
  }

  const segments = categories.reduce<
    Array<CategoryData & { pct: number; start: number }>
  >((acc, cat) => {
    const pct = (cat.count / total) * 100;
    const start = acc.length > 0 ? acc[acc.length - 1].start + acc[acc.length - 1].pct : 0;
    acc.push({ ...cat, pct, start });
    return acc;
  }, []);

  const gradientStops = segments
    .map((s) => `${s.color} ${s.start}% ${s.start + s.pct}%`)
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
      <div
        className="relative h-36 w-36 shrink-0 rounded-full"
        style={{ background: `conic-gradient(${gradientStops})` }}
      >
        <div className="absolute inset-4 flex items-center justify-center rounded-full bg-card">
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1e3a5f]">{total}</p>
            <p className="text-[10px] text-slate-400">Books</p>
          </div>
        </div>
      </div>

      <ul className="flex-1 space-y-2.5">
        {segments.map((cat) => (
          <li key={cat.name} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: cat.color }}
              />
              <span className="text-sm text-slate-700">{cat.name}</span>
            </div>
            <span className="text-sm font-medium text-slate-500">
              {((cat.count / total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const CATEGORY_COLORS = [
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#64748b",
];

export function buildCategoryData(books: { category: string }[]) {
  const counts = new Map<string, { name: string; count: number }>();
  for (const book of books) {
    const raw = book.category || "Other";
    const slug = raw.toLowerCase().replace(/[\s_-]+/g, "-");
    const existing = counts.get(slug);
    if (existing) {
      existing.count++;
    } else {
      counts.set(slug, { name: raw, count: 1 });
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map(({ name, count }, i) => ({
      name,
      count,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    }));
}
