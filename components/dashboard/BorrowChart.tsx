interface BorrowChartProps {
  data: { month: string; count: number }[];
}

export function BorrowChart({ data }: BorrowChartProps) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const width = 100;
  const height = 48;
  const barWidth = width / data.length - 2;

  return (
    <div className="space-y-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" preserveAspectRatio="none">
        {data.map((item, i) => {
          const barHeight = (item.count / max) * (height - 8);
          const x = i * (width / data.length) + 1;
          const y = height - barHeight;
          return (
            <g key={item.month}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={2}
                className="fill-accent/80 transition-all duration-500 hover:fill-accent"
              />
            </g>
          );
        })}
      </svg>
      <div className="grid grid-cols-6 gap-1 text-center">
        {data.map((item) => (
          <div key={item.month}>
            <p className="text-xs font-medium text-slate-500">{item.month}</p>
            <p className="text-sm font-semibold text-navy">{item.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
