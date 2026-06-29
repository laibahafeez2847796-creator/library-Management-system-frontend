import type { Book } from "@/lib/types";
import { BooksCoverImage } from "@/components/books/BooksCoverImage";

interface BookDetailsHeroProps {
  book: Book;
  tagline?: string;
}

export function BookDetailsHero({ book, tagline = "Discover, Read & Learn" }: BookDetailsHeroProps) {
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#EBF4FF] via-[#F4F8FC] to-[#DBEAFE] p-6 shadow-sm sm:p-8 lg:p-10">
      <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
        <div className="shrink-0">
          <BooksCoverImage book={book} index={0} size="hero" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">{tagline}</p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-navy sm:text-4xl lg:text-5xl">
            {book.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 sm:text-xl">by {book.author}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-navy shadow-sm">
            🏷️ {book.category}
          </div>
        </div>
      </div>
    </section>
  );
}
