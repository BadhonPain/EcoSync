import { Recycle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandProps = {
  href?: string;
  compact?: boolean;
  tone?: "default" | "light";
  className?: string;
};

export function Brand({
  href = "/",
  compact = false,
  tone = "default",
  className,
}: BrandProps) {
  return (
    <Link
      href={href}
      aria-label="EcoSync home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 text-white shadow-sm ring-1 ring-emerald-950/10 transition-transform duration-300 group-hover:-rotate-6">
        <Recycle className="size-5" strokeWidth={2.2} />
        <span
          className={cn(
            "absolute -top-1 -right-1 size-3 rounded-full border-2 bg-lime-400",
            tone === "light" ? "border-emerald-950" : "border-background"
          )}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-lg font-bold tracking-tight",
            tone === "light" ? "text-white" : "text-foreground"
          )}
        >
          Eco
          <span className={tone === "light" ? "text-lime-300" : "text-primary"}>
            Sync
          </span>
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[9px] font-semibold tracking-[0.18em] uppercase",
              tone === "light" ? "text-emerald-100/70" : "text-muted-foreground"
            )}
          >
            Collect · Sort · Recycle
          </span>
        )}
      </span>
    </Link>
  );
}
