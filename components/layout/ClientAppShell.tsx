"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/lib/auth-context";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";

const PUBLIC_ROUTES = ["/login", "/signup"];

export function ClientAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  return (
    <AuthProvider>
      <AuthGuard>
        {isPublic ? children : <AppShell>{children}</AppShell>}
      </AuthGuard>
    </AuthProvider>
  );
}
