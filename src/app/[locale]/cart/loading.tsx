/**
 * Cart loading skeleton: title, checkout steps, item rows (2/3) and
 * the order-summary panel (1/3), mirroring CartPageClient's grid.
 */
const CartLoading = () => {
  return (
    <main className="container mx-auto px-4 py-8" aria-busy="true">
      <div className="mb-6 h-9 w-56 max-w-full animate-pulse rounded bg-muted" />
      <div className="mb-8 flex items-center gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex flex-1 items-center gap-3">
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="rounded-lg bg-card p-6 shadow-md lg:col-span-2">
          <div className="mb-6 h-7 w-64 max-w-full animate-pulse rounded bg-muted" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex gap-4 border-b pb-4 last:border-b-0"
              >
                <div className="h-24 w-24 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-2/5 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                  <div className="h-9 w-32 animate-pulse rounded-full bg-muted" />
                </div>
                <div className="h-5 w-16 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-lg bg-card p-6 shadow-md lg:col-span-1">
          <div className="h-7 w-40 animate-pulse rounded bg-muted" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-4 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
          <div className="h-12 w-full animate-pulse rounded-full bg-muted" />
        </div>
      </div>
    </main>
  );
};

export default CartLoading;
