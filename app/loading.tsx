import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl" />
          <div className="relative flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            <Leaf className="size-7 animate-pulse" />
          </div>
        </div>
        <div>
          <p className="font-heading text-lg font-semibold text-foreground">EcoSync</p>
          <p className="mt-1 text-sm text-muted-foreground">Loading your workspace...</p>
        </div>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-secondary">
          <div className="h-full w-1/2 animate-[pulse_1.2s_ease-in-out_infinite] rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
