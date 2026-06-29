"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { SearchBooksParams } from "@/lib/types";

interface BookSearchBarProps {
  onSearch: (params: SearchBooksParams) => void;
  onClear: () => void;
  loading?: boolean;
}

export function BookSearchBar({ onSearch, onClear, loading }: BookSearchBarProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch({
      ...(title && { title }),
      ...(author && { author }),
      ...(category && { category }),
    });
  }

  function handleClear() {
    setTitle("");
    setAuthor("");
    setCategory("");
    onClear();
  }

  const hasFilters = title || author || category;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-card p-4 shadow-sm"
    >
      <p className="mb-3 text-sm font-medium text-slate-700">Search books</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Partial match..."
        />
        <Input
          label="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Partial match..."
        />
        <Input
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Partial match..."
        />
      </div>
      <div className="mt-4 flex gap-2">
        <Button type="submit" loading={loading}>
          Search
        </Button>
        {hasFilters && (
          <Button type="button" variant="secondary" onClick={handleClear}>
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
