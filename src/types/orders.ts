import type { SubstitutionPreference } from "@/types/domain";

export type OrderLifecycleStatus =
  | "pending_payment"
  | "payment_authorized"
  | "confirmed"
  | "finding_courier"
  | "courier_assigned"
  | "courier_at_merchant"
  | "shopping_or_preparing"
  | "substitution_requested"
  | "purchase_completed"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refund_pending"
  | "refunded";

export interface CustomerOrderLine {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  imageUrl?: string;
  specialInstructions?: string;
  substitutionPreference?: SubstitutionPreference;
}

export interface SubstitutionProposal {
  lineProductId: string;
  originalName: string;
  originalUnitPriceCents: number;
  replacementProductId: string;
  replacementName: string;
  replacementUnitPriceCents: number;
  status: "pending" | "accepted" | "rejected" | "removed";
}

export interface OrderPricingBreakdown {
  merchandiseSubtotalCents: number;
  deliveryFeeCents: number;
  serviceFeeCents: number;
  taxCents: number;
  tipCents: number;
  discountCents: number;
  totalCents: number;
}

export interface CourierSnapshot {
  name: string;
  avatarInitials: string;
  phoneDisplay: string;
}

export interface DeliveryDetails {
  streetAddress: string;
  apartmentFloor?: string;
  instructions?: string;
  contactName: string;
  contactPhone: string;
  contactless: boolean;
}

export interface CustomerOrder {
  id: string;
  customerId: string;
  merchantId: string;
  merchantName: string;
  merchantAddress: string;
  status: OrderLifecycleStatus;
  items: CustomerOrderLine[];
  pricing: OrderPricingBreakdown;
  delivery: DeliveryDetails;
  paymentMethodLabel: string;
  promoCode?: string;
  substitutionProposals: SubstitutionProposal[];
  courier?: CourierSnapshot;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryAt?: string;
  rating?: number;
  paymentAuthorizationId?: string;
}

export interface CheckoutDraft {
  streetAddress: string;
  apartmentFloor?: string;
  deliveryInstructions?: string;
  contactName: string;
  contactPhone: string;
  contactless: boolean;
  paymentMethod: "demo_visa" | "demo_apple_pay";
  promoCode?: string;
  tipCents: number;
}