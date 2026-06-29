import Image from "next/image";

export function HeroBanner() {
  return (
    <div className="relative mb-6 h-[160px] w-full overflow-hidden rounded-[20px] shadow-[0_4px_20px_rgba(15,23,42,0.08)] md:h-[220px]">
      <Image
        src="/banner.png"
        alt="Library Management System — Organize Books. Manage Members. Inspire Reading."
        fill
        priority
        sizes="(max-width: 768px) 100vw, calc(100vw - 304px)"
        className="object-cover object-center"
      />
    </div>
  );
}
