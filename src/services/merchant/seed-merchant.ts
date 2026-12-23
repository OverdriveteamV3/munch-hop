import { getMerchantById, getProductsByMerchant } from "@/services/demo";
import type {
  MerchantCatalogProduct,
  MerchantOnboarding,
  MerchantSettings,
  MerchantStaffMember,
} from "@/types/merchant-ops";

const defaultHours = [
  { day: "Monday", open: "09:00", close: "22:00" },
  { day: "Tuesday", open: "09:00", close: "22:00" },
  { day: "Wednesday", open: "09:00", close: "22:00" },
  { day: "Thursday", open: "09:00", close: "23:00" },
  { day: "Friday", open: "09:00", close: "23:00" },
  { day: "Saturday", open: "10:00", close: "23:00" },
  { day: "Sunday", open: "10:00", close: "21:00" },
];

export function defaultOnboardingForMerchant(merchantId: string): MerchantOnboarding {
  const merchant = getMerchantById(merchantId);
  const name = merchant?.name ?? "Demo Store";
  const isPizza = merchantId === "merchant-junction-pizza";
  return {
    merchantId,
    businessName: name,
    category: merchant?.category ?? "Retail",
    marketplaceCategory: merchant?.marketplaceCategory ?? "bodegas",
    address: merchant?.address ?? "Jackson Heights, NY",
    contactName: isPizza ? "Maria Rossi" : "Miguel Santos",
    contactPhone: "+1 (212) 555-0111",
    contactEmail: isPizza ? "orders@junctionpizza.demo" : "owner@cornerbodega.nyc",
    hours: defaultHours,
    deliveryAvailable: true,
    operatingModel: isPizza ? "assisted_shopping" : "direct_integration",
    agreementAccepted: isPizza,
    approvalStatus: isPizza ? "approved" : "pending",
  };
}

export function defaultSettingsForMerchant(merchantId: string): MerchantSettings {
  return {
    merchantId,
    notificationsSound: true,
    notificationsEmail: true,
    storeOpen: true,
    integrationWebhookUrl: "",
  };
}

export function defaultStaffForMerchant(merchantId: string): MerchantStaffMember[] {
  const onboarding = defaultOnboardingForMerchant(merchantId);
  return [
    {
      id: `staff-${merchantId}-1`,
      name: onboarding.contactName,
      role: "owner",
      pin: "1234",
    },
  ];
}

export function catalogFromDemoProducts(merchantId: string): MerchantCatalogProduct[] {
  return getProductsByMerchant(merchantId).map((p) => ({
    id: p.id,
    merchantId: p.merchantId,
    name: p.name,
    description: p.description ?? "",
    price: p.price,
    imageUrl: p.imageUrl,
    category: p.category ?? "General",
    upc: undefined,
    inStock: p.inStock !== false,
    available: true,
    archived: false,
    modifiers: [],
  }));
}