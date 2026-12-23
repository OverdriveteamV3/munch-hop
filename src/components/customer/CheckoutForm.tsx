"use client";

import { OrderSummaryBreakdown } from "@/components/customer/checkout/OrderSummaryBreakdown";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculateOrderTotals } from "@/lib/pricing/calculate-order-totals";
import { discountCentsForPromo } from "@/lib/pricing/promo";
import { merchantDeliveryFeeCents } from "@/lib/pricing/merchant-fees";
import { dollarsToCents } from "@/lib/money";
import { mockAuthorizePayment, mockCapturePayment } from "@/services/payment/mock-payment";
import { getMerchantById } from "@/services/demo";
import { defaultDeliveryAddress } from "@/services/demo/jackson-heights-catalog";
import { useCartStore } from "@/stores/use-cart-store";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useCustomerLocationStore } from "@/stores/use-customer-location-store";
import { DeliveryEligibilityBanner } from "@/components/dispatch/DeliveryEligibilityBanner";
import { evaluateCheckoutEligibility } from "@/stores/use-dispatch-store";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const TIP_OPTIONS_CENTS = [0, 200, 300, 500, 800];

const checkoutSchema = z.object({
  streetAddress: z.string().min(5, "Enter street address"),
  apartmentFloor: z.string().optional(),
  deliveryInstructions: z.string().optional(),
  contactName: z.string().min(2, "Enter contact name"),
  contactPhone: z.string().min(7, "Enter phone number"),
  contactless: z.boolean(),
  paymentMethod: z.enum(["demo_visa", "demo_apple_pay"]),
  promoCode: z.string().optional(),
  tipCents: z.number().int().nonnegative(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const merchantId = useCartStore((s) => s.merchantId);
  const clearCart = useCartStore((s) => s.clear);
  const user = useDemoSessionStore((s) => s.currentUser());
  const savedAddress = useCustomerLocationStore((s) => s.deliveryAddress);
  const placeOrder = useOrdersStore((s) => s.placeOrder);
  const upsertDeliveryJobForOrder = useWorkforceStore(
    (s) => s.upsertDeliveryJobForOrder,
  );
  const [paying, setPaying] = useState(false);

  const merchant = merchantId ? getMerchantById(merchantId) : undefined;

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      streetAddress: savedAddress || defaultDeliveryAddress,
      apartmentFloor: "",
      deliveryInstructions: "",
      contactName: `${user.firstName} ${user.lastName}`,
      contactPhone: user.phone,
      contactless: true,
      paymentMethod: "demo_visa",
      promoCode: "",
      tipCents: 300,
    },
  });

  const watched = form.watch();
  const lineItems = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        name: i.name,
        quantity: i.quantity,
        unitPriceCents: dollarsToCents(i.price),
      })),
    [items],
  );

  const discountCents = useMemo(
    () =>
      discountCentsForPromo(
        watched.promoCode ?? "",
        lineItems.reduce((s, l) => s + l.unitPriceCents * l.quantity, 0),
      ),
    [watched.promoCode, lineItems],
  );

  const totals = useMemo(() => {
    if (!merchantId) return null;
    return calculateOrderTotals({
      items: lineItems,
      deliveryFeeCents: merchantDeliveryFeeCents(merchantId),
      tipCents: watched.tipCents,
      discountCents,
    });
  }, [lineItems, merchantId, watched.tipCents, discountCents]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!merchantId || !merchant || !totals) return;
    const eligibility = await evaluateCheckoutEligibility({
      merchantId,
      customerAddress: values.streetAddress,
      zoneId: useCustomerLocationStore.getState().zoneId,
    });
    if (!eligibility.eligible) {
      ToastNotification.error(
        "Outside delivery zone",
        eligibility.userMessage ?? "Cannot deliver to this address.",
      );
      return;
    }
    setPaying(true);
    try {
      const auth = await mockAuthorizePayment({
        amountCents: totals.totalCents,
        paymentMethod: values.paymentMethod,
      });
      useFinancialStore
        .getState()
        .postCustomerPaymentAuthorized(`pre-${Date.now()}`, totals.totalCents);
      await mockCapturePayment(auth.authorizationId);
      const order = placeOrder({
        customerId: user.id,
        merchantId,
        merchantName: merchant.name,
        merchantAddress: merchant.address,
        items,
        deliveryFeeCents: merchantDeliveryFeeCents(merchantId),
        discountCents,
        delivery: values,
        paymentAuthorizationId: auth.authorizationId,
        paymentMethodLabel:
          values.paymentMethod === "demo_visa"
            ? "Demo Visa ·••• 4242"
            : "Demo Apple Pay",
      });
      upsertDeliveryJobForOrder(order);
      useFinancialStore
        .getState()
        .postCustomerPaymentCapture(order.id, totals.totalCents);
      clearCart();
      ToastNotification.success(
        "Payment authorized (demo)",
        auth.message,
      );
      router.push(`/customer/orders/${order.id}`);
    } finally {
      setPaying(false);
    }
  });

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <SectionIntro
          title="Checkout"
          description="Add items to your cart before checking out."
        />
        <Button
          className="rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
          render={<Link href="/customer" />}
        >
          Browse stores
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Checkout"
        description={`${merchant?.name ?? "Your order"} · Demo payment only (no real cards).`}
      />
      <DeliveryEligibilityBanner
        merchantId={merchantId}
        customerAddress={watched.streetAddress}
      />
      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-border bg-mh-surface p-4">
          <p className="text-sm font-semibold text-mh-text">Delivery details</p>
          <div className="space-y-2">
            <Label htmlFor="streetAddress">Street address</Label>
            <Input id="streetAddress" className="h-11 rounded-xl" {...form.register("streetAddress")} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="apartmentFloor">Apartment / floor</Label>
              <Input id="apartmentFloor" className="h-11 rounded-xl" {...form.register("apartmentFloor")} />
            </div>
            <div className="space-y-2">
              <Label>Delivery estimate</Label>
              <p className="flex h-11 items-center rounded-xl border border-border px-3 text-sm">
                {merchant
                  ? `${merchant.deliveryEtaMin}–${merchant.deliveryEtaMax} min (demo)`
                  : "—"}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="deliveryInstructions">Delivery instructions</Label>
            <Input
              id="deliveryInstructions"
              className="h-11 rounded-xl"
              placeholder="Gate code, leave at door…"
              {...form.register("deliveryInstructions")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contactName">Contact name</Label>
              <Input id="contactName" className="h-11 rounded-xl" {...form.register("contactName")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact phone</Label>
              <Input id="contactPhone" className="h-11 rounded-xl" {...form.register("contactPhone")} />
            </div>
          </div>
          <label className="flex min-h-[44px] items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#16A34A]"
              {...form.register("contactless")}
            />
            Contactless delivery
          </label>
          <div className="space-y-2">
            <Label>Payment method (demo)</Label>
            <Select
              value={watched.paymentMethod}
              onValueChange={(v) =>
                v && form.setValue("paymentMethod", v as CheckoutFormValues["paymentMethod"])
              }
            >
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="demo_visa">Demo Visa ·••• 4242</SelectItem>
                <SelectItem value="demo_apple_pay">Demo Apple Pay</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="promoCode">Promotional code</Label>
            <Input
              id="promoCode"
              className="h-11 rounded-xl"
              placeholder="Try MUNCH10"
              {...form.register("promoCode")}
            />
          </div>
          <div className="space-y-2">
            <Label>Courier tip</Label>
            <div className="flex flex-wrap gap-2">
              {TIP_OPTIONS_CENTS.map((cents) => (
                <Button
                  key={cents}
                  type="button"
                  size="sm"
                  variant={watched.tipCents === cents ? "default" : "outline"}
                  className="rounded-xl"
                  onClick={() => form.setValue("tipCents", cents)}
                >
                  {cents === 0 ? "No tip" : `$${(cents / 100).toFixed(2)}`}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-mh-surface p-4 lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-semibold text-mh-text">Order summary</p>
          <ul className="space-y-2 border-b border-border pb-3 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-2">
                <span className="text-muted-foreground">
                  {item.quantity}× {item.name}
                </span>
              </li>
            ))}
          </ul>
          {totals ? <OrderSummaryBreakdown totals={totals} /> : null}
          <Button
            type="submit"
            disabled={paying}
            className="h-11 w-full rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
          >
            {paying ? "Authorizing…" : "Place order (demo pay)"}
          </Button>
        </aside>
      </form>
    </div>
  );
}