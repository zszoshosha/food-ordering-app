import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { SearchX, X } from "lucide-react";
import { ProductCategory } from "@prisma/client";
import MainHeading from "@/components/main-heading";
import Menu from "@/components/menu";
import SearchBar from "@/components/menu/SearchBar";
import SortSelect, { type MenuSort } from "@/components/menu/SortSelect";
import { db, withPrismaRetry } from "@/lib/prisma";
import { ProductWithRelations } from "@/types/Product";
import { getTranslations } from "next-intl/server";
import { formatNumber } from "@/lib/formatters";
import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo";
import { CATEGORY_IMAGES } from "@/lib/productImages";

type MenuPageParams = {
  locale: string;
};

type MenuPageSearchParams = {
  search?: string;
  category?: string;
  page?: string;
  sort?: string;
};

type MenuPageProps = {
  params: Promise<MenuPageParams>;
  searchParams: Promise<MenuPageSearchParams>;
};

const ITEMS_PER_PAGE = 6;

const DEFAULT_CATEGORY_IDS = [
  "CLASSIC",
  "SPECIALTY",
  "VEGETARIAN",
  "MEAT",
  "SEAFOOD",
] as const;

// Category labels come from menu.categories.* in the locale files.
const CATEGORY_LABEL_KEYS: Record<string, string> = {
  ALL: "categories.allPizzas",
  CLASSIC: "categories.classic",
  SPECIALTY: "categories.specialty",
  VEGETARIAN: "categories.vegetarian",
  MEAT: "categories.meat",
  SEAFOOD: "categories.seafood",
};

const MENU_SORTS: MenuSort[] = [
  "default",
  "nameAsc",
  "nameDesc",
  "priceAsc",
  "priceDesc",
];

const isMenuCategory = (value: string): value is ProductCategory =>
  DEFAULT_CATEGORY_IDS.includes(value as ProductCategory);

const buildMenuHref = (
  locale: string,
  options: {
    search: string;
    category: string;
    page: number;
    sort?: MenuSort;
  },
) => {
  const params = new URLSearchParams();

  if (options.search) {
    params.set("search", options.search);
  }

  if (options.category !== "ALL") {
    params.set("category", options.category);
  }

  if (options.sort && options.sort !== "default") {
    params.set("sort", options.sort);
  }

  if (options.page > 1) {
    params.set("page", String(options.page));
  }

  const query = params.toString();
  return query ? `/${locale}/menu?${query}` : `/${locale}/menu`;
};


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  return buildLocalizedMetadata({
    locale,
    path: "/menu",
    title: t("menuTitle"),
    description: t("menuDescription"),
    siteName: tCommon("brand"),
  });
}

export default async function MenuPage({
  params,
  searchParams,
}: MenuPageProps) {
  const [{ locale }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);

  const search = resolvedSearchParams.search?.trim() ?? "";
  const requestedCategory =
    resolvedSearchParams.category?.trim().toUpperCase() ?? "ALL";
  const category =
    requestedCategory === "ALL" || isMenuCategory(requestedCategory)
      ? requestedCategory
      : "ALL";

  const requestedSort = resolvedSearchParams.sort?.trim() ?? "default";
  const sort: MenuSort = MENU_SORTS.includes(requestedSort as MenuSort)
    ? (requestedSort as MenuSort)
    : "default";

  const requestedPage = Number.parseInt(resolvedSearchParams.page ?? "1", 10);
  const currentPage =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const where = {
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              description: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
    ...(category !== "ALL"
      ? {
          category: category as ProductCategory,
        }
      : {}),
  };

  const totalItems = await withPrismaRetry(() => db.product.count({ where }));
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const products: ProductWithRelations[] = await withPrismaRetry(() =>
    db.product.findMany({
      where,
      include: {
        sizes: true,
        extras: true,
      },
      orderBy:
        sort === "nameAsc"
          ? [{ name: "asc" }]
          : sort === "nameDesc"
            ? [{ name: "desc" }]
            : sort === "priceAsc"
              ? [{ basePrice: "asc" }]
              : sort === "priceDesc"
                ? [{ basePrice: "desc" }]
                : [{ order: "asc" }, { createdAt: "desc" }],
      skip: (safePage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
  );

  const categoryOptions = ["ALL", ...DEFAULT_CATEGORY_IDS];
  const t = await getTranslations("menu");
  const tCommon = await getTranslations("common");
  const categoryLabel = (id: string) =>
    CATEGORY_LABEL_KEYS[id] ? t(CATEGORY_LABEL_KEYS[id]) : id;

  return (
    <main className="py-10 md:py-14 page-surface">
      <div className="container mx-auto px-4">
        <MainHeading title={t("title")} subTitle={t("explore")} />

        <div className="mt-8 mb-6 grid grid-cols-1 gap-4 md:grid-cols-[1fr_240px] max-w-4xl mx-auto">
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-11 w-full animate-pulse rounded-xl border border-border bg-white/60"
              />
            }
          >
            <SearchBar />
          </Suspense>
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-11 w-full animate-pulse rounded-xl border border-border bg-white/60"
              />
            }
          >
            <SortSelect value={sort} />
          </Suspense>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categoryOptions.map((categoryId) => {
            const href = buildMenuHref(locale, {
              search,
              category: categoryId,
              page: 1,
              sort,
            });
            const isActive = category === categoryId;

            return (
              <Link
                key={categoryId}
                href={href}
                aria-current={isActive ? "true" : undefined}
                className={`inline-flex min-w-30 items-center justify-center rounded-full border px-5 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  isActive
                    ? "border-primary bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/25"
                    : "border-border bg-white/70 text-foreground hover:-translate-y-0.5 hover:border-primary hover:text-primary"
                }`}
              >
                <span className="relative me-2 h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                  <Image
                    src={CATEGORY_IMAGES[categoryId] ?? CATEGORY_IMAGES.ALL}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
                {categoryLabel(categoryId)}
              </Link>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="mb-6 flex flex-col items-center gap-3 text-center text-sm text-muted-foreground"
        >
          <p>
            {t("showingItems", {
              shown: formatNumber(products.length, locale),
              total: formatNumber(totalItems, locale),
            })}
            {search ? (
              <>
                {" "}
                <span className="font-semibold text-foreground">
                  {t("showingFor", { search })}
                </span>
              </>
            ) : null}
            {category !== "ALL" ? (
              <>
                {" "}
                <span className="font-semibold text-foreground">
                  {t("showingIn", { category: categoryLabel(category) })}
                </span>
              </>
            ) : null}
          </p>

          {search || category !== "ALL" ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="font-medium">{t("activeFilters")}:</span>
              {search ? (
                <Link
                  href={buildMenuHref(locale, {
                    search: "",
                    category,
                    page: 1,
                    sort,
                  })}
                  aria-label={`${t("clearSearch")}: ${search}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  &ldquo;{search}&rdquo;
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}
              {category !== "ALL" ? (
                <Link
                  href={buildMenuHref(locale, {
                    search,
                    category: "ALL",
                    page: 1,
                    sort,
                  })}
                  aria-label={`${t("clearCategory")}: ${categoryLabel(category)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  {categoryLabel(category)}
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}
              <Link
                href={`/${locale}/menu`}
                className="text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-primary hover:underline"
              >
                {t("resetFilters")}
              </Link>
            </div>
          ) : null}
        </div>

        {products.length > 0 ? (
          <Menu items={products} />
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-border bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <SearchX className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {t("noProducts")}
            </h3>
            <p className="text-gray-600 mb-6">{t("noProductsHint")}</p>
            <Link
              href={`/${locale}/menu`}
              className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {t("resetFilters")}
            </Link>
          </div>
        )}

        <div className="mt-10 flex items-center justify-between gap-4 flex-wrap">
          <div className="text-sm text-muted-foreground">
            {tCommon("pageOf", {
              page: formatNumber(safePage, locale),
              total: formatNumber(totalPages, locale),
            })}
          </div>
          <div className="flex items-center gap-3">
            {safePage > 1 ? (
              <Link
                href={buildMenuHref(locale, {
                  search,
                  category,
                  page: safePage - 1,
                  sort,
                })}
                className="inline-flex items-center justify-center rounded-full border border-border bg-white/70 px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
              >
                {tCommon("previous")}
              </Link>
            ) : (
              <span className="inline-flex items-center justify-center rounded-full border border-border bg-white/40 px-4 py-2 text-sm font-medium text-muted-foreground">
                {tCommon("previous")}
              </span>
            )}

            {safePage < totalPages ? (
              <Link
                href={buildMenuHref(locale, {
                  search,
                  category,
                  page: safePage + 1,
                  sort,
                })}
                className="inline-flex items-center justify-center rounded-full border border-border bg-white/70 px-4 py-2 text-sm font-medium hover:border-primary hover:text-primary"
              >
                {tCommon("next")}
              </Link>
            ) : (
              <span className="inline-flex items-center justify-center rounded-full border border-border bg-white/40 px-4 py-2 text-sm font-medium text-muted-foreground">
                {tCommon("next")}
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
