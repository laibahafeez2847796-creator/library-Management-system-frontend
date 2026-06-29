import type { Book, Member } from "./types";

export function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function getBorrowCount(book: Book): number {
  return (hash(book.id) % 40) + 6;
}

export function getRating(book: Book): number {
  return Math.round((3.6 + (hash(book.id + "rating") % 13) / 10) * 10) / 10;
}

export function getDueDate(book: Book): Date {
  const offset = (hash(book.id + "due") % 14) - 5;
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getJoinDate(member: Member): Date {
  const daysAgo = hash(member.id) % 28;
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isReserved(book: Book): boolean {
  return book.status === "available" && hash(book.id + "res") % 8 === 0;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function daysUntil(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export interface BorrowedBookMeta {
  book: Book;
  member: Member;
  dueDate: Date;
  daysUntilDue: number;
  isOverdue: boolean;
}

export function buildBorrowedMeta(books: Book[], members: Member[]): BorrowedBookMeta[] {
  const borrowed = books.filter((b) => b.status === "borrowed");
  return borrowed.map((book, i) => {
    const dueDate = getDueDate(book);
    const daysUntilDue = daysUntil(dueDate);
    const member = members.length > 0 ? members[i % members.length] : ({
      id: "unknown",
      name: "Unknown Member",
      email: "",
      phone: "",
      membership_type: "standard",
    } as Member);
    return {
      book,
      member,
      dueDate,
      daysUntilDue,
      isOverdue: daysUntilDue < 0,
    };
  });
}

export interface ActivityItem {
  id: string;
  type: "borrowed" | "returned" | "added" | "member";
  message: string;
  time: string;
  emoji: string;
}

export function buildRecentActivity(
  books: Book[],
  members: Member[],
  borrowedMeta: BorrowedBookMeta[]
): ActivityItem[] {
  const activities: ActivityItem[] = [];

  borrowedMeta.slice(0, 3).forEach((m) => {
    activities.push({
      id: `borrow-${m.book.id}`,
      type: "borrowed",
      message: `${m.member.name} borrowed "${m.book.title}"`,
      time: "Recently",
      emoji: "📖",
    });
  });

  [...books].reverse().slice(0, 2).forEach((book) => {
    activities.push({
      id: `add-${book.id}`,
      type: "added",
      message: `New book added: "${book.title}"`,
      time: "Recently",
      emoji: "📚",
    });
  });

  [...members].reverse().slice(0, 2).forEach((member) => {
    activities.push({
      id: `member-${member.id}`,
      type: "member",
      message: `${member.name} joined the library`,
      time: formatDate(getJoinDate(member)),
      emoji: "👥",
    });
  });

  if (borrowedMeta.length > 0) {
    activities.push({
      id: `return-${borrowedMeta[0].book.id}`,
      type: "returned",
      message: `"${borrowedMeta[0].book.title}" was returned`,
      time: "Recently",
      emoji: "🔄",
    });
  }

  return activities.slice(0, 8);
}

export function buildMonthlyBorrowStats(borrowedCount: number): { month: string; count: number }[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const result: { month: string; count: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = months[d.getMonth()];
    const base = Math.max(1, Math.floor(borrowedCount * 0.6));
    const variance = (hash(`${d.getMonth()}-${d.getFullYear()}`) % base) + 1;
    result.push({
      month: label,
      count: i === 0 ? borrowedCount || variance : variance,
    });
  }

  return result;
}

export function buildTopCategories(books: Book[]) {
  const counts = new Map<string, number>();
  for (const book of books) {
    const cat = book.category || "Other";
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));
}
