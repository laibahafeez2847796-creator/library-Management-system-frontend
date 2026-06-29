"use client";

import { useState } from "react";
import type { Book } from "@/lib/types";

const palettes = [
  { from: "#1e40af", to: "#1e3a8a", accent: "#93c5fd" },
  { from: "#047857", to: "#065f46", accent: "#6ee7b7" },
  { from: "#b45309", to: "#92400e", accent: "#fcd34d" },
  { from: "#7c3aed", to: "#5b21b6", accent: "#c4b5fd" },
  { from: "#be123c", to: "#9f1239", accent: "#fda4af" },
  { from: "#0e7490", to: "#155e75", accent: "#67e8f9" },
];

const sizeMap = {
  sm: "h-[140px] w-[95px]",
  md: "h-[180px] w-[120px]",
  lg: "h-[220px] w-[150px]",
  xl: "h-[280px] w-[190px]",
  hero: "h-[320px] w-[220px] sm:h-[360px] sm:w-[250px]",
};

function cleanIsbn(isbn: string) {
  return isbn.replace(/[-\s]/g, "");
}

function coverUrl(isbn: string) {
  const id = cleanIsbn(isbn);
  return id ? `https://covers.openlibrary.org/b/isbn/${id}-L.jpg?default=false` : "";
}

interface BooksCoverImageProps {
  book: Pick<Book, "title" | "author" | "isbn">;
  index?: number;
  size?: keyof typeof sizeMap;
  className?: string;
}

export function BooksCoverImage({
  book,
  index = 0,
  size = "lg",
  className = "",
}: BooksCoverImageProps) {
  const [failed, setFailed] = useState(false);
  const palette = palettes[index % palettes.length];
  const url = coverUrl(book.isbn);
  const showImage = url && !failed;

  if (showImage) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg shadow-lg ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-[1.03] ${sizeMap[size]} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={`Cover of ${book.title}`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  const words = book.title.split(" ").slice(0, 3);
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg shadow-lg ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-[1.03] ${sizeMap[size]} ${className}`}
      style={{ background: `linear-gradient(160deg, ${palette.from}, ${palette.to})` }}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 20%, ${palette.accent}, transparent 55%)`,
        }}
      />
      <div className="absolute inset-x-3 top-3 h-0.5 rounded-full bg-white/25" />
      <div className="flex h-full flex-col items-center justify-center p-3 text-center">
        <span className="text-2xl font-bold text-white/90">{book.title.charAt(0)}</span>
        <p className="mt-2 line-clamp-4 text-[10px] font-semibold leading-tight text-white/85">
          {words.join(" ")}
        </p>
        {size === "hero" || size === "xl" ? (
          <p className="mt-2 text-[9px] text-white/60">{book.author}</p>
        ) : null}
      </div>
    </div>
  );
}

export function BooksStarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex text-amber-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < full ? "" : i === full && half ? "opacity-60" : "opacity-25"}>
            ★
          </span>
        ))}
      </div>
      <span className="text-sm font-semibold text-slate-700">{rating.toFixed(1)}</span>
    </div>
  );
}
