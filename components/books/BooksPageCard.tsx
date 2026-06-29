"use client";

import Link from "next/link";
import type { Book } from "@/lib/types";
import { enrichBook } from "@/lib/library-data";
import { BooksCoverImage, BooksStarRating } from "@/components/books/BooksCoverImage";

interface BooksPageCardProps {
  book: Book;
  index: number;
}

export function BooksPageCard({ book, index }: BooksPageCardProps) {
  const details = enrichBook(book);
  const isAvailable = book.status === "available";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Link href={`/books/${book.id}`} className="relative block bg-gradient-to-b from-background to-card px-5 pb-4 pt-6">
        <div className="flex justify-center">
          <BooksCoverImage book={book} index={index} size="lg" />
        </div>
        <span
          className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            isAvailable ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
          }`}
        >
          {isAvailable ? "Available" : "Borrowed"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 pt-3">
        <Link href={`/books/${book.id}`}>
          <h3 className="line-clamp-2 text-base font-bold text-navy transition group-hover:text-accent">
            {book.title}
          </h3>
        </Link>
        <p className="mt-1.5 text-sm text-slate-500">✍️ {book.author}</p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            🏷️ {book.category}
          </span>
          <BooksStarRating rating={details.rating} />
        </div>

        <Link
          href={`/books/${book.id}`}
          className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-navy py-2.5 text-sm font-medium text-white transition hover:bg-[#16304f] group-hover:shadow-md"
        >
          👁️ View Details
        </Link>
      </div>
    </article>
  );
}
