"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { clearAuth } from "@/lib/auth";
import { AuthFooterLink, AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

const DEMO_EMAIL = "admin@example.com";
const DEMO_PASSWORD = "admin123";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    clearAuth();
  }, []);

  async function handleLogin(loginEmail: string, loginPassword: string) {
    setError("");
    setLoading(true);
    try {
      await login({ email: loginEmail, password: loginPassword }, remember);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await handleLogin(email, password);
  }

  async function handleDemoLogin() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    await handleLogin(DEMO_EMAIL, DEMO_PASSWORD);
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your library dashboard"
    >
      {error && <Alert type="error" message={error} onDismiss={() => setError("")} />}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-card p-6 shadow-sm">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          required
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-navy"
          />
          <span className="text-sm text-slate-600">Remember me</span>
        </label>
        <Button type="submit" className="w-full" loading={loading}>
          Sign In
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={loading}
          onClick={handleDemoLogin}
        >
          Use Demo Account
        </Button>
      </form>

      <AuthFooterLink text="Don't have an account?" linkText="Sign up" href="/signup" />

      <div className="mt-4 space-y-1 rounded-lg bg-background p-3 text-xs text-slate-500">
        <p><strong className="text-slate-600">Demo accounts:</strong></p>
        <p>admin@example.com / admin123</p>
        <p>test@example.com / 1234</p>
      </div>
    </AuthLayout>
  );
}
