"use client";
import { cn } from "@/lib/utils";

export function PrimaryButton({ className, children, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3",
        "font-semibold tracking-[0.01em] cursor-pointer",
        "bg-[#FFD54F] text-[#1F2933] border border-[#F4C938]",
        "shadow-[0_14px_30px_rgba(245,184,0,0.24)] hover:bg-[#FFCD33] hover:-translate-y-[1px]",
        "focus:outline-none focus:ring-4 focus:ring-[#FFD54F]/35",
        "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        className
      )}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ className, children, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3",
        "font-semibold tracking-[0.01em] bg-white border border-[#D7E7FF] text-[#1D6FD1] cursor-pointer",
        "shadow-[0_12px_26px_rgba(15,23,42,0.06)] hover:bg-[#F7FBFF] hover:border-[#9CC4FF] hover:-translate-y-[1px]",
        "focus:outline-none focus:ring-4 focus:ring-[#4A90E2]/20",
        "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        className
      )}
    >
      {children}
    </button>
  );
}
