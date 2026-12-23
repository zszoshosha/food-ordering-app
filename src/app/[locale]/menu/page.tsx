import Link from "next/link";
import { ProductCategory } from "@prisma/client";
import MainHeading from "@/components/main-heading";
import Menu from "@/components/menu";
import { db, withPrismaRetry } from "@/lib/prisma";
import { ProductWithRelations } from "@/types/Product";
import { getTranslations } from "next-intl/server";
import { formatNumber } from "@/lib/formatters";

type MenuPageParams = {
  locale: string;
};

type MenuPageSearchParams = {
  search?: string;
  category?: string;
  page?: string;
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

const CATEGORY_ICONS: Record<string, string> = {
  ALL: "🍕",
  CLASSIC: "🍕",
  SPECIALTY: "⭐",
  VEGETARIAN: "🥗",
  MEAT: "🥓",
  SEAFOOD: "🦐",
};

// Category labels come from menu.categories.* in the locale files.
const CATEGORY_LABEL_KEYS: Record<string, string> = {
  ALL: "categories.allPizzas",
  CLASSIC: "categories.classic",
  SPECIALTY: "categories.specialty",
  VEGETARIAN: "categories.vegetarian",
  MEAT: "categories.meat",
  SEAFOOD: "categories.seafood",
};

const isMenuCategory = (value: string): value is ProductCategory =>
  DEFAULT_CATEGORY_IDS.includes(value as ProductCategory);

const buildMenuHref = (
  locale: string,
  options: {
    search: string;
    category: string;
    page: number;
  },
) => {
  const params = new URLSearchParams();

  if (options.search) {
    params.set("search", options.search);
  }

  if (options.category !== "ALL") {
    params.set("category", options.category);
  }

  if (options.page > 1) {
    params.set("page", String(options.page));
  }

  const query = params.toString();
  return query ? `/${locale}/menu?${query}` : `/${locale}/menu`;
};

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
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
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

        <div className="mt-8 mb-6 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-4 max-w-4xl mx-auto">
          <form action={`/${locale}/menu`} method="get" className="contents">
            <input type="hidden" name="category" value={category} />
            <input type="hidden" name="page" value="1" />
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder={t("searchPlaceholder")}
              className="w-full h-11 rounded-xl border border-border bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
              aria-label={t("searchAria")}
            />
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-1">
            <div className="h-11 rounded-xl border border-border bg-white/70 px-3 text-sm text-muted-foreground flex items-center">
              {tCommon("pageOf", {
                page: formatNumber(safePage, locale),
                total: formatNumber(totalPages, locale),
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categoryOptions.map((categoryId) => {
            const href = buildMenuHref(locale, {
              search,
              category: categoryId,
              page: 1,
            });
            const isActive = category === categoryId;

            return (
              <Link
                key={categoryId}
                href={href}
                className={`inline-flex min-w-30 items-center justify-center rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white/70 text-foreground hover:border-primary hover:text-primary"
                }`}
              >
                <span className="me-2">{CATEGORY_ICONS[categoryId]}</span>
                {categoryLabel(categoryId)}
              </Link>
            );
          })}
        </div>

        <div className="mb-6 text-center text-sm text-muted-foreground">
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
        </div>

        {products.length > 0 ? (
          <Menu items={products} />
        ) : (
          <div className="text-center py-16">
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
