import { formatCurrency } from "@/lib/formatters";
import Image from "next/image";
import AddToCartButton from "./AddToCartButton";
import QuickAddButton from "./QuickAddButton";
import { ProductWithRelations } from "@/types/Product";
import { useLocale, useTranslations } from "next-intl";
import { resolveProductImage } from "@/lib/productImages";

/**
 * Displays a single product card in the menu grid.
 * Image, name, starting price, short description, one-tap quick add,
 * and a customize action (size/extras dialog).
 * @param {ProductWithRelations} item - Product to render.
 */
const MenuItem = ({ item }: { item: ProductWithRelations }) => {
  const t = useTranslations("menu");
  const locale = useLocale();
  const basePrice = Number(item.basePrice || 0);
  const minSizePrice = item.sizes.length
    ? Math.min(...item.sizes.map((size) => Number(size.price || 0)))
    : 0;
  const startingPrice = basePrice + minSizePrice;
  const categoryKey = `categories.${String(item.category).toLowerCase()}`;

  return (
    <li className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-4/3 w-full overflow-hidden bg-gradient-to-br from-primary/5 to-amber-100/50 dark:to-amber-950/20">
        <Image
          src={resolveProductImage(item)}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute start-3 top-3 rounded-full bg-background/90 px-3 py-1 text-sm font-bold text-primary shadow-sm backdrop-blur">
          {t("from")} {formatCurrency(startingPrice, locale)}
        </span>
        {t.has(categoryKey) ? (
          <span className="absolute end-3 top-3 rounded-full bg-foreground/70 px-3 py-1 text-xs font-medium text-background shadow-sm backdrop-blur">
            {t(categoryKey)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h4 className="line-clamp-1 font-display text-xl font-semibold">
          {item.name}
        </h4>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {item.description}
        </p>
        <p className="mb-5 mt-2 flex-1 text-xs font-medium text-muted-foreground">
          {item.extras.length > 0
            ? t("extrasCount", { count: item.extras.length })
            : "\u00a0"}
        </p>
        <div className="flex items-center gap-2">
          <QuickAddButton item={item} />
          <AddToCartButton item={item} />
        </div>
      </div>
    </li>
  );
};

export default MenuItem;
