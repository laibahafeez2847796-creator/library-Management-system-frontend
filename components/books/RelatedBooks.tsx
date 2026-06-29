import Link from "next/link";
import type { Book } from "@/lib/types";
import { BooksCoverImage } from "@/components/books/BooksCoverImage";

interface RelatedBooksProps {
  books: Book[];
  currentId: string;
}

export function RelatedBooks({ books, currentId }: RelatedBooksProps) {
  const related = books.filter((b) => b.id !== currentId).slice(0, 6);
  if (related.length === 0) return null;

  return (
    <section className="rounded-2xl bg-card p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold text-navy">Related Books</h2>
      <p className="mt-1 text-sm text-slate-500">You might also enjoy these titles</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {related.map((book, i) => (
          <Link
            key={book.id}
            href={`/books/${book.id}`}
            className="group flex flex-col items-center rounded-xl bg-background p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <BooksCoverImage book={book} index={i + 1} size="md" />
            <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-navy group-hover:text-accent">
              {book.title}
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-slate-500">{book.author}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
