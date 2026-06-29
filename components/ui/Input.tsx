import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, id, className = "", ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        {...props}
        className={`block w-full rounded-lg bg-background px-3 py-2 text-sm text-slate-900 ring-1 ring-border/50 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:text-slate-500 ${error ? "ring-red-300" : ""} ${className}`}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
