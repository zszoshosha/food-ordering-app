/**
 * Orders loading skeleton: title plus order cards with header row,
 * line items and a track action, mirroring the orders list layout.
 */
const OrdersLoading = () => {
  return (
    <main className="min-h-screen p-6 md:p-10" aria-busy="true">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="h-9 w-56 max-w-full animate-pulse rounded bg-muted" />
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-xl border bg-card p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                <div className="h-4 w-48 animate-pulse rounded bg-muted" />
              </div>
              <div className="space-y-2">
                <div className="ms-auto h-5 w-20 animate-pulse rounded bg-muted" />
                <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-9 w-28 animate-pulse rounded-md bg-muted" />
          </div>
        ))}
      </div>
    </main>
  );
};

export default OrdersLoading;
