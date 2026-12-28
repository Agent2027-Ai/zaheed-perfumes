export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" role="status" aria-busy="true" aria-label="Loading fragrance details">
      <div className="mb-6 h-4 w-36 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-square w-full animate-pulse rounded-2xl" style={{ background: "var(--bg-subtle)" }} />
          <div className="mt-3 grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-lg" style={{ background: "var(--bg-subtle)" }} />
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-6">
          <div className="h-4 w-44 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
          <div className="h-11 w-3/4 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
          <div className="h-8 w-48 animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
          <div className="h-20 w-full animate-pulse rounded" style={{ background: "var(--bg-subtle)" }} />
          <div className="flex gap-2.5 pt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-11 w-28 animate-pulse rounded-lg" style={{ background: "var(--bg-subtle)" }} />
            ))}
          </div>
          <div className="h-14 w-full animate-pulse rounded-lg" style={{ background: "var(--bg-subtle)" }} />
        </div>
      </div>
    </div>
  );
}
