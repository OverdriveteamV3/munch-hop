import type { Merchant, Product } from "@/types/domain";

const ZONE = "zone-jackson-heights";

type MerchantSeed = Omit<
  Merchant,
  "zoneId" | "imageUrl" | "coverImageUrl" | "logoUrl"
> & { accent: string };

const merchantSeeds: MerchantSeed[] = [
  {
    id: "merchant-roosevelt-bodega",
    name: "Roosevelt Bodega",
    slug: "roosevelt-bodega",
    category: "Bodega",
    marketplaceCategory: "bodegas",
    description: "Cold drinks, breakfast staples, and late-night snacks.",
    rating: 4.8,
    reviewCount: 312,
    distanceBlocks: 1,
    deliveryEtaMin: 12,
    deliveryEtaMax: 18,
    deliveryFee: 1.99,
    minOrder: 8,
    address: "78-02 Roosevelt Ave",
    isOpen: true,
    popularScore: 96,
    accent: "#16A34A",
  },
  {
    id: "merchant-junction-pizza",
    name: "Junction Pizza House",
    slug: "junction-pizza",
    category: "Pizzeria",
    marketplaceCategory: "pizza",
    description: "NY slices, whole pies, and garlic knots to go.",
    rating: 4.7,
    reviewCount: 528,
    distanceBlocks: 2,
    deliveryEtaMin: 18,
    deliveryEtaMax: 28,
    deliveryFee: 2.49,
    minOrder: 12,
    address: "37-15 Junction Blvd",
    isOpen: true,
    popularScore: 98,
    accent: "#DC2626",
  },
  {
    id: "merchant-la-canasta-grocery",
    name: "La Canasta Grocery",
    slug: "la-canasta",
    category: "Grocery",
    marketplaceCategory: "groceries",
    description: "Produce, pantry staples, and weekend family packs.",
    rating: 4.6,
    reviewCount: 201,
    distanceBlocks: 3,
    deliveryEtaMin: 20,
    deliveryEtaMax: 32,
    deliveryFee: 2.99,
    minOrder: 15,
    address: "83-05 Northern Blvd",
    isOpen: true,
    popularScore: 88,
    accent: "#15803D",
  },
  {
    id: "merchant-alma-taco-truck",
    name: "Alma Taco Truck",
    slug: "alma-taco",
    category: "Food truck",
    marketplaceCategory: "food-trucks",
    description: "Street tacos, horchata, and elote on Roosevelt.",
    rating: 4.9,
    reviewCount: 447,
    distanceBlocks: 2,
    deliveryEtaMin: 14,
    deliveryEtaMax: 22,
    deliveryFee: 1.49,
    minOrder: 10,
    address: "Roosevelt Ave & 80th St",
    isOpen: true,
    popularScore: 99,
    accent: "#D97706",
  },
  {
    id: "merchant-corona-deli",
    name: "Corona Heights Deli",
    slug: "corona-deli",
    category: "Deli",
    marketplaceCategory: "delis",
    description: "Heroes, chopped cheese, and cold cuts sliced to order.",
    rating: 4.5,
    reviewCount: 178,
    distanceBlocks: 4,
    deliveryEtaMin: 16,
    deliveryEtaMax: 26,
    deliveryFee: 2.25,
    minOrder: 10,
    address: "34-12 98th St",
    isOpen: true,
    popularScore: 82,
    accent: "#7C3AED",
  },
  {
    id: "merchant-espiga-bakery",
    name: "Panadería La Espiga",
    slug: "la-espiga",
    category: "Bakery",
    marketplaceCategory: "bakeries",
    description: "Conchas, tres leches, and morning bolillos.",
    rating: 4.9,
    reviewCount: 264,
    distanceBlocks: 2,
    deliveryEtaMin: 11,
    deliveryEtaMax: 20,
    deliveryFee: 1.75,
    minOrder: 9,
    address: "37-65 82nd St",
    isOpen: true,
    popularScore: 94,
    accent: "#CA8A04",
  },
  {
    id: "merchant-cotizacion-cafe",
    name: "Café Cotización",
    slug: "cafe-cotizacion",
    category: "Coffee",
    marketplaceCategory: "coffee",
    description: "Espresso, pour-over, and pastry pairings.",
    rating: 4.8,
    reviewCount: 156,
    distanceBlocks: 1,
    deliveryEtaMin: 10,
    deliveryEtaMax: 15,
    deliveryFee: 1.49,
    minOrder: 7,
    address: "81-04 37th Ave",
    isOpen: true,
    popularScore: 91,
    accent: "#92400E",
  },
  {
    id: "merchant-snack-shack",
    name: "Snack Shack 37",
    slug: "snack-shack",
    category: "Snacks",
    marketplaceCategory: "snacks",
    description: "Chips, candy, and movie-night bundles.",
    rating: 4.4,
    reviewCount: 92,
    distanceBlocks: 3,
    deliveryEtaMin: 13,
    deliveryEtaMax: 19,
    deliveryFee: 1.99,
    minOrder: 6,
    address: "37-22 76th St",
    isOpen: true,
    popularScore: 75,
    accent: "#DB2777",
  },
  {
    id: "merchant-hydration-station",
    name: "Hydration Station",
    slug: "hydration-station",
    category: "Drinks",
    marketplaceCategory: "drinks",
    description: "Sparkling water, sports drinks, and kombucha.",
    rating: 4.6,
    reviewCount: 118,
    distanceBlocks: 2,
    deliveryEtaMin: 12,
    deliveryEtaMax: 17,
    deliveryFee: 1.75,
    minOrder: 6,
    address: "35-20 Leverich St",
    isOpen: true,
    popularScore: 80,
    accent: "#0284C7",
  },
  {
    id: "merchant-home-basics",
    name: "Home Basics Mart",
    slug: "home-basics",
    category: "Household",
    marketplaceCategory: "household",
    description: "Paper goods, detergent, and cleaning essentials.",
    rating: 4.5,
    reviewCount: 143,
    distanceBlocks: 5,
    deliveryEtaMin: 18,
    deliveryEtaMax: 30,
    deliveryFee: 2.75,
    minOrder: 12,
    address: "74-10 Broadway",
    isOpen: true,
    popularScore: 77,
    accent: "#475569",
  },
  {
    id: "merchant-arepa-express",
    name: "Arepa Express Truck",
    slug: "arepa-express",
    category: "Food truck",
    marketplaceCategory: "food-trucks",
    description: "Arepas, tequeños, and cilantro sauce on the side.",
    rating: 4.7,
    reviewCount: 233,
    distanceBlocks: 3,
    deliveryEtaMin: 15,
    deliveryEtaMax: 24,
    deliveryFee: 1.99,
    minOrder: 11,
    address: "34th Ave & 77th St",
    isOpen: false,
    popularScore: 90,
    accent: "#EA580C",
  },
  {
    id: "merchant-night-owl-jackson",
    name: "Night Owl Jackson",
    slug: "night-owl-jackson",
    category: "Bodega",
    marketplaceCategory: "bodegas",
    description: "24-hour essentials, batteries, and hot sandwiches.",
    rating: 4.3,
    reviewCount: 167,
    distanceBlocks: 4,
    deliveryEtaMin: 14,
    deliveryEtaMax: 22,
    deliveryFee: 2.25,
    minOrder: 7,
    address: "40-12 82nd St",
    isOpen: true,
    popularScore: 85,
    accent: "#312E81",
  },
];

function storePaths(slug: string) {
  const base = `/marketplace/stores/${slug}`;
  return {
    imageUrl: `${base}-cover.svg`,
    coverImageUrl: `${base}-cover.svg`,
    logoUrl: `${base}-logo.svg`,
  };
}

export const jacksonHeightsMerchants: Merchant[] = merchantSeeds.map((seed) => {
  const paths = storePaths(seed.slug);
  const { accent, ...rest } = seed;
  void accent;
  return {
    ...rest,
    ...paths,
    zoneId: ZONE,
  };
});

type ProductSeed = {
  merchantId: string;
  menuCategory: string;
  name: string;
  description: string;
  price: number;
  productType: string;
  inStock?: boolean;
  quantityAvailable?: number;
  isPopular?: boolean;
};

const productSeeds: ProductSeed[] = [
  // Roosevelt Bodega
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Breakfast", name: "Bacon Egg Cheese", description: "On a roll with salt, pepper, ketchup optional.", price: 5.5, productType: "sandwich", isPopular: true },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Breakfast", name: "Butter Croissant", description: "Flaky pastry baked fresh overnight.", price: 3.25, productType: "bakery" },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Drinks", name: "Whole Milk 1/2 Gallon", description: "Cold from the back cooler.", price: 3.99, productType: "dairy", quantityAvailable: 14 },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Snacks", name: "Salted Potato Chips", description: "Kettle cooked, single serve.", price: 2.49, productType: "snacks" },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Produce", name: "Bananas (bunch)", description: "Approx. 5-count.", price: 1.99, productType: "produce" },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Drinks", name: "Cola 20oz", description: "Ice cold bottle.", price: 2.25, productType: "drinks" },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Household", name: "Paper Towels Roll", description: "Select-a-size.", price: 2.99, productType: "household" },
  // Junction Pizza
  { merchantId: "merchant-junction-pizza", menuCategory: "Slices", name: "Cheese Slice", description: "Classic NY slice, reheated crisp.", price: 3.75, productType: "pizza", isPopular: true },
  { merchantId: "merchant-junction-pizza", menuCategory: "Slices", name: "Pepperoni Slice", description: "Cup pepperoni, light grease.", price: 4.25, productType: "pizza", isPopular: true },
  { merchantId: "merchant-junction-pizza", menuCategory: "Pies", name: "Margherita Pie (18\")", description: "Whole pie, 8 slices.", price: 26, productType: "pizza" },
  { merchantId: "merchant-junction-pizza", menuCategory: "Sides", name: "Garlic Knots (6)", description: "Parmesan and parsley butter.", price: 5.5, productType: "sides" },
  { merchantId: "merchant-junction-pizza", menuCategory: "Sides", name: "Caesar Salad", description: "Romaine, croutons, shaved parmesan.", price: 8.5, productType: "salad" },
  { merchantId: "merchant-junction-pizza", menuCategory: "Drinks", name: "Sparkling Water", description: "500ml glass bottle.", price: 2.75, productType: "drinks" },
  { merchantId: "merchant-junction-pizza", menuCategory: "Pies", name: "Sausage & Pepper Pie", description: "18\" pie, sweet peppers.", price: 29, productType: "pizza" },
  // La Canasta
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Produce", name: "Avocados (2 pack)", description: "Ripe for guacamole.", price: 3.5, productType: "produce", quantityAvailable: 22 },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Pantry", name: "White Rice 2lb", description: "Long grain bag.", price: 2.99, productType: "pantry" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Pantry", name: "Black Beans Can", description: "Low sodium.", price: 1.49, productType: "pantry" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Dairy", name: "Eggs Dozen", description: "Large grade A.", price: 4.29, productType: "dairy", quantityAvailable: 18 },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Produce", name: "Tomatoes on the Vine", description: "1 lb bag.", price: 2.79, productType: "produce" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Bakery", name: "Soft Tortillas 10ct", description: "Flour, medium size.", price: 3.29, productType: "bakery" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Frozen", name: "Frozen Peas 12oz", description: "Steam in bag.", price: 2.49, productType: "frozen" },
  // Alma Taco Truck
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Tacos", name: "Al Pastor Taco (3)", description: "Corn tortillas, pineapple, cilantro.", price: 11.5, productType: "tacos", isPopular: true },
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Tacos", name: "Carnitas Taco (3)", description: "Crisp edges, salsa verde.", price: 11, productType: "tacos" },
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Sides", name: "Street Corn Cup", description: "Cotija, lime, chili powder.", price: 5.25, productType: "sides", isPopular: true },
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Drinks", name: "Horchata 16oz", description: "Cinnamon rice drink.", price: 4, productType: "drinks" },
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Bowls", name: "Burrito Bowl", description: "Rice, beans, protein, toppings.", price: 13.5, productType: "bowl" },
  { merchantId: "merchant-alma-taco-truck", menuCategory: "Tacos", name: "Veggie Taco (3)", description: "Grilled peppers and mushrooms.", price: 10.5, productType: "tacos" },
  // Corona Deli
  { merchantId: "merchant-corona-deli", menuCategory: "Sandwiches", name: "Chopped Cheese", description: "On hero roll, mayo optional.", price: 9.75, productType: "sandwich", isPopular: true },
  { merchantId: "merchant-corona-deli", menuCategory: "Sandwiches", name: "Turkey Club", description: "Triple stack, bacon.", price: 10.5, productType: "sandwich" },
  { merchantId: "merchant-corona-deli", menuCategory: "Sandwiches", name: "Italian Combo", description: "Salami, capicola, provolone.", price: 11.25, productType: "sandwich" },
  { merchantId: "merchant-corona-deli", menuCategory: "Sides", name: "Pickle Spear", description: "Half sour.", price: 0.75, productType: "sides" },
  { merchantId: "merchant-corona-deli", menuCategory: "Drinks", name: "Iced Tea 16oz", description: "Unsweetened.", price: 2.5, productType: "drinks" },
  { merchantId: "merchant-corona-deli", menuCategory: "Salads", name: "Garden Salad", description: "Greens, tomato, cucumber.", price: 7.5, productType: "salad" },
  // La Espiga
  { merchantId: "merchant-espiga-bakery", menuCategory: "Pastries", name: "Concha Vanilla", description: "Shell topping, soft crumb.", price: 2.75, productType: "bakery", isPopular: true },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Pastries", name: "Almond Croissant", description: "Filled with almond cream.", price: 4.5, productType: "bakery", isPopular: true },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Cakes", name: "Tres Leches Slice", description: "Milk-soaked sponge cake.", price: 5.25, productType: "bakery" },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Bread", name: "Bolillo Roll (2)", description: "For tortas at home.", price: 2.5, productType: "bakery" },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Pastries", name: "Cheese Danish", description: "Sweet cheese filling.", price: 3.75, productType: "bakery" },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Cookies", name: "Chocolate Chip Cookie", description: "Large, soft center.", price: 2.25, productType: "bakery" },
  // Café Cotización
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Coffee", name: "Double Espresso", description: "Pull on demand.", price: 3.5, productType: "coffee", isPopular: true },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Coffee", name: "Oat Milk Latte", description: "12oz, microfoam.", price: 5.25, productType: "coffee", isPopular: true },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Coffee", name: "Cold Brew 16oz", description: "Slow steeped, bright.", price: 4.75, productType: "coffee" },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Tea", name: "Chamomile Tea", description: "Hot, honey optional.", price: 3.25, productType: "tea" },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Pastries", name: "Blueberry Muffin", description: "Baked morning batch.", price: 3.5, productType: "bakery" },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Coffee", name: "Cortado", description: "Equal parts espresso and milk.", price: 4, productType: "coffee" },
  // Snack Shack
  { merchantId: "merchant-snack-shack", menuCategory: "Chips", name: "Tortilla Chips", description: "Lime flavor.", price: 3.49, productType: "snacks" },
  { merchantId: "merchant-snack-shack", menuCategory: "Candy", name: "Chocolate Bar", description: "Milk chocolate.", price: 2.25, productType: "snacks" },
  { merchantId: "merchant-snack-shack", menuCategory: "Bundles", name: "Movie Night Bundle", description: "Chips, candy, soda.", price: 9.99, productType: "bundle", isPopular: true },
  { merchantId: "merchant-snack-shack", menuCategory: "Nuts", name: "Roasted Peanuts", description: "Lightly salted tin.", price: 4.25, productType: "snacks" },
  { merchantId: "merchant-snack-shack", menuCategory: "Frozen", name: "Ice Cream Pint", description: "Vanilla bean.", price: 5.99, productType: "frozen", quantityAvailable: 8 },
  // Hydration Station
  { merchantId: "merchant-hydration-station", menuCategory: "Water", name: "Still Water 1L", description: "Recycled bottle.", price: 1.99, productType: "drinks" },
  { merchantId: "merchant-hydration-station", menuCategory: "Sparkling", name: "Grapefruit Sparkling", description: "4-pack cans.", price: 6.5, productType: "drinks", isPopular: true },
  { merchantId: "merchant-hydration-station", menuCategory: "Sports", name: "Electrolyte Drink", description: "Lemon, 20oz.", price: 3.25, productType: "drinks" },
  { merchantId: "merchant-hydration-station", menuCategory: "Kombucha", name: "Ginger Kombucha", description: "Probiotic, 12oz.", price: 4.5, productType: "drinks" },
  { merchantId: "merchant-hydration-station", menuCategory: "Juice", name: "Orange Juice 16oz", description: "Not from concentrate.", price: 3.99, productType: "drinks" },
  // Home Basics
  { merchantId: "merchant-home-basics", menuCategory: "Cleaning", name: "Dish Soap 16oz", description: "Lemon scent.", price: 3.75, productType: "household" },
  { merchantId: "merchant-home-basics", menuCategory: "Paper", name: "Toilet Paper 4-pack", description: "2-ply.", price: 5.99, productType: "household", isPopular: true },
  { merchantId: "merchant-home-basics", menuCategory: "Laundry", name: "Laundry Pods 14ct", description: "Free & clear.", price: 7.49, productType: "household" },
  { merchantId: "merchant-home-basics", menuCategory: "Cleaning", name: "Surface Wipes 35ct", description: "Bleach-free.", price: 4.25, productType: "household", quantityAvailable: 25 },
  { merchantId: "merchant-home-basics", menuCategory: "Trash", name: "Kitchen Trash Bags", description: "13 gallon, 20ct.", price: 6.25, productType: "household" },
  // Arepa Express (closed truck - still list menu)
  { merchantId: "merchant-arepa-express", menuCategory: "Arepas", name: "Reina Pepiada Arepa", description: "Chicken avocado salad filling.", price: 8.5, productType: "arepa" },
  { merchantId: "merchant-arepa-express", menuCategory: "Arepas", name: "Carne Mechada Arepa", description: "Shredded beef, slow cooked.", price: 9.25, productType: "arepa", isPopular: true },
  { merchantId: "merchant-arepa-express", menuCategory: "Sides", name: "Tequeños (4)", description: "Cheese sticks with sauce.", price: 6.5, productType: "sides" },
  { merchantId: "merchant-arepa-express", menuCategory: "Drinks", name: "Passion Fruit Juice", description: "16oz cup.", price: 4, productType: "drinks" },
  // Night Owl
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Hot food", name: "Chicken Parm Hero", description: "Warmed to order.", price: 9.99, productType: "sandwich", isPopular: true },
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Hot food", name: "Beef Patty with Cheese", description: "On soft roll.", price: 6.5, productType: "sandwich" },
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Drinks", name: "Energy Drink 16oz", description: "Citrus flavor.", price: 3.75, productType: "drinks" },
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Snacks", name: "Beef Jerky", description: "Original flavor.", price: 7.25, productType: "snacks" },
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Household", name: "AA Batteries 4-pack", description: "Alkaline.", price: 5.49, productType: "household", quantityAvailable: 30 },
  { merchantId: "merchant-night-owl-jackson", menuCategory: "Drinks", name: "Iced Coffee 11oz", description: "Sweetened, canned.", price: 2.99, productType: "drinks" },
  { merchantId: "merchant-roosevelt-bodega", menuCategory: "Hot food", name: "Chopped Cheese", description: "Neighborhood favorite, on roll.", price: 7.5, productType: "sandwich", isPopular: true },
  { merchantId: "merchant-junction-pizza", menuCategory: "Slices", name: "White Pie Slice", description: "Ricotta, garlic, mozzarella.", price: 4.5, productType: "pizza" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Pantry", name: "Olive Oil 500ml", description: "Everyday cooking.", price: 8.99, productType: "pantry" },
  { merchantId: "merchant-cotizacion-cafe", menuCategory: "Coffee", name: "Matcha Latte", description: "12oz, oat or whole milk.", price: 5.75, productType: "coffee" },
  { merchantId: "merchant-corona-deli", menuCategory: "Sandwiches", name: "Pastrami on Rye", description: "Mustard, thin sliced.", price: 12.5, productType: "sandwich" },
  { merchantId: "merchant-hydration-station", menuCategory: "Water", name: "Alkaline Water 6-pack", description: "Ionized, 1L bottles.", price: 8.99, productType: "drinks" },
  { merchantId: "merchant-home-basics", menuCategory: "Paper", name: "Paper Plates 50ct", description: "Heavy duty.", price: 4.99, productType: "household" },
  { merchantId: "merchant-snack-shack", menuCategory: "Candy", name: "Gummy Bears", description: "Share size bag.", price: 3.99, productType: "snacks" },
  { merchantId: "merchant-la-canasta-grocery", menuCategory: "Dairy", name: "Greek Yogurt 32oz", description: "Plain, whole milk.", price: 5.49, productType: "dairy" },
  { merchantId: "merchant-espiga-bakery", menuCategory: "Bread", name: "Sourdough Loaf", description: "Baked daily.", price: 6.5, productType: "bakery" },
];

const PRODUCT_TYPES: Record<string, true> = {
  sandwich: true,
  bakery: true,
  dairy: true,
  snacks: true,
  produce: true,
  drinks: true,
  household: true,
  pizza: true,
  sides: true,
  salad: true,
  pantry: true,
  frozen: true,
  tacos: true,
  bowl: true,
  tea: true,
  coffee: true,
  bundle: true,
  arepa: true,
  default: true,
};

const productImage = (type: string) =>
  `/marketplace/products/${type in PRODUCT_TYPES ? type : "default"}.svg`;

let productCounter = 0;

/** Maps product id → catalog tag for demo photo pools (see demo-media-catalog). */
export const jacksonHeightsProductTypes: Record<string, string> = {};

export const jacksonHeightsProducts: Product[] = productSeeds.map((seed) => {
  productCounter += 1;
  const id = `prod-jh-${productCounter}`;
  jacksonHeightsProductTypes[id] = seed.productType;
  return {
    id,
    merchantId: seed.merchantId,
    name: seed.name,
    description: seed.description,
    price: seed.price,
    imageUrl: productImage(seed.productType),
    category: seed.menuCategory,
    inStock: seed.inStock ?? true,
    unit: seed.quantityAvailable ? "unit" : undefined,
    quantityAvailable: seed.quantityAvailable,
    isPopular: seed.isPopular,
  };
});

export function getMerchantCatalog(id: string): Merchant | undefined {
  return jacksonHeightsMerchants.find((m) => m.id === id);
}

export function getProductsForMerchant(merchantId: string): Product[] {
  return jacksonHeightsProducts.filter((p) => p.merchantId === merchantId);
}

export const defaultDeliveryAddress = "37-12 82nd St, Jackson Heights, NY";

export const distanceDisclaimer =
  "Distances are simulated block estimates for demo purposes — not validated walking routes.";