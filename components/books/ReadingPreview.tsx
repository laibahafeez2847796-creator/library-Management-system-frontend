interface ReadingPreviewProps {
  title: string;
  author: string;
}

const sampleParagraphs = [
  "The story opens with a quiet morning, the kind that promises change. Sunlight filtered through tall windows, casting long shadows across worn wooden floors.",
  "Every page turned reveals something new — a character's secret, a hidden motive, or a twist that reshapes everything the reader thought they knew.",
  "In the heart of the narrative lies a question that lingers long after the final chapter: what does it truly mean to belong, to learn, and to grow?",
];

export function ReadingPreview({ title, author }: ReadingPreviewProps) {
  return (
    <section className="rounded-2xl bg-card p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold text-navy">📖 Reading Preview</h2>
      <p className="mt-1 text-sm text-slate-500">Sample pages from &ldquo;{title}&rdquo;</p>

      <div className="relative mx-auto mt-8 max-w-3xl">
        <div className="absolute -inset-2 rounded-2xl bg-gradient-to-b from-slate-200/50 to-transparent blur-sm" />
        <div className="relative flex overflow-hidden rounded-xl shadow-lg ring-1 ring-border/30">
          {/* Left page */}
          <div className="flex-1 border-r border-border/40 bg-[#FFFEF9] p-6 sm:p-8">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Chapter 1</p>
            <h3 className="mt-2 font-serif text-lg font-bold text-navy">{title}</h3>
            <p className="mt-1 text-xs text-slate-400">{author}</p>
            <div className="mt-5 space-y-3">
              {sampleParagraphs.slice(0, 2).map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-slate-600">{p}</p>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-slate-300">— 1 —</p>
          </div>
          {/* Right page */}
          <div className="hidden flex-1 bg-[#FFFEF9] p-6 sm:block sm:p-8">
            <div className="mt-10 space-y-3">
              {sampleParagraphs.slice(2).map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-slate-600">{p}</p>
              ))}
              <p className="text-sm leading-relaxed text-slate-400 italic">
                [...continued in the full edition available at the library...]
              </p>
            </div>
            <p className="mt-6 text-center text-xs text-slate-300">— 2 —</p>
          </div>
        </div>
        {/* Spine */}
        <div className="absolute left-1/2 top-0 hidden h-full w-3 -translate-x-1/2 bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 sm:block" />
      </div>
    </section>
  );
}
