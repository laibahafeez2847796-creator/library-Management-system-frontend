"use client";

import Link from "next/link";
import type { Book } from "@/lib/types";
import { enrichBook } from "@/lib/library-data";
import { BookCover, StarRating } from "@/components/books/BookCover";
import { Badge } from "@/components/ui/Badge";

interface BookCatalogCardProps {
  book: Book;
  index: number;
  onBorrow?: (book: Book) => void;
  borrowLoading?: boolean;
}

export function BookCatalogCard({ book, index, onBorrow, borrowLoading }: BookCatalogCardProps) {
  const details = enrichBook(book);
  const isAvailable = book.status === "available";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/books/${book.id}`} className="relative flex flex-col items-center bg-background px-4 pb-3 pt-5">
        <BookCover title={book.title} author={book.author} index={index} size="lg" />
        <div className="absolute right-3 top-3">
          <Badge variant={isAvailable ? "available" : "borrowed"}>
            {isAvailable ? "Available" : "Borrowed"}
          </Badge>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/books/${book.id}`}>
          <h3 className="line-clamp-2 font-semibold text-navy transition group-hover:text-accent">
            {book.title}
          </h3>
        </Link>
        <p className="mt-1 text-sm text-slate-500">{book.author}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
            {book.category}
          </span>
          <StarRating rating={details.rating} />
        </div>
        <div className="mt-4 flex gap-2">
          <Link
            href={`/books/${book.id}`}
            className="flex-1 rounded-lg bg-background py-2 text-center text-xs font-medium text-navy transition hover:bg-blue-50"
          >
            View Details
          </Link>
          {isAvailable && onBorrow && (
            <button
              type="button"
              onClick={() => onBorrow(book)}
              disabled={borrowLoading}
              className="flex-1 rounded-lg bg-navy py-2 text-xs font-medium text-white transition hover:bg-[#16304f] disabled:opacity-50"
            >
              {borrowLoading ? "..." : "Borrow"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
