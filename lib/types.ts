export type BookStatus = "available" | "borrowed";

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  isbn: string;
  status: BookStatus;
}

export interface CreateBookInput {
  title: string;
  author: string;
  category: string;
  isbn: string;
  status?: BookStatus;
}

export interface UpdateBookInput {
  title?: string;
  author?: string;
  category?: string;
  isbn?: string;
  status?: BookStatus;
}

export type MembershipType = "premium" | "standard";

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  membership_type: MembershipType;
}

export interface CreateMemberInput {
  name: string;
  email: string;
  phone: string;
  membership_type: MembershipType;
}

export interface UpdateMemberInput {
  name?: string;
  email?: string;
  phone?: string;
  membership_type?: MembershipType;
}

export interface SearchBooksParams {
  title?: string;
  author?: string;
  category?: string;
}

export interface ApiError {
  detail: string | { loc: string[]; msg: string; type: string }[];
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
}
