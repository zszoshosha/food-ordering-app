import Image from "next/image";
import { useTranslations } from "next-intl";
import MainHeading from "@/components/main-heading";
import Link from "@/components/link";
import { Routes } from "@/constants/enums";
import { CATEGORY_IMAGES } from "@/lib/productImages";

/**
 * Category photo cards on the homepage. Each card links to the menu
 * pre-filtered by that category (`/menu?category=CLASSIC`, ...).
 * Labels reuse the existing `menu.categories.*` translations.
 */
const CATEGORIES = [
  { id: "CLASSIC", labelKey: "categories.classic" },
  { id: "SPECIALTY", labelKey: "categories.specialty" },
  { id: "VEGETARIAN", labelKey: "categories.vegetarian" },
  { id: "MEAT", labelKey: "categories.meat" },
  { id: "SEAFOOD", labelKey: "categories.seafood" },
] as const;

const Categories = () => {
  const t = useTranslations("categoriesSection");
  const tMenu = useTranslations("menu");

  return (
    <section className="section-gap">
      <div className="container">
        <div className="mb-10 text-center">
          <MainHeading title={t("title")} subTitle={t("subtitle")} />
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <Link
                href={`/${Routes.MENU}?category=${category.id}`}
                className="group relative block aspect-4/5 overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:aspect-square lg:aspect-4/5"
              >
                <Image
                  src={CATEGORY_IMAGES[category.id]}
                  alt={tMenu(category.labelKey)}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                />
                <span className="absolute inset-x-0 bottom-0 p-4 text-start font-display text-lg font-semibold text-white">
                  {tMenu(category.labelKey)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Categories;
