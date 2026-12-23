/**
 * Locale Layout
 *
 * This layout wraps all pages under /[locale]/ (e.g., /en/menu, /ar/about).
 * It is responsible for:
 * 1. Validating that the locale in the URL is supported
 * 2. Loading the translation messages for that locale
 * 3. Providing translations to all child components via NextIntlClientProvider
 * 4. Setting the text direction (RTL for Arabic, LTR for others)
 * 5. Rendering the shared Header and Footer around page content
 */
import Footer from "@/components/footer";
import Header from "@/components/header";
import { locales } from "@/i18n/config";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { buildLocalizedMetadata, SITE_URL } from "@/lib/seo";
import { notFound } from "next/navigation";

type LocaleLayoutParams = {
  locale: string;
};

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<LocaleLayoutParams>;
}>;

/**
 * Default localized metadata for every locale route: title template,
 * description, Open Graph and Twitter card in the active language.
 * Individual pages override title/description and set their own
 * canonical + hreflang alternates (see buildLocalizedMetadata), so no
 * canonical is set here — inheriting the home canonical on subpages
 * would point search engines at the wrong URL.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleLayoutParams>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const brand = tCommon("brand");

  const defaults = buildLocalizedMetadata({
    locale,
    path: "",
    title: t("homeTitle"),
    description: t("homeDescription"),
    siteName: brand,
    absoluteTitle: true,
  });

  return {
    ...defaults,
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("homeTitle"),
      template: `%s | ${brand}`,
    },
    // Canonical/hreflang and og:url belong to each page, not the layout.
    alternates: undefined,
    openGraph: { ...defaults.openGraph, url: undefined },
    verification: {
      google: "O8Z4g9fWMHQRFM0wOIrvlJhRXDHQ4RUzbFWRvd86o00",
    },
  };
}

/**
 * Generate static params for all supported locales.
 * This enables Next.js to statically generate pages for each locale at build time.
 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // If the locale is not in our supported list, show 404
  if (!locales.includes(locale as (typeof locales)[number])) {
    notFound();
  }

  // Set the locale for server-side rendering of this request
  setRequestLocale(locale);
  // Load all translation messages for the current locale
  const messages = await getMessages();
  const isArabic = locale === "ar";

  return (
    // NextIntlClientProvider makes translations available to all client components
    <NextIntlClientProvider locale={locale} messages={messages}>
      {/* Set text direction: RTL for Arabic, LTR for all other languages */}
      <div dir={isArabic ? "rtl" : "ltr"}>
        <Header />
        {children}
        <Footer />
      </div>
    </NextIntlClientProvider>
  );
}
