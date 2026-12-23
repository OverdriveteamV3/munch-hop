import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const appDir = path.join(root, "src", "app");

/** @type {{ segments: string; title: string; description: string }[]} */
const pages = [
  ["customer/search", "Search", "Find stores and items in your delivery zone."],
  ["customer/cart", "Cart", "Review items before checkout."],
  ["customer/checkout", "Checkout", "Confirm delivery details and place your order (demo)."],
  ["customer/orders", "Orders", "Track current and past neighborhood deliveries."],
  ["customer/account", "Account", "Profile, addresses, and preferences."],
  ["workforce", "Workforce", "Courier and auditor operations hub."],
  ["workforce/jobs", "Jobs", "Available delivery runs and audit assignments."],
  ["workforce/card", "Purchasing card", "Auditor purchasing limits and spend."],
  ["workforce/earnings", "Earnings", "Payout history and pending balances."],
  ["workforce/profile", "Profile", "Workforce profile and compliance details."],
  ["merchant", "Merchant overview", "Daily store health and fulfillment snapshot."],
  ["merchant/orders", "Orders", "Incoming orders and prep queue."],
  ["merchant/products", "Products", "Menu and catalog management."],
  ["merchant/inventory", "Inventory", "On-hand counts and reorder signals."],
  ["merchant/audits", "Audits", "Scheduled inventory verification visits."],
  ["merchant/financials", "Financials", "Sales summaries and payout readiness."],
  ["merchant/settings", "Settings", "Store hours, fees, and delivery settings."],
  ["admin", "Admin overview", "Platform-wide dispatch and health metrics."],
  ["admin/orders", "Orders", "Cross-merchant order monitoring."],
  ["admin/dispatch", "Dispatch", "Assign couriers and balance delivery load."],
  ["admin/merchants", "Merchants", "Onboarding and merchant performance."],
  ["admin/workforce", "Workforce", "Couriers, auditors, and compliance."],
  ["admin/inventory", "Inventory", "Network inventory exceptions."],
  ["admin/cards", "Cards", "Purchasing card program controls."],
  ["admin/financials", "Financials", "Revenue, fees, and payout oversight."],
  ["admin/zones", "Zones", "Walkable delivery geographies."],
  ["admin/support", "Support", "Customer and merchant issue queue."],
  ["admin/settings", "Settings", "Platform configuration and policies."],
].map(([segments, title, description]) => ({ segments, title, description }));

const template = ({ title, description }) => `import { SectionIntro } from "@/components/pages/SectionIntro";
import { MapContainer } from "@/components/shared/MapContainer";

export default function Page() {
  return (
    <motion.safe.div>
      <SectionIntro
        title="${title.replace(/"/g, '\\"')}"
        description="${description.replace(/"/g, '\\"')}"
      />
      <MapContainer className="mt-4" />
    </motion.safe.div>
  );
}
`;

for (const page of pages) {
  const dir = path.join(appDir, ...page.segments.split("/"));
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "page.tsx");
  const content = template(page).replaceAll("motion.safe.div", "div");
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, content);
  }
}

console.log(`Scaffolded ${pages.length} section pages (skipped existing).`);