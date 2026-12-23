/**
 * Home loading skeleton: hero (copy + square image) followed by the
 * bestsellers card grid, mirroring the real layout to limit shift.
 * Symmetric spacing only, so it is RTL-safe.
 */
const HomeLoading = () => {
  return (
    <main aria-busy="true">
      <section className="section-gap">
        <div className="container">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-border/70 px-6 py-10 md:grid-cols-2 md:px-12 md:py-14">
            <div className="space-y-5">
              <div className="h-8 w-56 max-w-full animate-pulse rounded-full bg-muted" />
              <div className="h-12 w-4/5 animate-pulse rounded-lg bg-muted" />
              <div className="h-12 w-3/5 animate-pulse rounded-lg bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="h-12 w-40 animate-pulse rounded-full bg-muted" />
                <div className="h-12 w-40 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
            <div className="mx-auto aspect-square w-full max-w-md animate-pulse rounded-full bg-muted md:max-w-none" />
          </div>
        </div>
      </section>

      <section className="section-gap">
        <div className="container">
          <div className="mb-10 space-y-3">
            <div className="mx-auto h-4 w-32 animate-pulse rounded bg-muted" />
            <div className="mx-auto h-10 w-72 max-w-full animate-pulse rounded bg-muted" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl border bg-card shadow-sm"
              >
                <div className="aspect-4/3 w-full animate-pulse bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-3/5 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-full animate-pulse rounded bg-muted" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                  <div className="h-10 w-1/2 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default HomeLoading;
