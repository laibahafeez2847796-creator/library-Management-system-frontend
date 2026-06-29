"use client";

import { useState, type FormEvent } from "react";
import type { Book, BookStatus, CreateBookInput } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

interface BookFormProps {
  initial?: Book;
  onSubmit: (data: CreateBookInput) => Promise<void>;
  onCancel: () => void;
}

const statusOptions = [
  { value: "available", label: "Available" },
  { value: "borrowed", label: "Borrowed" },
];

export function BookForm({ initial, onSubmit, onCancel }: BookFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [isbn, setIsbn] = useState(initial?.isbn ?? "");
  const [status, setStatus] = useState<BookStatus>(initial?.status ?? "available");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({ title, author, category, isbn, status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <Input label="Author" value={author} onChange={(e) => setAuthor(e.target.value)} required />
      <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} required />
      <Input label="ISBN" value={isbn} onChange={(e) => setIsbn(e.target.value)} required />
      <Select
        label="Status"
        value={status}
        onChange={(e) => setStatus(e.target.value as BookStatus)}
        options={statusOptions}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {initial ? "Save Changes" : "Add Book"}
        </Button>
      </div>
    </form>
  );
}
