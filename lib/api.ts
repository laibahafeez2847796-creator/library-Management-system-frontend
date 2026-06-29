import type {
  ApiError,
  Book,
  CreateBookInput,
  CreateMemberInput,
  Member,
  SearchBooksParams,
  UpdateBookInput,
  UpdateMemberInput,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "/api/backend";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Make sure the backend is running (uv run python run.py on port 9001)."
    );
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as ApiError;
      if (typeof body.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body.detail)) {
        message = body.detail.map((e) => e.msg).join(", ");
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

// Books

export function getBooks(): Promise<Book[]> {
  return request<Book[]>("/get_books");
}

export function searchBooks(params: SearchBooksParams): Promise<Book[]> {
  const query = new URLSearchParams();
  if (params.title) query.set("title", params.title);
  if (params.author) query.set("author", params.author);
  if (params.category) query.set("category", params.category);
  const qs = query.toString();
  return request<Book[]>(`/search_books${qs ? `?${qs}` : ""}`);
}

export function createBook(data: CreateBookInput): Promise<Book> {
  return request<Book>("/create_book", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateBook(
  bookId: string,
  data: UpdateBookInput
): Promise<Book> {
  return request<Book>(`/update_book/${bookId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function borrowBook(bookId: string): Promise<Book> {
  return request<Book>(`/borrow_book/${bookId}`, { method: "PUT" });
}

export function deleteBook(bookId: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/delete_book/${bookId}`, {
    method: "DELETE",
  });
}

// Members

export function getMembers(): Promise<Member[]> {
  return request<Member[]>("/get_members");
}

export function createMember(data: CreateMemberInput): Promise<Member> {
  return request<Member>("/create_member", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateMember(
  memberId: string,
  data: UpdateMemberInput
): Promise<Member> {
  return request<Member>(`/update_member/${memberId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteMember(memberId: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/delete_member/${memberId}`, {
    method: "DELETE",
  });
}
