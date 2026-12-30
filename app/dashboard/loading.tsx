export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded-full bg-secondary" />
          <div className="h-8 w-64 rounded-lg bg-secondary" />
          <div className="h-4 w-96 max-w-full rounded bg-secondary" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border/70 bg-card p-5">
              <div className="h-3 w-24 rounded bg-secondary" />
              <div className="mt-3 h-8 w-16 rounded bg-secondary" />
              <div className="mt-2 h-3 w-32 rounded bg-secondary" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-5">
          <div className="h-5 w-40 rounded bg-secondary" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-secondary/70" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
