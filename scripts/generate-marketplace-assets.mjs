import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const marketplaceDir = path.join(root, "public", "marketplace");
const storesDir = path.join(marketplaceDir, "stores");
const productsDir = path.join(marketplaceDir, "products");

const storeAccents = {
  "roosevelt-bodega": "#16A34A",
  "junction-pizza": "#DC2626",
  "la-canasta": "#15803D",
  "alma-taco": "#D97706",
  "corona-deli": "#7C3AED",
  "la-espiga": "#CA8A04",
  "cafe-cotizacion": "#92400E",
  "snack-shack": "#DB2777",
  "hydration-station": "#0284C7",
  "home-basics": "#475569",
  "arepa-express": "#EA580C",
  "night-owl-jackson": "#312E81",
};

const productTypes = [
  "default",
  "sandwich",
  "bakery",
  "dairy",
  "snacks",
  "produce",
  "drinks",
  "household",
  "pizza",
  "sides",
  "salad",
  "pantry",
  "frozen",
  "tacos",
  "bowl",
  "tea",
  "coffee",
  "bundle",
  "arepa",
];

function coverSvg(slug, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".25"/><stop offset="100%" stop-color="#101820" stop-opacity=".08"/></linearGradient></defs>
<rect width="800" height="450" fill="#F5F6F8"/>
<rect width="800" height="450" fill="url(#g)"/>
<circle cx="620" cy="120" r="70" fill="${color}" opacity=".35"/>
<circle cx="160" cy="320" r="90" fill="${color}" opacity=".2"/>
<text x="40" y="400" font-family="Inter,Arial,sans-serif" font-size="28" fill="#101820" font-weight="600">${slug.replace(/-/g, " ")}</text>
</svg>`;
}

function logoSvg(color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
<rect width="96" height="96" rx="16" fill="${color}"/>
<text x="48" y="58" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="28" fill="#fff" font-weight="700">MH</text>
</svg>`;
}

function productSvg(label, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
<rect width="200" height="200" rx="16" fill="#F5F6F8"/>
<rect x="40" y="50" width="120" height="80" rx="12" fill="${color}" opacity=".2"/>
<rect x="55" y="65" width="90" height="50" rx="8" fill="${color}" opacity=".55"/>
<text x="100" y="155" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="12" fill="#6B7280">${label}</text>
</svg>`;
}

const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="320" viewBox="0 0 960 320">
<defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#16A34A" stop-opacity=".18"/><stop offset="100%" stop-color="#F5F6F8"/></linearGradient></defs>
<rect width="960" height="320" fill="url(#h)"/>
<circle cx="780" cy="100" r="55" fill="#D97706" opacity=".35"/>
<circle cx="700" cy="190" r="40" fill="#DC2626" opacity=".3"/>
<circle cx="820" cy="210" r="28" fill="#16A34A" opacity=".4"/>
<ellipse cx="760" cy="150" rx="110" ry="70" fill="#fff" opacity=".65"/>
<text x="40" y="280" font-family="Inter,Arial,sans-serif" font-size="16" fill="#6B7280">Neighborhood delivery · Jackson Heights demo imagery</text>
</svg>`;

for (const dir of [marketplaceDir, storesDir, productsDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(path.join(marketplaceDir, "hero.svg"), heroSvg);

for (const [slug, color] of Object.entries(storeAccents)) {
  fs.writeFileSync(path.join(storesDir, `${slug}-cover.svg`), coverSvg(slug, color));
  fs.writeFileSync(path.join(storesDir, `${slug}-logo.svg`), logoSvg(color));
}

const colors = ["#16A34A", "#DC2626", "#D97706", "#0284C7", "#7C3AED", "#CA8A04"];
for (const type of productTypes) {
  const color = colors[type.length % colors.length];
  fs.writeFileSync(
    path.join(productsDir, `${type}.svg`),
    productSvg(type, color),
  );
}

console.log("Generated marketplace SVG assets.");