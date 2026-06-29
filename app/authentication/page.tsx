"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

type Tab = "login" | "register" | "forgot" | "reset";

export default function AuthenticationPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [rememberMe, setRememberMe] = useState(false);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAlert({ type: "success", message: "Signed in successfully!" });
    setTimeout(() => router.push("/"), 1000);
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setAlert({ type: "success", message: "Account created! Please sign in." });
    setTab("login");
  }

  function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setAlert({ type: "success", message: "Reset link sent to your email." });
    setTab("reset");
  }

  function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setAlert({ type: "success", message: "Password reset successfully!" });
    setTab("login");
  }

  function handleLogout() {
    setAlert({ type: "success", message: "Logged out successfully." });
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "login", label: "Login" },
    { id: "register", label: "Register" },
    { id: "forgot", label: "Forgot Password" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader emoji="🔐" title="Authentication" description="Secure access to the library management system." />
      {alert && <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />}

      <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-5">
        <div className="hidden rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#3b82f6] p-8 text-white shadow-lg lg:col-span-2 lg:flex lg:flex-col lg:justify-center">
          <span className="text-5xl">📚</span>
          <h2 className="mt-4 text-2xl font-bold">Library Management System</h2>
          <p className="mt-2 text-sm text-blue-100">Organize books, manage members, and inspire reading — all in one place.</p>
          <ul className="mt-6 space-y-2 text-sm text-blue-100">
            <li>✓ Secure member access</li>
            <li>✓ Role-based permissions</li>
            <li>✓ Activity audit logs</li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          {tab !== "reset" && (
            <div className="mb-6 flex rounded-lg bg-card p-1 shadow-sm">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 rounded-md py-2.5 text-sm font-medium transition ${tab === t.id ? "bg-navy text-white shadow-sm" : "text-slate-500 hover:text-navy"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {tab === "login" && (
            <form onSubmit={handleLogin} className="space-y-4 rounded-xl bg-card p-6 shadow-sm">
              <Input label="Email" type="email" placeholder="admin@library.com" required />
              <Input label="Password" type="password" placeholder="••••••••" required />
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 accent-navy" />
                <span className="text-sm text-slate-600">Remember Me</span>
              </label>
              <Button type="submit" className="w-full">Sign In</Button>
              <button type="button" onClick={() => setTab("forgot")} className="w-full text-center text-sm text-accent hover:underline">Forgot your password?</button>
            </form>
          )}

          {tab === "register" && (
            <form onSubmit={handleRegister} className="space-y-4 rounded-xl bg-card p-6 shadow-sm">
              <Input label="Full Name" placeholder="John Doe" required />
              <Input label="Email" type="email" placeholder="john@example.com" required />
              <Input label="Password" type="password" placeholder="••••••••" required />
              <Input label="Confirm Password" type="password" placeholder="••••••••" required />
              <Button type="submit" className="w-full">Create Account</Button>
            </form>
          )}

          {tab === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-4 rounded-xl bg-card p-6 shadow-sm">
              <p className="text-sm text-slate-500">Enter your email address and we&apos;ll send you a link to reset your password.</p>
              <Input label="Email" type="email" placeholder="admin@library.com" required />
              <Button type="submit" className="w-full">Send Reset Link</Button>
              <button type="button" onClick={() => setTab("login")} className="w-full text-center text-sm text-accent hover:underline">Back to Login</button>
            </form>
          )}

          {tab === "reset" && (
            <form onSubmit={handleReset} className="space-y-4 rounded-xl bg-card p-6 shadow-sm">
              <h3 className="font-semibold text-navy">Reset Password</h3>
              <p className="text-sm text-slate-500">Enter your new password below.</p>
              <Input label="New Password" type="password" placeholder="••••••••" required />
              <Input label="Confirm New Password" type="password" placeholder="••••••••" required />
              <Button type="submit" className="w-full">Reset Password</Button>
              <button type="button" onClick={() => setTab("login")} className="w-full text-center text-sm text-accent hover:underline">Back to Login</button>
            </form>
          )}

          <div className="mt-4 flex items-center justify-between rounded-xl bg-card p-4 shadow-sm">
            <p className="text-sm text-slate-500">Currently signed in as Admin</p>
            <Button variant="danger" className="!px-4 !py-1.5 !text-xs" onClick={handleLogout}>Logout</Button>
          </div>

          <p className="mt-4 text-center text-sm text-slate-400">
            <Link href="/" className="text-accent hover:underline">← Back to Dashboard</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
