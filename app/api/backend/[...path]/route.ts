import { NextRequest, NextResponse } from "next/server";
import {
  loadBooks,
  loadMembers,
  searchBooksLocal,
  createBookLocal,
  updateBookLocal,
  borrowBookLocal,
  deleteBookLocal,
  createMemberLocal,
  updateMemberLocal,
  deleteMemberLocal,
} from "@/lib/local-store";
import { localLogin, localSignup } from "@/lib/server-auth";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

async function proxyToBackend(
  path: string,
  req: NextRequest,
  bodyText?: string
): Promise<Response | null> {
  const url = `${BACKEND_URL}/${path}${req.nextUrl.search}`;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const auth = req.headers.get("authorization");
    if (auth) headers.Authorization = auth;

    const init: RequestInit = {
      method: req.method,
      headers,
      signal: AbortSignal.timeout(8000),
    };
    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = bodyText ?? (await req.text());
    }
    const res = await fetch(url, init);
    if (res.ok || res.status < 500) {
      const body = await res.text();
      return new NextResponse(body, {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    }
  } catch {
    // backend unavailable — use local fallback
  }
  return null;
}

const PUBLIC_PATHS = new Set(["signup", "login"]);

function hasAuth(req: NextRequest): boolean {
  return !!req.headers.get("authorization");
}

type RouteParams = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, { params }: RouteParams) {
  const segments = (await params).path;
  const path = segments.join("/");
  const proxied = await proxyToBackend(path, req);
  if (proxied) return proxied;

  if (!PUBLIC_PATHS.has(path) && !hasAuth(req)) {
    return NextResponse.json(
      { detail: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  if (path === "get_books") {
    return NextResponse.json(loadBooks());
  }
  if (path === "get_members") {
    return NextResponse.json(loadMembers());
  }
  if (path === "search_books") {
    const sp = req.nextUrl.searchParams;
    return NextResponse.json(
      searchBooksLocal({
        title: sp.get("title") ?? undefined,
        author: sp.get("author") ?? undefined,
        category: sp.get("category") ?? undefined,
      })
    );
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  const segments = (await params).path;
  const path = segments.join("/");
  const bodyText = await req.text();
  const proxied = await proxyToBackend(path, req, bodyText);
  if (proxied) return proxied;

  if (PUBLIC_PATHS.has(path)) {
    try {
      const body = JSON.parse(bodyText) as { name?: string; email?: string; password?: string };
      const email = (body.email ?? "").trim().toLowerCase();
      const password = body.password ?? "";

      if (path === "login") {
        const user = localLogin(email, password);
        if (!user) {
          return NextResponse.json({ detail: "Invalid email or password" }, { status: 401 });
        }
        return NextResponse.json({ message: "Login successful", user });
      }

      if (path === "signup") {
        try {
          const user = localSignup(body.name ?? "", email, password);
          return NextResponse.json({ message: "Sign up successful", user });
        } catch (err) {
          return NextResponse.json(
            { detail: err instanceof Error ? err.message : "Sign up failed" },
            { status: 400 }
          );
        }
      }
    } catch {
      return NextResponse.json({ detail: "Invalid request body" }, { status: 422 });
    }
  }

  if (!hasAuth(req)) {
    return NextResponse.json(
      { detail: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const body = JSON.parse(bodyText);

  if (path === "create_book") {
    return NextResponse.json(createBookLocal(body), { status: 201 });
  }
  if (path === "create_member") {
    return NextResponse.json(createMemberLocal(body), { status: 201 });
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const segments = (await params).path;
  const path = segments.join("/");
  const bodyText = await req.text();
  const proxied = await proxyToBackend(path, req, bodyText);
  if (proxied) return proxied;

  if (!hasAuth(req)) {
    return NextResponse.json(
      { detail: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const body = JSON.parse(bodyText);

  if (path.startsWith("update_book/")) {
    const id = path.replace("update_book/", "");
    const updated = updateBookLocal(id, body);
    if (!updated) return NextResponse.json({ detail: "Book not found" }, { status: 404 });
    return NextResponse.json(updated);
  }
  if (path.startsWith("borrow_book/")) {
    const id = path.replace("borrow_book/", "");
    const result = borrowBookLocal(id);
    if (result.error === "Book not found") return NextResponse.json({ detail: result.error }, { status: 404 });
    if (result.error) return NextResponse.json({ detail: result.error }, { status: 400 });
    return NextResponse.json(result.book);
  }
  if (path.startsWith("update_member/")) {
    const id = path.replace("update_member/", "");
    const updated = updateMemberLocal(id, body);
    if (!updated) return NextResponse.json({ detail: "Member not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const segments = (await params).path;
  const path = segments.join("/");
  const proxied = await proxyToBackend(path, req);
  if (proxied) return proxied;

  if (!hasAuth(req)) {
    return NextResponse.json(
      { detail: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  if (path.startsWith("delete_book/")) {
    const id = path.replace("delete_book/", "");
    if (!deleteBookLocal(id)) return NextResponse.json({ detail: "Book not found" }, { status: 404 });
    return NextResponse.json({ message: "Book deleted successfully" });
  }
  if (path.startsWith("delete_member/")) {
    const id = path.replace("delete_member/", "");
    if (!deleteMemberLocal(id)) return NextResponse.json({ detail: "Member not found" }, { status: 404 });
    return NextResponse.json({ message: "Member deleted successfully" });
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}
