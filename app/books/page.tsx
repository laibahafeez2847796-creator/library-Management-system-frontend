"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createBook, deleteBook, getBooks, updateBook } from "@/lib/api";
import type { Book, CreateBookInput } from "@/lib/types";
import { BooksPageCard } from "@/components/books/BooksPageCard";
import { BooksToolbar } from "@/components/books/BooksToolbar";
import { BookForm } from "@/components/books/BookForm";
import { LoadingSpinner, EmptyState } from "@/components/shared/PageHeader";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadBooks = useCallback(async () => {
    try {
      const data = await getBooks();
      setBooks(data);
    } catch (err) {
      setAlert({ type: "error", message: err instanceof Error ? err.message : "Failed to load books" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchBooks() {
      try {
        const data = await getBooks();
        if (!cancelled) setBooks(data);
      } catch (err) {
        if (!cancelled) setAlert({ type: "error", message: err instanceof Error ? err.message : "Failed to load books" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchBooks();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(
    () => [...new Set(books.map((b) => b.category))].sort(),
    [books]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return books.filter((b) => {
      const matchSearch = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
      const matchCat = !category || b.category === category;
      return matchSearch && matchCat;
    });
  }, [books, search, category]);

  async function handleCreate(data: CreateBookInput) {
    await createBook(data);
    setShowCreateModal(false);
    setAlert({ type: "success", message: "Book created successfully" });
    await loadBooks();
  }

  async function handleUpdate(data: CreateBookInput) {
    if (!editingBook) return;
    await updateBook(editingBook.id, data);
    setEditingBook(null);
    setAlert({ type: "success", message: "Book updated successfully" });
    await loadBooks();
  }

  async function handleDelete() {
    if (!deletingBook) return;
    setDeleteLoading(true);
    try {
      await deleteBook(deletingBook.id);
      setDeletingBook(null);
      setAlert({ type: "success", message: "Book deleted" });
      await loadBooks();
    } catch (err) {
      setAlert({ type: "error", message: err instanceof Error ? err.message : "Failed to delete" });
    } finally {
      setDeleteLoading(false);
    }
  }

  const availableCount = filtered.filter((b) => b.status === "available").length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-navy sm:text-3xl">
            <span className="text-3xl">📚</span> Digital Library
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500">
            Explore our collection of {books.length} books. {availableCount > 0 && `${availableCount} available now.`}
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>+ Add Book</Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}

      <BooksToolbar
        search={search}
        onSearchChange={setSearch}
        category={category}
        categories={categories}
        onCategoryChange={setCategory}
        total={books.length}
        showing={filtered.length}
      />

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          message={search || category ? "No books match your filters." : "No books yet. Add your first book!"}
          emoji="📚"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((book, i) => (
            <BooksPageCard key={book.id} book={book} index={i} />
          ))}
        </div>
      )}

      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add New Book">
        <BookForm onSubmit={handleCreate} onCancel={() => setShowCreateModal(false)} />
      </Modal>
      <Modal open={!!editingBook} onClose={() => setEditingBook(null)} title="Edit Book">
        {editingBook && <BookForm initial={editingBook} onSubmit={handleUpdate} onCancel={() => setEditingBook(null)} />}
      </Modal>
      <ConfirmDialog
        open={!!deletingBook}
        title="Delete Book"
        message={`Delete "${deletingBook?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingBook(null)}
        loading={deleteLoading}
      />
    </div>
  );
}
