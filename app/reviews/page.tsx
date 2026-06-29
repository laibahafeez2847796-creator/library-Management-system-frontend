"use client";

import { useEffect, useMemo, useState } from "react";
import { getBooks, getMembers } from "@/lib/api";
import { buildReviews, type ReviewRecord } from "@/lib/library-data";
import { PageHeader, LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { PageToolbar } from "@/components/shared/PageToolbar";
import { BookCover } from "@/components/books/BookCover";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Alert } from "@/components/ui/Alert";
import { IconButton } from "@/components/shared/DataTable";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < Math.round(rating) ? "text-amber-400" : "text-slate-200"}>★</span>
      ))}
      <span className="ml-1 text-sm font-medium text-slate-600">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [books, setBooks] = useState<Awaited<ReturnType<typeof getBooks>>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<ReviewRecord | null>(null);
  const [deleting, setDeleting] = useState<ReviewRecord | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({ bookTitle: "", memberName: "", rating: "5", comment: "" });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBooks(), getMembers()])
      .then(([b, m]) => {
        if (!cancelled) { setBooks(b); setReviews(buildReviews(b, m)); }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() =>
    reviews.filter((r) =>
      r.bookTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.memberName.toLowerCase().includes(search.toLowerCase())
    ), [reviews, search]);

  function handleSave() {
    if (editing) {
      setReviews((prev) => prev.map((r) => r.id === editing.id ? { ...r, ...form, rating: parseFloat(form.rating) } : r));
      setEditing(null);
      setAlert({ type: "success", message: "Review updated" });
    } else {
      setReviews((prev) => [...prev, {
        id: `rev-new-${Date.now()}`,
        bookId: books[0]?.id ?? "",
        bookTitle: form.bookTitle,
        memberName: form.memberName,
        rating: parseFloat(form.rating),
        comment: form.comment,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      }]);
      setShowAdd(false);
      setAlert({ type: "success", message: "Review added" });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader emoji="⭐" title="Reviews" description="Book reviews and ratings from library members." action={<Button onClick={() => { setForm({ bookTitle: "", memberName: "", rating: "5", comment: "" }); setShowAdd(true); }}>+ Add Review</Button>} />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}
      <PageToolbar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search reviews…" />
      {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
        <EmptyState message="No reviews yet." emoji="⭐" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((review) => {
            const book = books.find((b) => b.id === review.bookId);
            return (
              <article key={review.id} className="group relative rounded-xl bg-card p-5 shadow-sm transition hover:shadow-md">
                <div className="absolute right-4 top-4 flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <IconButton label="Edit" onClick={() => { setForm({ bookTitle: review.bookTitle, memberName: review.memberName, rating: String(review.rating), comment: review.comment }); setEditing(review); }} />
                  <IconButton label="Delete" variant="danger" onClick={() => setDeleting(review)} />
                </div>
                <div className="flex gap-4">
                  {book ? <BookCover title={book.title} author={book.author} size="md" className="shrink-0" /> : <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg bg-background text-2xl">📖</div>}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-navy">{review.bookTitle}</h3>
                    <p className="text-sm text-slate-500">by {review.memberName}</p>
                    <div className="mt-2"><StarRating rating={review.rating} /></div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                    <p className="mt-2 text-xs text-slate-400">{review.date}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal open={showAdd || !!editing} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? "Edit Review" : "Add Review"}>
        <div className="space-y-4">
          <Input label="Book Title" value={form.bookTitle} onChange={(e) => setForm({ ...form, bookTitle: e.target.value })} />
          <Input label="Reviewer Name" value={form.memberName} onChange={(e) => setForm({ ...form, memberName: e.target.value })} />
          <Select label="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} options={["5", "4", "3", "2", "1"].map((v) => ({ value: v, label: `${v} Stars` }))} />
          <Input label="Review Text" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => { setShowAdd(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? "Save" : "Add Review"}</Button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleting} title="Delete Review" message="Delete this review?" onConfirm={() => { setReviews((p) => p.filter((r) => r.id !== deleting?.id)); setDeleting(null); setAlert({ type: "success", message: "Review deleted" }); }} onCancel={() => setDeleting(null)} />
    </div>
  );
}
