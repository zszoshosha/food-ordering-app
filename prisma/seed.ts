import { PrismaClient, ProductCategory, ProductSize, Extraingredient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Demo menu for Pizza Palace, a fictional restaurant.
 *
 * Product photos are bundled Unsplash stock images served from
 * `public/assets/images/food/` (see the README "Imagery" section for
 * sources/licence), so a freshly seeded database renders a full menu
 * with no external image host. Re-running the seed refreshes each
 * product's name/description/image/price/category by slug and never
 * duplicates products, sizes, or extras.
 */
const FOOD = '/assets/images/food';

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  image: string;
  basePrice: number;
  category: ProductCategory;
};

const PRODUCTS: SeedProduct[] = [
  {
    slug: 'margherita-pizza',
    name: 'Margherita Pizza',
    description: 'Classic Margherita with fresh mozzarella, tomato sauce, basil, and a drizzle of olive oil.',
    image: `${FOOD}/margherita.webp`,
    basePrice: 12.99,
    category: ProductCategory.CLASSIC,
  },
  {
    slug: 'cheese-lovers-pizza',
    name: 'Cheese Lovers Pizza',
    description: 'Golden mozzarella over rich tomato sauce on a hand-stretched, stone-baked crust.',
    image: `${FOOD}/cheese.webp`,
    basePrice: 13.49,
    category: ProductCategory.CLASSIC,
  },
  {
    slug: 'napoli-pizza',
    name: 'Napoli Pizza',
    description: 'Tomato, mozzarella, black olives, and fresh basil, finished with extra-virgin olive oil.',
    image: `${FOOD}/napoli.webp`,
    basePrice: 14.99,
    category: ProductCategory.CLASSIC,
  },
  {
    slug: 'four-cheese-pizza',
    name: 'Four Cheese Pizza',
    description: 'Mozzarella, cheddar, parmesan, and gorgonzola melted into one bubbling, stretchy layer.',
    image: `${FOOD}/four-cheese.webp`,
    basePrice: 16.99,
    category: ProductCategory.SPECIALTY,
  },
  {
    slug: 'supreme-pizza',
    name: 'Supreme Pizza',
    description: 'Peppers, olives, onions, mushrooms, and seasoned beef over mozzarella and tomato sauce.',
    image: `${FOOD}/supreme.webp`,
    basePrice: 17.99,
    category: ProductCategory.SPECIALTY,
  },
  {
    slug: 'palace-special-pizza',
    name: 'Palace Special Pizza',
    description: 'Our house combination of mixed toppings, herbs, and mozzarella on a rustic wooden-board crust.',
    image: `${FOOD}/palace-special.webp`,
    basePrice: 18.49,
    category: ProductCategory.SPECIALTY,
  },
  {
    slug: 'garden-veggie-pizza',
    name: 'Garden Veggie Pizza',
    description: 'Cherry tomatoes, peppers, olives, red onion, and herbs over a light tomato base.',
    image: `${FOOD}/garden-veggie.webp`,
    basePrice: 14.49,
    category: ProductCategory.VEGETARIAN,
  },
  {
    slug: 'spinach-feta-pizza',
    name: 'Spinach & Feta Pizza',
    description: 'Wilted spinach, crumbled feta, mozzarella, and a touch of garlic oil.',
    image: `${FOOD}/spinach-feta.webp`,
    basePrice: 15.49,
    category: ProductCategory.VEGETARIAN,
  },
  {
    slug: 'farmhouse-veggie-pizza',
    name: 'Farmhouse Veggie Pizza',
    description: 'Seasonal vegetables, sweet peppers, and mozzarella baked in a deep pan until crisp at the edges.',
    image: `${FOOD}/farmhouse-veggie.webp`,
    basePrice: 14.99,
    category: ProductCategory.VEGETARIAN,
  },
  {
    slug: 'pepperoni-pizza',
    name: 'Pepperoni Pizza',
    description: 'Double pepperoni with crisped edges over mozzarella and our signature tomato sauce.',
    image: `${FOOD}/pepperoni.webp`,
    basePrice: 15.99,
    category: ProductCategory.MEAT,
  },
  {
    slug: 'meat-feast-pizza',
    name: 'Meat Feast Pizza',
    description: 'Seasoned beef, sausage, and olives piled over mozzarella for serious meat lovers.',
    image: `${FOOD}/meat-feast.webp`,
    basePrice: 18.99,
    category: ProductCategory.MEAT,
  },
  {
    slug: 'bbq-chicken-pizza',
    name: 'BBQ Chicken Pizza',
    description: 'Grilled chicken, red onion, and mozzarella over a smoky barbecue base.',
    image: `${FOOD}/bbq-chicken.webp`,
    basePrice: 16.49,
    category: ProductCategory.MEAT,
  },
  {
    slug: 'seafood-pasta',
    name: 'Seafood Pasta',
    description: 'Pasta tossed with shrimp, mussels, garlic, herbs, and a squeeze of lemon.',
    image: `${FOOD}/seafood-pasta.webp`,
    basePrice: 17.49,
    category: ProductCategory.SEAFOOD,
  },
  {
    slug: 'grilled-salmon',
    name: 'Grilled Salmon',
    description: 'Char-grilled salmon fillet with lemon and herbs, served straight from the grill.',
    image: `${FOOD}/grilled-salmon.webp`,
    basePrice: 19.99,
    category: ProductCategory.SEAFOOD,
  },
];

const CATEGORIES = [
  { name: 'Classic', slug: 'classic' },
  { name: 'Specialty', slug: 'specialty' },
  { name: 'Vegetarian', slug: 'vegetarian' },
  { name: 'Meat Lovers', slug: 'meat' },
  { name: 'Seafood', slug: 'seafood' },
];

async function main() {
  console.log('Starting demo database seed...');

  console.log('Seeding categories...');
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
  }

  console.log(`Seeding ${PRODUCTS.length} demo products...`);
  for (const [index, product] of PRODUCTS.entries()) {
    const categorySlug = product.category.toLowerCase();
    await prisma.product.upsert({
      where: { slug: product.slug },
      // Refresh presentation fields on re-seed; sizes/extras are only
      // created once so re-running never duplicates them.
      update: {
        name: product.name,
        description: product.description,
        image: product.image,
        basePrice: product.basePrice,
        category: product.category,
        categorySlug,
        order: index + 1,
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        image: product.image,
        basePrice: product.basePrice,
        category: product.category,
        categorySlug,
        order: index + 1,
        sizes: {
          create: [
            { name: ProductSize.SMALL, price: 0 },
            { name: ProductSize.MEDIUM, price: 3.5 },
            { name: ProductSize.LARGE, price: 6.0 },
          ],
        },
        extras: {
          create: [
            { name: Extraingredient.CHEESE, price: 1.5 },
            { name: Extraingredient.MUSHROOMS, price: 1.0 },
            { name: Extraingredient.PEPPERS, price: 0.75 },
          ],
        },
      },
    });
    console.log(`  ${index + 1}. ${product.name} (${product.category})`);
  }

  console.log('Database seeding complete!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error during database seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
