const palettes = [
  { from: "#1e40af", to: "#1e3a8a", accent: "#93c5fd" },
  { from: "#047857", to: "#065f46", accent: "#6ee7b7" },
  { from: "#b45309", to: "#92400e", accent: "#fcd34d" },
  { from: "#7c3aed", to: "#5b21b6", accent: "#c4b5fd" },
  { from: "#be123c", to: "#9f1239", accent: "#fda4af" },
  { from: "#0e7490", to: "#155e75", accent: "#67e8f9" },
];

const sizes = {
  sm: "h-14 w-10 text-[9px]",
  md: "h-24 w-16 text-xs",
  lg: "h-36 w-24 text-sm",
  xl: "h-52 w-36 text-lg",
};

interface BookCoverProps {
  title: string;
  author?: string;
  index?: number;
  size?: keyof typeof sizes;
  className?: string;
}

export function BookCover({ title, author, index = 0, size = "sm", className = "" }: BookCoverProps) {
  const palette = palettes[index % palettes.length];
  const initial = title.charAt(0).toUpperCase();
  const words = title.split(" ").slice(0, 2);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-md shadow-md transition-transform duration-300 group-hover:scale-105 ${sizes[size]} ${className}`}
      style={{ background: `linear-gradient(145deg, ${palette.from}, ${palette.to})` }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 80%, ${palette.accent} 0%, transparent 50%)`,
        }}
      />
      <div className="absolute inset-x-0 top-0 h-1 bg-white/20" />
      <div className="flex h-full flex-col items-center justify-center p-1.5 text-center">
        <span className="font-bold leading-tight text-white drop-shadow">{initial}</span>
        {size !== "sm" && (
          <span className="mt-1 line-clamp-3 text-[8px] font-medium leading-tight text-white/80">
            {words.join(" ")}
          </span>
        )}
      </div>
      {author && size === "xl" && (
        <p className="absolute bottom-2 inset-x-0 text-center text-[9px] text-white/70">{author}</p>
      )}
    </div>
  );
}

export function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const textSize = size === "md" ? "text-sm" : "text-xs";
  return (
    <div className={`flex items-center gap-1 ${textSize}`}>
      <span className="text-amber-400">★</span>
      <span className="font-semibold text-slate-700">{rating.toFixed(1)}</span>
    </div>
  );
}
