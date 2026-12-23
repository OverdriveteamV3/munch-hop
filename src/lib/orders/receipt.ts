import { formatMoney } from "@/lib/money";
import type { CustomerOrder } from "@/types/orders";

export function buildDemoReceiptText(order: CustomerOrder): string {
  const lines = [
    "MUNCH HOP — DEMO RECEIPT",
    "========================",
    `Order: ${order.id}`,
    `Placed: ${new Date(order.createdAt).toLocaleString()}`,
    `Merchant: ${order.merchantName}`,
    `Status: ${order.status.replaceAll("_", " ")}`,
    "",
    "Items",
    "-----",
    ...order.items.map(
      (i) =>
        `${i.quantity}× ${i.name} @ ${formatMoney(i.unitPriceCents)} = ${formatMoney(i.unitPriceCents * i.quantity)}`,
    ),
    "",
    `Merchandise: ${formatMoney(order.pricing.merchandiseSubtotalCents)}`,
    `Delivery: ${formatMoney(order.pricing.deliveryFeeCents)}`,
    `Service fee: ${formatMoney(order.pricing.serviceFeeCents)}`,
    `Tax (est.): ${formatMoney(order.pricing.taxCents)}`,
    order.pricing.tipCents > 0
      ? `Tip: ${formatMoney(order.pricing.tipCents)}`
      : null,
    order.pricing.discountCents > 0
      ? `Discount: -${formatMoney(order.pricing.discountCents)}`
      : null,
    `TOTAL: ${formatMoney(order.pricing.totalCents)}`,
    "",
    `Payment: ${order.paymentMethodLabel} (demo — not a real charge)`,
    `Deliver to: ${order.delivery.streetAddress}`,
    "",
    "Thank you for shopping local.",
  ].filter((x): x is string => Boolean(x));
  return lines.join("\n");
}

export function downloadDemoReceipt(order: CustomerOrder) {
  const text = buildDemoReceiptText(order);
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `munch-hop-receipt-${order.id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}