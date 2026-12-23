import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api",
          "/api/*",
          // Locale-prefixed private areas (e.g. /en/admin, /ar/cart).
          "/*/admin",
          "/*/admin/*",
          "/*/cart",
          "/*/profile",
          "/*/orders",
          "/*/orders/*",
          "/*/checkout",
          "/*/pay",
          "/*/delivery",
        ],
      },
    ],
    sitemap: SITE_URL + "/sitemap.xml",
  };
}
