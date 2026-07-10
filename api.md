# Library Management System — API Documentation

REST API built with **FastAPI**. Data is stored in JSON files under the `data/` directory.

| File | Description |
|------|-------------|
| `data/books.json` | Book records |
| `data/members.json` | Member records |
| `data/users.json` | User accounts for authentication |

---

## Base URL

```
http://127.0.0.1:8000
```

> The server may also run on port `9001` when started with `uv run python run.py`. Use whichever port your server prints on startup.

---

## Interactive Docs & Auth UI

| URL | Description |
|-----|-------------|
| [http://127.0.0.1:8000/](http://127.0.0.1:8000/) | Authentication test UI (Authorize modal + lock icons) |
| [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) | Swagger UI (with Authorize button) |
| [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc) | ReDoc |

---

## Running the Server

**Option 1 — with auto-reload (recommended for development):**

```powershell
cd library-backend
uv run uvicorn main:app --reload
```

**Option 2 — fixed port 9001:**

```powershell
cd library-backend
uv run python run.py
```

---

## Authentication

Most library endpoints require **HTTP Basic Authentication**. Use your registered email as the username and your password.

### How to authenticate

**In Swagger UI (`/docs`):**

1. Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
2. Click the **Authorize** button (lock icon)
3. Enter **Username** (your email) and **Password**
4. Click **Authorize** — padlock icons on protected routes will unlock

**In the Auth test UI (`/`):**

1. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
2. Click **Authentication**
3. Enter username and password, then click **Authorize**
4. Lock icons turn black after successful authentication

**In API requests (curl example):**

```bash
curl -u admin@example.com:admin123 http://127.0.0.1:8000/get_books
```

### Default test credentials

| Username | Password | Name |
|----------|----------|------|
| `admin@example.com` | `admin123` | Admin |
| `test@example.com` | `1234` | Test User |

### Protected vs public endpoints

| Access | Endpoints |
|--------|-----------|
| **Public** (no auth) | `GET /`, `POST /signup`, `POST /login` |
| **Protected** (Basic Auth required) | All book and member endpoints |

### Authentication errors

| Status | Detail |
|--------|--------|
| `401` | Authentication required. Click Authorize and enter your credentials. |
| `401` | Invalid username or password |
| `401` | Invalid email or password |

---

## Authentication Endpoints

### 1. Sign Up

**`POST /signup`**

Creates a new user account and saves it to `data/users.json`.

**Authentication:** Not required

**Request body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | User's full name |
| `email` | string | Yes | Valid email address |
| `password` | string | Yes | Minimum 4 characters |

**Example request**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Example response** `200 OK`

```json
{
  "message": "Sign up successful",
  "user": {
    "id": "c603e817-c161-4a3b-880a-549f88e091a2",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `400` | Email already registered |
| `422` | Validation error (invalid email, missing fields, etc.) |

---

### 2. Login

**`POST /login`**

Authenticates a user with email and password.

**Authentication:** Not required

**Request body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | Yes | Registered email address |
| `password` | string | Yes | Account password |

**Example request**

```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Example response** `200 OK`

```json
{
  "message": "Login successful",
  "user": {
    "id": "admin-default-001",
    "name": "Admin",
    "email": "admin@example.com"
  }
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `401` | Invalid email or password |
| `422` | Validation error |

---

## Books

> All book endpoints require **HTTP Basic Authentication**.

### 3. Create Book

**`POST /create_book`**

Creates a new book and saves it to `data/books.json`.

**Authentication:** Required

**Request body**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | string | Yes | — | Book title |
| `author` | string | Yes | — | Author name |
| `category` | string | Yes | — | Book category |
| `isbn` | string | Yes | — | ISBN number |
| `status` | string | No | `"available"` | Book status |

**Example request**

```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "category": "Fiction",
  "isbn": "978-0743273565",
  "status": "available"
}
```

**Example response** `200 OK`

```json
{
  "id": "0b124557-34b6-4686-88e4-fc87a45566ab",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "category": "Fiction",
  "isbn": "978-0743273565",
  "status": "available"
}
```

---

### 4. Get All Books

**`GET /get_books`**

Returns all books from the JSON file.

**Authentication:** Required

**Request body:** None

**Example response** `200 OK`

```json
[
  {
    "id": "0b124557-34b6-4686-88e4-fc87a45566ab",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "isbn": "978-0743273565",
    "status": "available"
  }
]
```

Returns an empty array `[]` if no books exist.

---

### 5. Search Books

**`GET /search_books`**

Searches books by title, author, or category. All query parameters are optional. Matching is case-insensitive and supports partial matches. Multiple parameters are combined with **AND** logic.

**Authentication:** Required

**Query parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `title` | string | No | Filter by title |
| `author` | string | No | Filter by author |
| `category` | string | No | Filter by category |

**Example request**

```
GET /search_books?title=Gatsby&category=Fiction
```

**Example response** `200 OK`

```json
[
  {
    "id": "0b124557-34b6-4686-88e4-fc87a45566ab",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "isbn": "978-0743273565",
    "status": "available"
  }
]
```

---

### 6. Update Book

**`PUT /update_book/{book_id}`**

Updates one or more fields of a specific book. Only fields included in the request body are updated.

**Authentication:** Required

**Path parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `book_id` | string | Unique book ID |

**Request body (all optional)**

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Book title |
| `author` | string | Author name |
| `category` | string | Book category |
| `isbn` | string | ISBN number |
| `status` | string | Book status |

**Example request**

```
PUT /update_book/0b124557-34b6-4686-88e4-fc87a45566ab
```

```json
{
  "title": "The Great Gatsby (Updated)",
  "status": "borrowed"
}
```

**Example response** `200 OK`

```json
{
  "id": "0b124557-34b6-4686-88e4-fc87a45566ab",
  "title": "The Great Gatsby (Updated)",
  "author": "F. Scott Fitzgerald",
  "category": "Fiction",
  "isbn": "978-0743273565",
  "status": "borrowed"
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `400` | No fields provided to update |
| `401` | Authentication required |
| `404` | Book not found |

---

### 7. Borrow Book

**`PUT /borrow_book/{book_id}`**

Marks a book as borrowed by changing its status from `available` to `borrowed`.

**Authentication:** Required

**Path parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `book_id` | string | Unique book ID |

**Request body:** None

**Example request**

```
PUT /borrow_book/0b124557-34b6-4686-88e4-fc87a45566ab
```

**Example response** `200 OK`

```json
{
  "id": "0b124557-34b6-4686-88e4-fc87a45566ab",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "category": "Fiction",
  "isbn": "978-0743273565",
  "status": "borrowed"
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `400` | Book is already borrowed |
| `400` | Book is not available for borrowing |
| `401` | Authentication required |
| `404` | Book not found |

---

### 8. Delete Book

**`DELETE /delete_book/{book_id}`**

Deletes a specific book from the JSON file.

**Authentication:** Required

**Path parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `book_id` | string | Unique book ID |

**Request body:** None

**Example request**

```
DELETE /delete_book/0b124557-34b6-4686-88e4-fc87a45566ab
```

**Example response** `200 OK`

```json
{
  "message": "Book deleted successfully"
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `401` | Authentication required |
| `404` | Book not found |

---

## Members

> All member endpoints require **HTTP Basic Authentication**.

### 9. Create Member

**`POST /create_member`**

Creates a new member and saves it to `data/members.json`.

**Authentication:** Required

**Request body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Member name |
| `email` | string | Yes | Email address |
| `phone` | string | Yes | Phone number |
| `membership_type` | string | Yes | Membership type (e.g. `premium`, `standard`) |

**Example request**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "membership_type": "premium"
}
```

**Example response** `200 OK`

```json
{
  "id": "c603e817-c161-4a3b-880a-549f88e091a2",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "membership_type": "premium"
}
```

---

### 10. Get All Members

**`GET /get_members`**

Returns all members from the JSON file.

**Authentication:** Required

**Request body:** None

**Example response** `200 OK`

```json
[
  {
    "id": "c603e817-c161-4a3b-880a-549f88e091a2",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "membership_type": "premium"
  }
]
```

Returns an empty array `[]` if no members exist.

---

### 11. Update Member

**`PUT /update_member/{member_id}`**

Updates one or more fields of a specific member. Only fields included in the request body are updated.

**Authentication:** Required

**Path parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `member_id` | string | Unique member ID |

**Request body (all optional)**

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Member name |
| `email` | string | Email address |
| `phone` | string | Phone number |
| `membership_type` | string | Membership type |

**Example request**

```
PUT /update_member/c603e817-c161-4a3b-880a-549f88e091a2
```

```json
{
  "phone": "555-9999",
  "membership_type": "standard"
}
```

**Example response** `200 OK`

```json
{
  "id": "c603e817-c161-4a3b-880a-549f88e091a2",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-9999",
  "membership_type": "standard"
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `400` | No fields provided to update |
| `401` | Authentication required |
| `404` | Member not found |

---

### 12. Delete Member

**`DELETE /delete_member/{member_id}`**

Deletes a specific member from the JSON file.

**Authentication:** Required

**Path parameters**

| Parameter | Type | Description |
|-----------|------|-------------|
| `member_id` | string | Unique member ID |

**Request body:** None

**Example request**

```
DELETE /delete_member/c603e817-c161-4a3b-880a-549f88e091a2
```

**Example response** `200 OK`

```json
{
  "message": "Member deleted successfully"
}
```

**Errors**

| Status | Detail |
|--------|--------|
| `401` | Authentication required |
| `404` | Member not found |

---

## Endpoint Summary

| # | Method | Endpoint | Auth | Description |
|---|--------|----------|------|-------------|
| 1 | `GET` | `/` | No | Authentication test UI |
| 2 | `POST` | `/signup` | No | Register a new user |
| 3 | `POST` | `/login` | No | Log in with email and password |
| 4 | `POST` | `/create_book` | Yes | Create a new book |
| 5 | `GET` | `/get_books` | Yes | Get all books |
| 6 | `GET` | `/search_books` | Yes | Search books by title, author, or category |
| 7 | `PUT` | `/update_book/{book_id}` | Yes | Update a book |
| 8 | `PUT` | `/borrow_book/{book_id}` | Yes | Mark a book as borrowed |
| 9 | `DELETE` | `/delete_book/{book_id}` | Yes | Delete a book |
| 10 | `POST` | `/create_member` | Yes | Create a new member |
| 11 | `GET` | `/get_members` | Yes | Get all members |
| 12 | `PUT` | `/update_member/{member_id}` | Yes | Update a member |
| 13 | `DELETE` | `/delete_member/{member_id}` | Yes | Delete a member |

---

## Common Error Responses

**Validation errors** return `422 Unprocessable Entity`:

```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "Field required",
      "type": "missing"
    }
  ]
}
```

**Authentication errors** return `401 Unauthorized`:

```json
{
  "detail": "Authentication required. Click Authorize and enter your credentials."
}
```

**Application errors** return a simple detail message:

```json
{
  "detail": "Book not found"
}
```

---

## Project Structure

```text
library-backend/
├── main.py                 # FastAPI app and route definitions
├── auth_deps.py            # HTTP Basic Auth dependency
├── run.py                  # Server entry point (port 9001)
├── api.md                  # This documentation
├── data/
│   ├── books.json
│   ├── members.json
│   └── users.json
├── schemas/
│   ├── auth.py             # SignupRequest, LoginRequest
│   ├── book.py             # BookCreate, BookUpdate
│   └── member.py           # MemberCreate, MemberUpdate
├── storage/
│   ├── books.py
│   ├── members.py
│   └── users.py
└── static/
    └── index.html          # Authentication test UI
├── src/                    # Express.js middleware layer
│   ├── app.js
│   ├── server.js
│   └── middleware/
│       ├── corsMiddleware.js
│       ├── originMethodGuard.js
│       ├── loggerMiddleware.js
│       ├── methodValidator.js
│       └── rateLimiter.js
└── package.json            # Express dependencies (cors, morgan, express-rate-limit)
```

---

## Express Middleware (Node.js)

The project also includes an **Express.js** middleware layer in `src/` for security and reliability. Start with:

```powershell
npm start
```

Default port: **5000** (`http://127.0.0.1:5000`)

### Middleware order (`src/app.js`)

| Order | Middleware | File |
|-------|------------|------|
| 1 | CORS | `corsMiddleware.js` |
| 2 | Origin method guard | `originMethodGuard.js` |
| 3 | Request logger | `loggerMiddleware.js` |
| 4 | JSON body parser | `express.json()` |
| 5 | Global rate limiter | `rateLimiter.js` |
| 6 | HTTP method validator | `methodValidator.js` |
| 7 | Auth rate limiter | `rateLimiter.js` (on `/api/auth`) |
| 8 | Application routes | Your existing routes |

### CORS — allowed origins

| Origin | Allowed methods |
|--------|-----------------|
| `http://localhost:3000` | GET, POST, PUT only (**DELETE blocked**) |
| `http://localhost:5173` | GET, POST, PUT, DELETE |

### Origin method guard

If `http://localhost:3000` sends a **DELETE** request, the server returns **403**:

```json
{
  "success": false,
  "message": "HTTP method DELETE is not allowed from origin http://localhost:3000."
}
```

### Rate limiting

| Limiter | Scope | Limit |
|---------|-------|-------|
| Global | All routes | 100 requests / 15 min per IP |
| Auth | `/api/auth` routes | 5 requests / 1 min per IP |

Rate limit exceeded response:

```json
{
  "success": false,
  "message": "Too many requests. Please try again later."
}
```

### HTTP method validator

Only **GET, POST, PUT, DELETE** are allowed. Other methods (PATCH, TRACE, etc.) return **405**:

```json
{
  "success": false,
  "message": "HTTP method not allowed."
}
```

### Request logging

Logs: **HTTP method**, **URL**, **status code**, **response time** (via `morgan`).
