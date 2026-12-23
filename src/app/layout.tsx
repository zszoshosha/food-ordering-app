import type { Metadata } from "next";
import { Cairo, Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/redux/provider";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";
import { getCurrentLocale } from "@/lib/getCurrentLocale";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";

/**
 * Body font configuration for the application.
 */
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700", "800"],
  preload: true,
});

/**
 * Display font configuration used by headings and hero text.
 */
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  preload: false,
});

/**
 * Arabic font: Manrope/Playfair have no Arabic glyphs, so Arabic text
 * would fall back to system fonts. Cairo covers Arabic + Latin and is
 * applied via globals.css when <html lang="ar">.
 */
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  weight: ["400", "500", "600", "700", "800"],
  preload: false,
});

/**
 * Fallback metadata for non-locale routes (e.g. root 404). The root
 * layout has no locale param, so this stays English; every /[locale]
 * route overrides it with localized metadata from the locale layout
 * and page-level generateMetadata.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Pizza Palace - Delicious Pizza Delivery",
  description:
    "Order authentic Italian pizzas and delicious food online. Fast delivery with fresh quality ingredients.",
  openGraph: {
    title: "Pizza Palace - Delicious Pizza Delivery",
    description:
      "Order authentic Italian pizzas and delicious food online. Fast delivery with fresh quality ingredients.",
    siteName: "Pizza Palace",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1400, height: 935 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pizza Palace - Delicious Pizza Delivery",
    description:
      "Order authentic Italian pizzas and delicious food online. Fast delivery with fresh quality ingredients.",
    images: [DEFAULT_OG_IMAGE],
  },
  verification: {
    google: "O8Z4g9fWMHQRFM0wOIrvlJhRXDHQ4RUzbFWRvd86o00",
  },
};

/**
 * RootLayout component wraps the entire application.
 *
 * Note: Header and Footer have been moved to the [locale] layout
 * so they can access the current locale for translations and RTL support.
 * This root layout only provides the HTML shell, fonts, and Redux store.
 *
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - Child components to render.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getCurrentLocale();
  const isArabic = locale === "ar";
  return (
    <html lang={locale || "en"} dir={isArabic ? "rtl" : "ltr"}>
      <body
        className={`${manrope.variable} ${playfairDisplay.variable} ${cairo.variable} ${manrope.className}`}
      >
        {/* ReduxProvider wraps everything to enable global state (cart, etc.) */}
        <ReduxProvider>
          {children}
          <Toaster />
        </ReduxProvider>
      </body>
    </html>
  );
}
