import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Boxes,
  ClipboardCheck,
  CreditCard,
  Headphones,
  Home,
  LayoutDashboard,
  Map,
  Megaphone,
  Package,
  Heart,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  User,
  Users,
  Wallet,
  ArrowLeftRight,
  Banknote,
} from "lucide-react";

export type AppVariant = "customer" | "workforce" | "merchant" | "admin";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const customerNav: NavItem[] = [
  { label: "Home", href: "/customer", icon: Home },
  { label: "Browse", href: "/customer/search", icon: Search },
  { label: "Orders", href: "/customer/orders", icon: ShoppingBag },
  { label: "Favorites", href: "/customer/favorites", icon: Heart },
  { label: "Account", href: "/customer/account", icon: User },
];

export const workforceNav: NavItem[] = [
  { label: "Home", href: "/workforce", icon: Home },
  { label: "Jobs", href: "/workforce/jobs", icon: Truck },
  { label: "Card", href: "/workforce/card", icon: CreditCard },
  { label: "Earnings", href: "/workforce/earnings", icon: Wallet },
  { label: "Profile", href: "/workforce/profile", icon: User },
];

export const workforceSidebarNav: NavItem[] = workforceNav;

export const merchantNav: NavItem[] = [
  { label: "Overview", href: "/merchant", icon: LayoutDashboard },
  { label: "Orders", href: "/merchant/orders", icon: ShoppingBag },
  { label: "Products", href: "/merchant/products", icon: Package },
  { label: "Inventory", href: "/merchant/inventory", icon: Boxes },
  { label: "Audits", href: "/merchant/audits", icon: ClipboardCheck },
  { label: "Financials", href: "/merchant/financials", icon: BarChart3 },
  { label: "Settings", href: "/merchant/settings", icon: Settings },
];

export const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Live dispatch", href: "/admin/dispatch", icon: Truck },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Customers", href: "/admin/customers", icon: User },
  { label: "Merchants", href: "/admin/merchants", icon: Store },
  { label: "Workforce", href: "/admin/workforce", icon: Users },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Audits", href: "/admin/audits", icon: ClipboardCheck },
  { label: "Purchasing cards", href: "/admin/cards", icon: CreditCard },
  { label: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
  { label: "Payouts", href: "/admin/payouts", icon: Banknote },
  { label: "Financials", href: "/admin/financials", icon: BarChart3 },
  { label: "Delivery zones", href: "/admin/zones", icon: Map },
  { label: "Marketing", href: "/admin/marketing", icon: Megaphone },
  { label: "Support", href: "/admin/support", icon: Headphones },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function navForVariant(variant: AppVariant): NavItem[] {
  switch (variant) {
    case "customer":
      return customerNav;
    case "workforce":
      return workforceSidebarNav;
    case "merchant":
      return merchantNav;
    case "admin":
      return adminNav;
  }
}

export function homeForVariant(variant: AppVariant): string {
  switch (variant) {
    case "customer":
      return "/customer";
    case "workforce":
      return "/workforce";
    case "merchant":
      return "/merchant";
    case "admin":
      return "/admin";
  }
}