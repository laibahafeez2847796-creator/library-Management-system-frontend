import Link from "next/link";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden w-1/2 flex-col justify-center bg-gradient-to-br from-[#1e3a5f] to-[#3b82f6] p-12 text-white lg:flex">
        <span className="text-6xl">📚</span>
        <h1 className="mt-6 font-serif text-4xl font-bold">Library Management System</h1>
        <p className="mt-4 max-w-md text-lg text-blue-100">
          Organize books, manage members, and inspire reading — all in one secure platform.
        </p>
        <ul className="mt-8 space-y-3 text-blue-100">
          <li className="flex items-center gap-2">
            <span className="text-emerald-300">✓</span> Secure authentication
          </li>
          <li className="flex items-center gap-2">
            <span className="text-emerald-300">✓</span> Book & member management
          </li>
          <li className="flex items-center gap-2">
            <span className="text-emerald-300">✓</span> Real-time library insights
          </li>
        </ul>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <span className="text-4xl">📚</span>
            <h1 className="mt-2 text-2xl font-bold text-navy">Library MS</h1>
          </div>
          <h2 className="text-2xl font-bold text-navy">{title}</h2>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Library Management System
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink({
  text,
  linkText,
  href,
}: {
  text: string;
  linkText: string;
  href: string;
}) {
  return (
    <p className="mt-6 text-center text-sm text-slate-500">
      {text}{" "}
      <Link href={href} className="font-medium text-accent hover:underline">
        {linkText}
      </Link>
    </p>
  );
}
