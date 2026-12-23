import { formatMoney } from "@/lib/money";
import type { OrderTotals } from "@/lib/pricing/calculate-order-totals";

interface OrderSummaryBreakdownProps {
  totals: OrderTotals;
  compact?: boolean;
}

export function OrderSummaryBreakdown({
  totals,
  compact,
}: OrderSummaryBreakdownProps) {
  return (
    <div className={compact ? "space-y-1.5 text-sm" : "space-y-2 text-sm"}>
      <Row label="Merchandise" cents={totals.merchandiseSubtotalCents} />
      <Row label="Delivery fee" cents={totals.deliveryFeeCents} />
      <Row label="Service fee" cents={totals.serviceFeeCents} />
      <Row label="Est. tax" cents={totals.taxCents} />
      {totals.tipCents > 0 ? <Row label="Courier tip" cents={totals.tipCents} /> : null}
      {totals.discountCents > 0 ? (
        <div className="flex justify-between text-mh-primary">
          <span>Promo discount</span>
          <span>-{formatMoney(totals.discountCents)}</span>
        </div>
      ) : null}
      <Row label="Total" cents={totals.totalCents} emphasize />
    </div>
  );
}

function Row({
  label,
  cents,
  emphasize,
}: {
  label: string;
  cents: number;
  emphasize?: boolean;
}) {
  return (
    <div
      className={
        emphasize
          ? "flex justify-between border-t border-border pt-2 font-semibold text-mh-text"
          : "flex justify-between text-muted-foreground"
      }
    >
      <span>{label}</span>
      <span className={emphasize ? "" : "text-mh-text"}>{formatMoney(cents)}</span>
    </div>
  );
}