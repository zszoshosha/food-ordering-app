import type { MetadataRoute } from "next";
import { getProductsByDb } from "@/server/db/product";
import { defaultLocale, locales } from "@/i18n/config";
import { SITE_URL } from "@/lib/seo";
import { slugify } from "@/lib/utils";

/**
 * Localized sitemap: one entry per locale for each public route, with
 * hreflang alternates pointing at the other locale. Auth-gated routes
 * (cart, profile, orders, admin) are intentionally excluded.
 */
const localizedEntry = (
  path: string,
  options: {
    lastModified: Date;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  },
): MetadataRoute.Sitemap =>
  locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    lastModified: options.lastModified,
    changeFrequency: options.changeFrequency,
    priority: options.priority,
    alternates: {
      languages: {
        ...Object.fromEntries(
          locales.map((supportedLocale) => [
            supportedLocale,
            `${SITE_URL}/${supportedLocale}${path}`,
          ]),
        ),
        "x-default": `${SITE_URL}/${defaultLocale}${path}`,
      },
    },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    ...localizedEntry("", {
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    }),
    ...localizedEntry("/menu", {
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    }),
    ...localizedEntry("/about", {
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    }),
    ...localizedEntry("/contact", {
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  ];

  // A database outage should not take the whole sitemap down.
  const products = await getProductsByDb().catch(() => []);

  const dynamicProductRoutes: MetadataRoute.Sitemap = products
    .filter((product) => product.slug)
    .flatMap((product) => {
      const categorySlug =
        product.categorySlug || slugify(String(product.category));
      return localizedEntry(`/menu/${categorySlug}/${product.slug}`, {
        lastModified: product.updateAt ?? product.createdAt ?? now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    });

  return [...staticRoutes, ...dynamicProductRoutes];
}
