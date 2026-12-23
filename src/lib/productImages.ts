/**
 * Demo food photography for Pizza Palace (a fictional restaurant).
 *
 * Photos are Unsplash stock images downloaded into
 * `public/assets/images/food/` as optimized WebP files; sources and the
 * Unsplash licence are credited in the README ("Imagery" section).
 *
 * Products live in the database and carry their own `image` URL (admin
 * uploads go to Cloudinary). `resolveProductImage` respects a real stored
 * image and only falls back to the bundled demo photography when the stored
 * value is empty, a known placeholder, or a watermarked stock preview —
 * matching first by product name/slug keywords, then by category. That way
 * the live menu looks complete without touching the production database,
 * and any image an admin uploads later still wins.
 */

const FOOD = "/assets/images/food";

export const HERO_IMAGE = `${FOOD}/hero-margherita.webp`;
export const ABOUT_IMAGES = {
  interior: `${FOOD}/restaurant-interior.webp`,
  ingredients: `${FOOD}/fresh-ingredients.webp`,
} as const;

/** Category key (Prisma `ProductCategory`, plus "ALL") -> demo photo. */
export const CATEGORY_IMAGES: Record<string, string> = {
  ALL: HERO_IMAGE,
  CLASSIC: `${FOOD}/category-classic.webp`,
  SPECIALTY: `${FOOD}/category-specialty.webp`,
  VEGETARIAN: `${FOOD}/category-vegetarian.webp`,
  MEAT: `${FOOD}/category-meat.webp`,
  SEAFOOD: `${FOOD}/category-seafood.webp`,
};

/** Ordered keyword rules matched against the product name + slug. */
const NAME_IMAGE_RULES: ReadonlyArray<readonly [RegExp, string]> = [
  [/margherita|مارغريتا|مارجريتا/, `${FOOD}/margherita.webp`],
  [/pepperoni|بيبروني/, `${FOOD}/pepperoni.webp`],
  [/spinach|feta|سبانخ/, `${FOOD}/spinach-feta.webp`],
  [/napoli|napolitana|نابولي/, `${FOOD}/napoli.webp`],
  [/four[\s-]?cheese|4[\s-]?cheese|أربع.*جبن|اربعة.*جبن/, `${FOOD}/four-cheese.webp`],
  [/supreme|سوبريم/, `${FOOD}/supreme.webp`],
  [/chicken|دجاج|فراخ/, `${FOOD}/bbq-chicken.webp`],
  [/meat|beef|sausage|لحوم|لحم|سجق/, `${FOOD}/meat-feast.webp`],
  [/salmon|سلمون|سالمون/, `${FOOD}/grilled-salmon.webp`],
  [/seafood|shrimp|prawn|جمبري|روبيان|بحري/, `${FOOD}/seafood-pasta.webp`],
  [/pasta|spaghetti|penne|مكرونة|معكرونة|باستا/, `${FOOD}/seafood-pasta.webp`],
  [/veggie|vegetarian|garden|farmhouse|خضار|نباتي/, `${FOOD}/garden-veggie.webp`],
  [/cheese|جبن/, `${FOOD}/cheese.webp`],
  [/special|palace|خاص|القصر/, `${FOOD}/palace-special.webp`],
  [/pizza|بيتزا/, `${FOOD}/farmhouse-veggie.webp`],
];

/** Stored values that are not real product photography. */
const PLACEHOLDER_PATTERN =
  /watermark|placeholder|placehold|dummyimage|via\.placeholder|\/margherita\.jpg/i;

export type ProductImageSource = {
  name?: string | null;
  slug?: string | null;
  category?: string | null;
  image?: string | null;
};

/**
 * Returns the image URL to display for a product: the stored image when it
 * is a real one, otherwise bundled demo photography matched by name, then
 * category, then the hero shot.
 */
export function resolveProductImage(product: ProductImageSource): string {
  const stored = product.image?.trim();
  if (stored && !PLACEHOLDER_PATTERN.test(stored)) {
    return stored;
  }

  const haystack = `${product.name ?? ""} ${product.slug ?? ""}`.toLowerCase();
  for (const [pattern, image] of NAME_IMAGE_RULES) {
    if (pattern.test(haystack)) {
      return image;
    }
  }

  const category = String(product.category ?? "").toUpperCase();
  return CATEGORY_IMAGES[category] ?? HERO_IMAGE;
}
