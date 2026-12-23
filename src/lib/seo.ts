import type { Metadata } from "next";
import { defaultLocale, locales } from "@/i18n/config";

/**
 * Shared SEO helpers: one canonical site URL and one place that builds
 * localized metadata (canonical + hreflang alternates, Open Graph,
 * Twitter card) so every locale page stays consistent.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://food-ordering-app-one-phi.vercel.app"
).replace(/\/$/, "");

export const DEFAULT_OG_IMAGE = "/assets/images/food/hero-margherita.webp";

const OG_LOCALES: Record<string, string> = {
  ar: "ar_EG",
  en: "en_US",
};

type LocalizedMetadataOptions = {
  locale: string;
  /** Path after the locale segment, e.g. "" for home or "/menu". */
  path: string;
  title: string;
  description: string;
  siteName: string;
  /** Absolute or root-relative image URL; defaults to the hero pizza. */
  image?: string;
  imageAlt?: string;
  /** Skip the layout title template (title already contains the brand). */
  absoluteTitle?: boolean;
};

export function buildLocalizedMetadata({
  locale,
  path,
  title,
  description,
  siteName,
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  absoluteTitle = false,
}: LocalizedMetadataOptions): Metadata {
  const languages = Object.fromEntries(
    locales.map((supportedLocale) => [
      supportedLocale,
      `/${supportedLocale}${path}`,
    ]),
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: {
        ...languages,
        "x-default": `/${defaultLocale}${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      siteName,
      locale: OG_LOCALES[locale] ?? OG_LOCALES[defaultLocale],
      alternateLocale: locales
        .filter((supportedLocale) => supportedLocale !== locale)
        .map((supportedLocale) => OG_LOCALES[supportedLocale]),
      type: "website",
      images: [
        {
          url: image,
          // Dimensions are only known for the bundled default image.
          ...(image === DEFAULT_OG_IMAGE
            ? { width: 1400, height: 935 }
            : {}),
          alt: imageAlt ?? title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
