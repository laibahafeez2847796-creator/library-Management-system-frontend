# Library Management System — API Documentation

REST API built with **FastAPI**. Data is stored in JSON files under the `data/` directory.

| File | Description |
|------|-------------|
| `data/books.json` | Book records |
| `data/members.json` | Member records |

---

## Base URL

```
http://127.0.0.1:9001
```

## Interactive Docs

| URL | Description |
|-----|-------------|
| [http://127.0.0.1:9001/docs](http://127.0.0.1:9001/docs) | Swagger UI |
| [http://127.0.0.1:9001/redoc](http://127.0.0.1:9001/redoc) | ReDoc |

## Running the Server

```powershell
cd library-backend
uv run python run.py
```

---

## Books

### 1. Create Book

**`POST /create_book`**

Creates a new book and saves it to `data/books.json`.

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

### 2. Get All Books

**`GET /get_books`**

Returns all books from the JSON file.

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

### 3. Search Books

**`GET /search_books`**

Searches books by title, author, or category. All query parameters are optional. Matching is case-insensitive and supports partial matches. Multiple parameters are combined with **AND** logic.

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

### 4. Update Book

**`PUT /update_book/{book_id}`**

Updates one or more fields of a specific book. Only fields included in the request body are updated.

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
| `404` | Book not found |

---

### 5. Borrow Book

**`PUT /borrow_book/{book_id}`**

Marks a book as borrowed by changing its status from `available` to `borrowed`.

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
| `404` | Book not found |

---

### 6. Delete Book

**`DELETE /delete_book/{book_id}`**

Deletes a specific book from the JSON file.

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
| `404` | Book not found |

---

## Members

### 7. Create Member

**`POST /create_member`**

Creates a new member and saves it to `data/members.json`.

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

### 8. Get All Members

**`GET /get_members`**

Returns all members from the JSON file.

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

### 9. Update Member

**`PUT /update_member/{member_id}`**

Updates one or more fields of a specific member. Only fields included in the request body are updated.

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
| `404` | Member not found |

---

### 10. Delete Member

**`DELETE /delete_member/{member_id}`**

Deletes a specific member from the JSON file.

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
| `404` | Member not found |

---

## Endpoint Summary

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | `POST` | `/create_book` | Create a new book |
| 2 | `GET` | `/get_books` | Get all books |
| 3 | `GET` | `/search_books` | Search books by title, author, or category |
| 4 | `PUT` | `/update_book/{book_id}` | Update a book |
| 5 | `PUT` | `/borrow_book/{book_id}` | Mark a book as borrowed |
| 6 | `DELETE` | `/delete_book/{book_id}` | Delete a book |
| 7 | `POST` | `/create_member` | Create a new member |
| 8 | `GET` | `/get_members` | Get all members |
| 9 | `PUT` | `/update_member/{member_id}` | Update a member |
| 10 | `DELETE` | `/delete_member/{member_id}` | Delete a member |

---

## Common Error Responses

Validation errors return `422 Unprocessable Entity`:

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

Application errors return a simple detail message:

```json
{
  "detail": "Book not found"
}
```
