import { cn } from "@/lib/utils";

/**
 * Interim VALA wordmark: an amber roof chevron over a "V" that doubles as a water channel.
 * Replace with the official logo file when supplied (keep the same component API).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("shrink-0", className)}>
      <rect width="40" height="40" rx="4" fill="#0B1C3F" />
      <path d="M7.5 18.5 20 8.5l12.5 10" fill="none" stroke="#FFB703" strokeWidth="3.4" strokeLinecap="square" />
      <path d="M11.5 19.5 20 31.5l8.5-12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn("size-9", tone === "light" && "ring-1 ring-white/15 rounded-[4px]")} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[19px] font-extrabold tracking-[0.14em]", tone === "light" ? "text-white" : "text-navy-900")}>
          VALA
        </span>
        <span className={cn("mt-1 text-[9.5px] font-semibold tracking-[0.28em]", tone === "light" ? "text-white/60" : "text-concrete-500")}>
          WATERPROOFING
        </span>
      </span>
    </span>
  );
}
