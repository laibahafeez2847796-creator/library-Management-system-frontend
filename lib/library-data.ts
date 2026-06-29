import type { Book, Member } from "./types";
import { getDueDate, getJoinDate, getRating, hash, formatDate } from "./dashboard";

export interface BookDetails extends Book {
  publisher: string;
  language: string;
  pages: number;
  publishedYear: number;
  description: string;
  rating: number;
  reviewCount: number;
}

export interface AuthorInfo {
  id: string;
  name: string;
  bio: string;
  nationality: string;
  bookCount: number;
  books: Book[];
}

export interface PublisherInfo {
  id: string;
  name: string;
  country: string;
  email: string;
  phone: string;
  website: string;
  bookCount: number;
  books: Book[];
}

export interface CategoryInfo {
  id: string;
  name: string;
  count: number;
  icon: string;
  description: string;
  status: "active" | "inactive";
}

export interface TransactionRecord {
  id: string;
  transactionId: string;
  type: "borrow" | "return";
  bookTitle: string;
  memberName: string;
  borrowDate: string;
  returnDate: string | null;
  fineAmount: number;
  paymentStatus: "paid" | "pending" | "waived";
  status: "completed" | "active" | "overdue";
}

export interface FineRecord {
  id: string;
  memberName: string;
  bookTitle: string;
  amount: number;
  dueDate: string;
  status: "paid" | "pending" | "overdue";
}

export interface ReviewRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  memberName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  datetime: string;
  icon: string;
  read: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  department: string;
  status: "active" | "inactive";
}

export interface ResourceItem {
  id: string;
  title: string;
  type: "PDF" | "E-book" | "Study Material" | "User Guide";
  size: string;
  icon: string;
  category: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  date: string;
  status: "published" | "draft";
  bannerGradient: string;
}

export interface DigitalResource {
  id: string;
  title: string;
  author: string;
  format: "E-book" | "Audiobook" | "Journal" | "Magazine";
  size: string;
  isbn: string;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: "borrowed" | "returned" | "overdue";
}

export interface ReservationRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  reservationDate: string;
  expiryDate: string;
  status: "active" | "expired" | "cancelled";
}

export interface FineHistoryRecord {
  id: string;
  memberName: string;
  bookTitle: string;
  amount: number;
  paidDate: string;
  status: "paid";
}

export interface ActivityLogRecord {
  id: string;
  userName: string;
  activity: string;
  module: string;
  datetime: string;
}

const PUBLISHERS = [
  "Penguin Random House",
  "HarperCollins",
  "Simon & Schuster",
  "Macmillan",
  "Oxford Press",
  "Cambridge Press",
];

const COUNTRIES = ["USA", "UK", "Canada", "Australia", "India", "Germany"];
const LANGUAGES = ["English", "Spanish", "French", "German", "Hindi"];

const NATIONALITIES = ["American", "British", "Canadian", "Indian", "Australian", "French", "German", "Japanese"];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Fiction: "Imaginative narratives, novels, and literary fiction.",
  "Non-Fiction": "Factual works covering real-world topics and events.",
  Science: "Scientific discoveries, research, and popular science.",
  History: "Historical accounts, biographies, and world events.",
  Biography: "Life stories of notable figures and personalities.",
  Technology: "Computing, engineering, and digital innovation.",
  "Self Help": "Personal growth, productivity, and wellness.",
  Fantasy: "Magical worlds, epic adventures, and mythical tales.",
  Mystery: "Thrillers, detective stories, and suspense.",
  Romance: "Love stories and relationship-focused narratives.",
};
const CATEGORY_ICONS: Record<string, string> = {
  Fiction: "📖",
  "Non-Fiction": "📘",
  Science: "🔬",
  History: "🏛️",
  Biography: "👤",
  Technology: "💻",
  "Self Help": "🌱",
  Fantasy: "🐉",
  Mystery: "🔍",
  Romance: "💕",
};

export function enrichBook(book: Book): BookDetails {
  const h = hash(book.id);
  return {
    ...book,
    publisher: PUBLISHERS[h % PUBLISHERS.length],
    language: LANGUAGES[h % LANGUAGES.length],
    pages: 180 + (h % 420),
    publishedYear: 1995 + (h % 29),
    rating: getRating(book),
    reviewCount: 12 + (h % 180),
    description: `"${book.title}" by ${book.author} is a compelling ${book.category.toLowerCase()} work that has captivated readers worldwide. This edition features carefully curated content ideal for library collections, offering insightful perspectives and engaging storytelling that makes it a valuable addition to any reading list.`,
  };
}

export function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] ?? "📚";
}

const CANONICAL_CATEGORY_NAMES: Record<string, string> = {
  "self-help": "Self Help",
  "non-fiction": "Non-Fiction",
};

export function categorySlug(name: string): string {
  return name.toLowerCase().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}

function canonicalCategoryName(name: string): string {
  const slug = categorySlug(name);
  return CANONICAL_CATEGORY_NAMES[slug] ?? name;
}

export function buildCategories(books: Book[]): CategoryInfo[] {
  const map = new Map<string, { name: string; count: number }>();
  for (const b of books) {
    const slug = categorySlug(b.category);
    const existing = map.get(slug);
    if (existing) {
      existing.count++;
      if (CANONICAL_CATEGORY_NAMES[slug]) {
        existing.name = CANONICAL_CATEGORY_NAMES[slug];
      }
    } else {
      map.set(slug, { name: canonicalCategoryName(b.category), count: 1 });
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([slug, { name, count }], i) => ({
      id: slug,
      name,
      count,
      icon: getCategoryIcon(name),
      description: CATEGORY_DESCRIPTIONS[name] ?? `Books and resources in the ${name} category.`,
      status: (i % 7 === 0 ? "inactive" : "active") as "active" | "inactive",
    }));
}

export function buildAuthors(books: Book[]): AuthorInfo[] {
  const map = new Map<string, Book[]>();
  for (const b of books) {
    const list = map.get(b.author) ?? [];
    list.push(b);
    map.set(b.author, list);
  }
  return Array.from(map.entries()).map(([name, authorBooks], i) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    bookCount: authorBooks.length,
    books: authorBooks,
    nationality: NATIONALITIES[i % NATIONALITIES.length],
    bio: `${name} is an acclaimed ${NATIONALITIES[i % NATIONALITIES.length].toLowerCase()} author with ${authorBooks.length} work${authorBooks.length > 1 ? "s" : ""} in our collection, spanning ${[...new Set(authorBooks.map((b) => b.category))].join(", ")}.`,
  }));
}

export function buildPublishers(books: Book[]): PublisherInfo[] {
  const map = new Map<string, Book[]>();
  for (const b of books) {
    const pub = enrichBook(b).publisher;
    const list = map.get(pub) ?? [];
    list.push(b);
    map.set(pub, list);
  }
  return Array.from(map.entries()).map(([name, pubBooks], i) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    country: COUNTRIES[i % COUNTRIES.length],
    email: `contact@${name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12)}.com`,
    phone: `+1 (555) ${String(100 + i).padStart(3, "0")}-${String(2000 + i * 11).slice(-4)}`,
    website: `https://www.${name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10)}.com`,
    bookCount: pubBooks.length,
    books: pubBooks,
  }));
}

export function getSimilarBooks(book: Book, allBooks: Book[]): Book[] {
  return allBooks
    .filter((b) => b.id !== book.id && b.category === book.category)
    .slice(0, 4);
}

export function buildTransactions(books: Book[], members: Member[]): TransactionRecord[] {
  const borrowed = books.filter((b) => b.status === "borrowed");
  const records: TransactionRecord[] = borrowed.map((book, i) => {
    const member = members[i % Math.max(members.length, 1)];
    const due = getDueDate(book);
    const overdue = due < new Date();
    const borrowDaysAgo = 7 + (hash(book.id) % 14);
    const borrowDate = new Date();
    borrowDate.setDate(borrowDate.getDate() - borrowDaysAgo);
    return {
      id: `tx-b-${book.id}`,
      transactionId: `TXN-${String(10000 + hash(book.id) % 90000)}`,
      type: "borrow" as const,
      bookTitle: book.title,
      memberName: member?.name ?? "Unknown",
      borrowDate: formatDate(borrowDate),
      returnDate: null,
      fineAmount: overdue ? 2.5 + (hash(book.id) % 8) * 0.5 : 0,
      paymentStatus: overdue ? "pending" as const : "paid" as const,
      status: overdue ? "overdue" : "active",
    };
  });
  const available = books.filter((b) => b.status === "available").slice(0, 5);
  available.forEach((book, i) => {
    const member = members[i % Math.max(members.length, 1)];
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() - (i + 1));
    const borrowDate = new Date(returnDate);
    borrowDate.setDate(borrowDate.getDate() - 14);
    records.push({
      id: `tx-r-${book.id}`,
      transactionId: `TXN-${String(20000 + hash(book.id) % 80000)}`,
      type: "return",
      bookTitle: book.title,
      memberName: member?.name ?? "Unknown",
      borrowDate: formatDate(borrowDate),
      returnDate: formatDate(returnDate),
      fineAmount: hash(book.id) % 3 === 0 ? 1.5 : 0,
      paymentStatus: hash(book.id) % 3 === 0 ? "paid" : "waived",
      status: "completed",
    });
  });
  return records;
}

export function buildFines(books: Book[], members: Member[]): FineRecord[] {
  const overdue = books.filter((b) => b.status === "borrowed").filter((b) => getDueDate(b) < new Date());
  return overdue.map((book, i) => ({
    id: `fine-${book.id}`,
    memberName: members[i % Math.max(members.length, 1)]?.name ?? "Unknown",
    bookTitle: book.title,
    amount: 2.5 + (hash(book.id) % 8) * 0.5,
    dueDate: formatDate(getDueDate(book)),
    status: "overdue" as const,
  }));
}

export function buildReviews(books: Book[], members: Member[]): ReviewRecord[] {
  return books.slice(0, 12).map((book, i) => ({
    id: `rev-${book.id}`,
    bookId: book.id,
    bookTitle: book.title,
    memberName: members[i % Math.max(members.length, 1)]?.name ?? "Anonymous",
    rating: getRating(book),
    comment: `A wonderful read! "${book.title}" exceeded my expectations. Highly recommended for fans of ${book.category.toLowerCase()}.`,
    date: formatDate(getJoinDate(members[i % Math.max(members.length, 1)] ?? { id: book.id, name: "", email: "", phone: "", membership_type: "standard" })),
  }));
}

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  { id: "1", title: "Book Due Reminder", message: "3 books are due for return this week.", time: "2 hours ago", datetime: "Jun 29, 2024 10:30 AM", icon: "📅", read: false },
  { id: "2", title: "New Member Registered", message: "A new premium member joined the library.", time: "5 hours ago", datetime: "Jun 29, 2024 7:15 AM", icon: "👥", read: false },
  { id: "3", title: "Overdue Notice", message: "2 books are overdue. Fines may apply.", time: "1 day ago", datetime: "Jun 28, 2024 3:00 PM", icon: "⏰", read: true },
  { id: "4", title: "New Books Added", message: "5 new titles added to the Fiction section.", time: "2 days ago", datetime: "Jun 27, 2024 9:00 AM", icon: "📚", read: true },
  { id: "5", title: "System Maintenance", message: "Scheduled maintenance tonight from 11 PM to 1 AM.", time: "3 days ago", datetime: "Jun 26, 2024 2:00 PM", icon: "🔧", read: true },
];

export const MOCK_STAFF: StaffMember[] = [
  { id: "1", name: "Sarah Johnson", role: "Head Librarian", email: "sarah@library.com", phone: "555-0101", department: "Administration", status: "active" },
  { id: "2", name: "Michael Chen", role: "Assistant Librarian", email: "michael@library.com", phone: "555-0102", department: "Circulation", status: "active" },
  { id: "3", name: "Emily Davis", role: "Catalog Manager", email: "emily@library.com", phone: "555-0103", department: "Cataloging", status: "active" },
  { id: "4", name: "James Wilson", role: "Front Desk", email: "james@library.com", phone: "555-0104", department: "Member Services", status: "active" },
  { id: "5", name: "Lisa Park", role: "Digital Archivist", email: "lisa@library.com", phone: "555-0105", department: "Digital Library", status: "inactive" },
];

export const MOCK_RESOURCES: ResourceItem[] = [
  { id: "1", title: "Library Membership Guide", type: "User Guide", size: "2.4 MB", icon: "📋", category: "Guides" },
  { id: "2", title: "Borrowing Policy 2024", type: "PDF", size: "1.1 MB", icon: "📄", category: "Policies" },
  { id: "3", title: "Introduction to Research Methods", type: "Study Material", size: "3.8 MB", icon: "📁", category: "Study" },
  { id: "4", title: "Digital Resources Manual", type: "E-book", size: "4.2 MB", icon: "📖", category: "Digital" },
  { id: "5", title: "Citation Style Handbook", type: "PDF", size: "890 KB", icon: "📄", category: "Study" },
  { id: "6", title: "New Member Orientation", type: "User Guide", size: "1.6 MB", icon: "📋", category: "Guides" },
];

export const MOCK_ANNOUNCEMENTS: AnnouncementItem[] = [
  { id: "1", title: "Extended Hours This Week", content: "The library will remain open until 9 PM Monday through Friday.", date: "Jun 28, 2024", status: "published", bannerGradient: "from-[#1e3a5f] to-[#3b82f6]" },
  { id: "2", title: "Summer Reading Program", content: "Join our summer reading challenge and win exciting prizes!", date: "Jun 25, 2024", status: "published", bannerGradient: "from-[#6366f1] to-[#8b5cf6]" },
  { id: "3", title: "New Digital Collection", content: "500+ e-books now available in the Digital Library section.", date: "Jun 20, 2024", status: "published", bannerGradient: "from-[#0ea5e9] to-[#06b6d4]" },
  { id: "4", title: "Holiday Closure Notice", content: "The library will be closed on July 4th for Independence Day.", date: "Jun 15, 2024", status: "draft", bannerGradient: "from-[#f59e0b] to-[#fbbf24]" },
];

export const MOCK_FINE_HISTORY: FineHistoryRecord[] = [
  { id: "fh-1", memberName: "John Smith", bookTitle: "The Great Gatsby", amount: 3.5, paidDate: "Jun 20, 2024", status: "paid" },
  { id: "fh-2", memberName: "Emma Wilson", bookTitle: "1984", amount: 2.0, paidDate: "Jun 15, 2024", status: "paid" },
  { id: "fh-3", memberName: "Michael Brown", bookTitle: "To Kill a Mockingbird", amount: 5.0, paidDate: "Jun 10, 2024", status: "paid" },
];

export function buildDigitalLibrary(books: Book[]): DigitalResource[] {
  const formats: DigitalResource["format"][] = ["E-book", "Audiobook", "Journal", "Magazine"];
  return books.map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    format: formats[hash(b.id) % formats.length],
    size: `${(1 + (hash(b.id) % 12)).toFixed(1)} MB`,
    isbn: b.isbn,
  }));
}

export function buildBorrowRecords(books: Book[], members: Member[]): BorrowRecord[] {
  const borrowed = books.filter((b) => b.status === "borrowed");
  const records: BorrowRecord[] = borrowed.map((book, i) => {
    const member = members[i % Math.max(members.length, 1)];
    const due = getDueDate(book);
    const overdue = due < new Date();
    const borrowDaysAgo = 7 + (hash(book.id) % 14);
    const borrowDate = new Date();
    borrowDate.setDate(borrowDate.getDate() - borrowDaysAgo);
    return {
      id: `br-${book.id}`,
      bookId: book.id,
      bookTitle: book.title,
      memberId: member?.id ?? "",
      memberName: member?.name ?? "Unknown",
      borrowDate: formatDate(borrowDate),
      dueDate: formatDate(due),
      returnDate: null,
      status: overdue ? "overdue" : "borrowed",
    };
  });
  const returned = books.filter((b) => b.status === "available").slice(0, 4);
  returned.forEach((book, i) => {
    const member = members[i % Math.max(members.length, 1)];
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() - (i + 2));
    const borrowDate = new Date(returnDate);
    borrowDate.setDate(borrowDate.getDate() - 14);
    const due = new Date(borrowDate);
    due.setDate(due.getDate() + 14);
    records.push({
      id: `br-ret-${book.id}`,
      bookId: book.id,
      bookTitle: book.title,
      memberId: member?.id ?? "",
      memberName: member?.name ?? "Unknown",
      borrowDate: formatDate(borrowDate),
      dueDate: formatDate(due),
      returnDate: formatDate(returnDate),
      status: "returned",
    });
  });
  return records;
}

export function buildReservations(books: Book[], members: Member[]): ReservationRecord[] {
  const reserved = books.filter((b) => b.status === "available" && hash(b.id + "res") % 4 === 0);
  return reserved.map((book, i) => {
    const member = members[i % Math.max(members.length, 1)];
    const resDate = new Date();
    resDate.setDate(resDate.getDate() - (hash(book.id) % 5));
    const expiry = new Date(resDate);
    expiry.setDate(expiry.getDate() + 7);
    const expired = expiry < new Date();
    return {
      id: `res-${book.id}`,
      bookId: book.id,
      bookTitle: book.title,
      memberId: member?.id ?? "",
      memberName: member?.name ?? "Unknown",
      reservationDate: formatDate(resDate),
      expiryDate: formatDate(expiry),
      status: expired ? "expired" : "active",
    };
  });
}

export function buildActivityLogs(books: Book[], members: Member[]): ActivityLogRecord[] {
  const activities = [
    { activity: "Added new book to catalog", module: "Books" },
    { activity: "Updated member profile", module: "Members" },
    { activity: "Processed book return", module: "Borrow & Return" },
    { activity: "Created reservation", module: "Reservations" },
    { activity: "Sent overdue notification", module: "Notifications" },
    { activity: "Published announcement", module: "Announcements" },
    { activity: "Exported transaction report", module: "Reports" },
    { activity: "Logged in to system", module: "Authentication" },
  ];
  const users = ["Sarah Johnson", "Michael Chen", "Admin", ...members.slice(0, 3).map((m) => m.name)];
  return activities.map((a, i) => {
    const d = new Date();
    d.setHours(d.getHours() - i * 3);
    return {
      id: `log-${i}`,
      userName: users[i % users.length],
      activity: a.activity,
      module: a.module,
      datetime: d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }),
    };
  });
}

export function getMemberBorrowedCount(member: Member, books: Book[]): number {
  return books.filter((b) => b.status === "borrowed" && hash(b.id + member.id) % 3 === 0).length +
    (hash(member.id) % 2);
}

export function getMemberStatus(member: Member): "active" | "inactive" {
  return hash(member.id) % 9 === 0 ? "inactive" : "active";
}

export function getMemberBorrowHistory(member: Member, books: Book[]): Book[] {
  const count = 2 + (hash(member.id) % 4);
  return books.filter((b) => b.status === "borrowed" || hash(b.id + member.id) % 3 === 0).slice(0, count);
}

export { formatDate, getDueDate, getJoinDate, getRating, hash };
