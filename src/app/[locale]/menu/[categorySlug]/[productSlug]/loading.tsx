/**
 * Product detail loading skeleton: square image beside title,
 * description and price panel, mirroring the product page card.
 */
const ProductLoading = () => {
  return (
    <main className="page-surface min-h-screen py-10 md:py-14" aria-busy="true">
      <section className="container mx-auto px-4">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 rounded-2xl border border-border/60 bg-white/70 p-6 shadow-sm md:grid-cols-2 md:p-8">
          <div className="aspect-square animate-pulse rounded-xl bg-muted" />
          <div className="flex flex-col justify-center space-y-4">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-10 w-4/5 animate-pulse rounded bg-muted" />
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
            <div className="space-y-2 rounded-xl border border-border/60 p-4">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-32 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductLoading;
