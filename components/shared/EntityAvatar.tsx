const GRADIENTS = [
  "from-[#1e3a5f] to-[#3b82f6]",
  "from-[#6366f1] to-[#8b5cf6]",
  "from-[#0ea5e9] to-[#06b6d4]",
  "from-[#10b981] to-[#34d399]",
  "from-[#f59e0b] to-[#fbbf24]",
  "from-[#ec4899] to-[#f472b6]",
];

function pickGradient(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h + seed.charCodeAt(i)) | 0;
  return GRADIENTS[Math.abs(h) % GRADIENTS.length];
}

interface EntityAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

export function EntityAvatar({ name, size = "md", className = "" }: EntityAvatarProps) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const gradient = pickGradient(name);

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shadow-sm ${sizes[size]} ${gradient} ${className}`}
      aria-hidden
    >
      {initials}
    </div>
  );
}

interface CategoryImageProps {
  name: string;
  icon: string;
  className?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Fiction: "from-rose-100 to-pink-200",
  "Non-Fiction": "from-blue-100 to-indigo-200",
  Science: "from-emerald-100 to-teal-200",
  History: "from-amber-100 to-orange-200",
  Biography: "from-violet-100 to-purple-200",
  Technology: "from-sky-100 to-cyan-200",
  "Self Help": "from-lime-100 to-green-200",
  Fantasy: "from-fuchsia-100 to-purple-200",
  Mystery: "from-slate-200 to-slate-300",
  Romance: "from-pink-100 to-rose-200",
};

export function CategoryImage({ name, icon, className = "" }: CategoryImageProps) {
  const colors = CATEGORY_COLORS[name] ?? "from-slate-100 to-blue-100";
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-sm ${colors} ${className}`}
    >
      {icon}
    </div>
  );
}
