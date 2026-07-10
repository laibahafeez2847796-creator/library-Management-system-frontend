import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";
import type { Book, CreateBookInput, Member, CreateMemberInput, UpdateBookInput, UpdateMemberInput } from "./types";

const DATA_DIR = join(process.cwd(), "data");
const BOOKS_FILE = join(DATA_DIR, "books.json");
const MEMBERS_FILE = join(DATA_DIR, "members.json");

function readJson<T>(file: string): T[] {
  if (!existsSync(file)) return [];
  return JSON.parse(readFileSync(file, "utf-8")) as T[];
}

function writeJson<T>(file: string, data: T[]) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

export function loadBooks(): Book[] {
  return readJson<Book>(BOOKS_FILE);
}

export function loadMembers(): Member[] {
  return readJson<Member>(MEMBERS_FILE);
}

export function searchBooksLocal(params: { title?: string; author?: string; category?: string }): Book[] {
  let results = loadBooks();
  if (params.title) {
    const q = params.title.toLowerCase();
    results = results.filter((b) => b.title.toLowerCase().includes(q));
  }
  if (params.author) {
    const q = params.author.toLowerCase();
    results = results.filter((b) => b.author.toLowerCase().includes(q));
  }
  if (params.category) {
    const q = params.category.toLowerCase();
    results = results.filter((b) => b.category.toLowerCase().includes(q));
  }
  return results;
}

export function createBookLocal(data: CreateBookInput): Book {
  const books = loadBooks();
  const book: Book = {
    id: randomUUID(),
    title: data.title,
    author: data.author,
    category: data.category,
    isbn: data.isbn,
    status: data.status ?? "available",
  };
  books.push(book);
  writeJson(BOOKS_FILE, books);
  return book;
}

export function updateBookLocal(id: string, data: UpdateBookInput): Book | null {
  const books = loadBooks();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  books[idx] = { ...books[idx], ...data };
  writeJson(BOOKS_FILE, books);
  return books[idx];
}

export function borrowBookLocal(id: string): { error?: string; book?: Book } {
  const books = loadBooks();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return { error: "Book not found" };
  if (books[idx].status === "borrowed") return { error: "Book is already borrowed" };
  if (books[idx].status !== "available") return { error: "Book is not available for borrowing" };
  books[idx] = { ...books[idx], status: "borrowed" };
  writeJson(BOOKS_FILE, books);
  return { book: books[idx] };
}

export function deleteBookLocal(id: string): boolean {
  const books = loadBooks();
  const filtered = books.filter((b) => b.id !== id);
  if (filtered.length === books.length) return false;
  writeJson(BOOKS_FILE, filtered);
  return true;
}

export function createMemberLocal(data: CreateMemberInput): Member {
  const members = loadMembers();
  const member: Member = { id: randomUUID(), ...data };
  members.push(member);
  writeJson(MEMBERS_FILE, members);
  return member;
}

export function updateMemberLocal(id: string, data: UpdateMemberInput): Member | null {
  const members = loadMembers();
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  members[idx] = { ...members[idx], ...data };
  writeJson(MEMBERS_FILE, members);
  return members[idx];
}

export function deleteMemberLocal(id: string): boolean {
  const members = loadMembers();
  const filtered = members.filter((m) => m.id !== id);
  if (filtered.length === members.length) return false;
  writeJson(MEMBERS_FILE, filtered);
  return true;
}
