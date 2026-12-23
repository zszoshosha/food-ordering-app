import Bestsellers from "./_components/Bestsellers";
import Categories from "./_components/Categories";
import Hero from "./_components/Hero";
import About from "./_components/About";
import Contact from "./_components/Contact";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildLocalizedMetadata, SITE_URL } from "@/lib/seo";

type PostalAddressSchema = {
  "@type": "PostalAddress";
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
};

type OpeningHoursSpecificationSchema = {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string[];
  opens: string;
  closes: string;
};

type RestaurantSchema = {
  "@context": "https://schema.org";
  "@type": "Restaurant";
  name: string;
  image: string[];
  address: PostalAddressSchema;
  priceRange: string;
  openingHoursSpecification: OpeningHoursSpecificationSchema[];
};

const restaurantJsonLd: RestaurantSchema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Pizza Palace",
  image: [SITE_URL + "/assets/images/food/hero-margherita.webp"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "123 Main Street",
    addressLocality: "Cairo",
    addressRegion: "Cairo Governorate",
    postalCode: "11511",
    addressCountry: "EG",
  },
  priceRange: "EGP 80 - EGP 500",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "10:00",
      closes: "23:00",
    },
  ],
};

const toJsonLdString = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");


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
    path: "",
    title: t("homeTitle"),
    description: t("homeDescription"),
    siteName: tCommon("brand"),
    absoluteTitle: true,
  });
}

/**
 * Home page component.
 * Renders the main landing page with Hero, Bestsellers, About, and Contact sections.
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdString(restaurantJsonLd) }}
      />

      <main>
        <Hero />
        <Categories />
        <Bestsellers />
        <About />
        <Contact />
      </main>
    </>
  );
}
