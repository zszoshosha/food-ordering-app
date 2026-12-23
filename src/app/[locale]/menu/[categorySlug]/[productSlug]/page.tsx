import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  getMenuCatalogCached,
  getProductBySlugByDb,
} from "@/server/db/product";
import { formatCurrency } from "@/lib/formatters";
import { buildLocalizedMetadata } from "@/lib/seo";
import { slugify } from "@/lib/utils";
import { locales } from "@/i18n/config";
import { resolveProductImage } from "@/lib/productImages";

const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0nNjQwJyBoZWlnaHQ9JzY0MCcgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9J2cnIHgxPScwJyB4Mj0nMScgeTE9JzAnIHkyPScxJz48c3RvcCBvZmZzZXQ9JzAlJyBzdG9wLWNvbG9yPScjZjNlOGQ3Jy8+PHN0b3Agb2Zmc2V0PScxMDAlJyBzdG9wLWNvbG9yPScjZjFkNWMzJy8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9JzY0MCcgaGVpZ2h0PSc2NDAnIGZpbGw9J3VybCgjZyknLz48L3N2Zz4=";

export const revalidate = 3600;

interface MenuProductRouteParams {
  locale: string;
  categorySlug: string;
  productSlug: string;
}

interface MenuProductPageProps {
  params: Promise<MenuProductRouteParams>;
}

export async function generateStaticParams(): Promise<
  MenuProductRouteParams[]
> {
  const products = await getMenuCatalogCached();

  return locales.flatMap((locale) =>
    products
      .filter((product) => Boolean(product.slug))
      .map((product) => ({
        locale,
        categorySlug: product.categorySlug || slugify(String(product.category)),
        productSlug: String(product.slug),
      })),
  );
}

const getProductByRouteSlugs = async (
  categorySlug: string,
  productSlug: string,
) => {
  const product = await getProductBySlugByDb(productSlug);

  if (!product) {
    return null;
  }

  const normalizedCategorySlug =
    product.categorySlug || slugify(String(product.category));

  if (normalizedCategorySlug !== categorySlug) {
    return null;
  }

  return product;
};

export async function generateMetadata({
  params,
}: MenuProductPageProps): Promise<Metadata> {
  const { locale, categorySlug, productSlug } = await params;
  const [product, t, tCommon] = await Promise.all([
    getProductByRouteSlugs(categorySlug, productSlug),
    getTranslations({ locale, namespace: "metadata" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const brand = tCommon("brand");

  if (!product) {
    return {
      title: { absolute: `${t("productNotFoundTitle")} | ${brand}` },
      description: t("productFallbackDescription"),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildLocalizedMetadata({
    locale,
    path: `/menu/${categorySlug}/${productSlug}`,
    title: `${product.name} | ${brand}`,
    description:
      product.description?.trim() || t("productFallbackDescription"),
    siteName: brand,
    image: resolveProductImage(product),
    imageAlt: product.name,
    absoluteTitle: true,
  });
}

export default async function MenuProductPage({
  params,
}: MenuProductPageProps) {
  const { locale, categorySlug, productSlug } = await params;
  const [product, t, tMenu] = await Promise.all([
    getProductByRouteSlugs(categorySlug, productSlug),
    getTranslations({ locale, namespace: "metadata" }),
    getTranslations({ locale, namespace: "menu" }),
  ]);

  if (!product) {
    notFound();
  }

  const category = String(product.category);
  const categoryKey = `categories.${category.toLowerCase()}`;
  const categoryLabel = tMenu.has(categoryKey) ? tMenu(categoryKey) : category;

  return (
    <main className="page-surface min-h-screen py-10 md:py-14">
      <section className="container mx-auto px-4">
        <article className="mx-auto grid max-w-5xl grid-cols-1 gap-8 rounded-2xl border border-border/60 bg-white/70 p-6 shadow-sm backdrop-blur md:grid-cols-2 md:p-8">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            <Image
              src={resolveProductImage(product)}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 92vw, (max-width: 1280px) 50vw, 640px"
              priority
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              quality={80}
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-2 text-sm font-medium uppercase tracking-wide text-primary/80">
              {categoryLabel}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              {product.description || t("productFallbackDescription")}
            </p>

            <div className="mt-6 rounded-xl border border-border/60 bg-background/80 p-4">
              <p className="text-sm text-muted-foreground">{tMenu("from")}</p>
              <p className="text-2xl font-semibold text-foreground">
                {formatCurrency(Number(product.basePrice), locale)}
              </p>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
