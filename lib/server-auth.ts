import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";

const DATA_DIR = join(process.cwd(), "data");
const USERS_FILE = join(DATA_DIR, "users.json");

interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string;
}

function readUsers(): StoredUser[] {
  if (!existsSync(USERS_FILE)) return [];
  return JSON.parse(readFileSync(USERS_FILE, "utf-8")) as StoredUser[];
}

function writeUsers(users: StoredUser[]) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

export function localLogin(email: string, password: string) {
  const emailLower = email.trim().toLowerCase();
  const user = readUsers().find(
    (u) => u.email.toLowerCase() === emailLower && u.password === password
  );
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export function localSignup(name: string, email: string, password: string) {
  const emailLower = email.trim().toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === emailLower)) {
    throw new Error("Email already registered");
  }
  const user: StoredUser = {
    id: randomUUID(),
    name: name.trim(),
    email: emailLower,
    password,
  };
  users.push(user);
  writeUsers(users);
  return { id: user.id, name: user.name, email: user.email };
}
