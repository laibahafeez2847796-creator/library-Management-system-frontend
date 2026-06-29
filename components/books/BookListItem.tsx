"use client";

import Link from "next/link";
import type { Book } from "@/lib/types";
import { enrichBook } from "@/lib/library-data";
import { BookCover, StarRating } from "@/components/books/BookCover";
import { Badge } from "@/components/ui/Badge";

interface BookListItemProps {
  book: Book;
  index: number;
}

export function BookListItem({ book, index }: BookListItemProps) {
  const details = enrichBook(book);
  return (
    <Link
      href={`/books/${book.id}`}
      className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <BookCover title={book.title} index={index} size="md" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-navy">{book.title}</h3>
        <p className="text-sm text-slate-500">{book.author}</p>
        <p className="mt-0.5 text-xs text-slate-400">{book.category} · ISBN {book.isbn}</p>
      </div>
      <StarRating rating={details.rating} />
      <Badge variant={book.status === "available" ? "available" : "borrowed"}>
        {book.status === "available" ? "Available" : "Borrowed"}
      </Badge>
    </Link>
  );
}
