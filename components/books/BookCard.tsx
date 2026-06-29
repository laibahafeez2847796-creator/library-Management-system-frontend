"use client";

import type { Book } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface BookCardProps {
  book: Book;
  onEdit: (book: Book) => void;
  onBorrow: (book: Book) => void;
  onDelete: (book: Book) => void;
  actionLoading?: string | null;
}

export function BookCard({ book, onEdit, onBorrow, onDelete, actionLoading }: BookCardProps) {
  const isAvailable = book.status === "available";

  return (
    <article className="group flex flex-col rounded-xl bg-card p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900">{book.title}</h3>
          <p className="mt-0.5 text-sm text-slate-500">{book.author}</p>
        </div>
        <Badge variant={isAvailable ? "available" : "borrowed"}>
          {isAvailable ? "Available" : "Borrowed"}
        </Badge>
      </div>

      <dl className="mb-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-400">Category</dt>
          <dd className="font-medium text-slate-700">{book.category}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-400">ISBN</dt>
          <dd className="font-mono text-xs text-slate-600">{book.isbn}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button
          variant="ghost"
          className="!px-2.5 !py-1.5 text-xs"
          onClick={() => onEdit(book)}
        >
          Edit
        </Button>
        {isAvailable && (
          <Button
            variant="secondary"
            className="!px-2.5 !py-1.5 text-xs"
            onClick={() => onBorrow(book)}
            loading={actionLoading === book.id}
          >
            Borrow
          </Button>
        )}
        <Button
          variant="ghost"
          className="!px-2.5 !py-1.5 text-xs !text-red-600 hover:!bg-red-50"
          onClick={() => onDelete(book)}
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
