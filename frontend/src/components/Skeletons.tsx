export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-3xl bg-surface ring-1 ring-ink-200/70"
    >
      <div className="h-28 bg-ink-200" />
      <div className="space-y-3 p-5 pt-10">
        <div className="h-5 w-3/4 rounded bg-ink-200" />
        <div className="h-4 w-1/2 rounded bg-ink-100" />
        <div className="h-2 w-full rounded bg-ink-100" />
        <div className="flex justify-between pt-4">
          <div className="h-6 w-16 rounded bg-ink-200" />
          <div className="h-10 w-28 rounded-xl bg-ink-200" />
        </div>
      </div>
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-24 animate-pulse rounded-3xl bg-surface ring-1 ring-ink-200/70"
    >
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-ink-200" />
        <div className="h-3 w-1/2 rounded bg-ink-100" />
      </div>
    </div>
  );
}
