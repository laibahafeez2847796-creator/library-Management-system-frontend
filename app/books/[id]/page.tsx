"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { borrowBook, getBooks } from "@/lib/api";
import type { Book } from "@/lib/types";
import { enrichBook, getSimilarBooks } from "@/lib/library-data";
import { BookDetailsHero } from "@/components/books/BookDetailsHero";
import { ReadingPreview } from "@/components/books/ReadingPreview";
import { RelatedBooks } from "@/components/books/RelatedBooks";
import { BooksStarRating } from "@/components/books/BooksCoverImage";
import { LoadingSpinner } from "@/components/shared/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

export default function BookDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getBooks();
        if (!cancelled) setBooks(data);
      } catch {
        if (!cancelled) setAlert({ type: "error", message: "Failed to load book" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [id]);

  const book = books.find((b) => b.id === id);
  const details = book ? enrichBook(book) : null;

  const related = useMemo(() => {
    if (!book) return [];
    const similar = getSimilarBooks(book, books);
    const extras = books.filter((b) => b.id !== book.id && b.category === book.category);
    const merged = [...similar, ...extras];
    const seen = new Set<string>();
    return merged.filter((b) => {
      if (seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    }).slice(0, 6);
  }, [book, books]);

  async function handleBorrow() {
    if (!book) return;
    setBorrowing(true);
    try {
      await borrowBook(book.id);
      setAlert({ type: "success", message: "Book borrowed successfully!" });
      const data = await getBooks();
      setBooks(data);
    } catch (err) {
      setAlert({ type: "error", message: err instanceof Error ? err.message : "Failed to borrow" });
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) return <LoadingSpinner />;

  if (!book || !details) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-500">Book not found.</p>
        <Link href="/books" className="mt-4 inline-block text-accent hover:underline">← Back to Books</Link>
      </div>
    );
  }

  const isAvailable = book.status === "available";

  const metaItems = [
    { label: "Publisher", value: details.publisher },
    { label: "ISBN", value: book.isbn },
    { label: "Language", value: details.language },
    { label: "Total Pages", value: String(details.pages) },
    { label: "Published Year", value: String(details.publishedYear) },
    { label: "Category", value: book.category },
  ];

  return (
    <div className="space-y-8">
      <Link
        href="/books"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition hover:underline"
      >
        ← Back to Books
      </Link>

      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}

      <BookDetailsHero book={book} />

      {/* Details & actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold text-navy">About This Book</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">{details.description}</p>
          </section>

          <section className="rounded-2xl bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold text-navy">Book Information</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {metaItems.map(({ label, value }) => (
                <div key={label} className="rounded-xl bg-background p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
                  <dd className="mt-1 text-sm font-semibold text-navy">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Availability</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isAvailable ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"
                }`}
              >
                {isAvailable ? "Available" : "Borrowed"}
              </span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Rating</span>
              <BooksStarRating rating={details.rating} />
            </div>
            <p className="mt-1 text-right text-xs text-slate-400">{details.reviewCount} reviews</p>

            <div className="mt-6 space-y-3">
              {isAvailable && (
                <Button className="w-full" onClick={handleBorrow} loading={borrowing}>
                  📖 Borrow Book
                </Button>
              )}
              <Button
                variant={favorited ? "primary" : "secondary"}
                className="w-full"
                onClick={() => setFavorited(!favorited)}
              >
                {favorited ? "❤️ Added to Favorites" : "🤍 Add to Favorites"}
              </Button>
            </div>
          </div>
        </aside>
      </div>

      <ReadingPreview title={book.title} author={book.author} />

      <RelatedBooks books={related.length >= 4 ? related : books} currentId={book.id} />
    </div>
  );
}
