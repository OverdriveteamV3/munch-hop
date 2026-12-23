"use client";

import { OrderSummaryBreakdown } from "@/components/customer/checkout/OrderSummaryBreakdown";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import type { CustomerOrder } from "@/types/orders";
import { useOrdersStore } from "@/stores/use-orders-store";

interface SubstitutionWorkflowProps {
  order: CustomerOrder;
}

export function SubstitutionWorkflow({ order }: SubstitutionWorkflowProps) {
  const resolveSubstitution = useOrdersStore((s) => s.resolveSubstitution);
  const pending = order.substitutionProposals.filter((p) => p.status === "pending");

  if (pending.length === 0) return null;

  return (
    <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
      <p className="text-sm font-semibold text-amber-900">Item substitution</p>
      {pending.map((proposal) => (
        <div
          key={proposal.lineProductId}
          className="space-y-3 rounded-lg border border-border bg-white p-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Original</p>
              <p className="font-medium">{proposal.originalName}</p>
              <p className="text-sm text-muted-foreground">
                {formatMoney(proposal.originalUnitPriceCents)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Suggested replacement</p>
              <p className="font-medium">{proposal.replacementName}</p>
              <p className="text-sm text-muted-foreground">
                {formatMoney(proposal.replacementUnitPriceCents)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              className="rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
              onClick={() =>
                resolveSubstitution(order.id, proposal.lineProductId, "accept")
              }
            >
              Accept replacement
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-xl"
              onClick={() =>
                resolveSubstitution(order.id, proposal.lineProductId, "reject")
              }
            >
              Reject
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-xl"
              onClick={() =>
                resolveSubstitution(order.id, proposal.lineProductId, "remove")
              }
            >
              Remove item
            </Button>
          </div>
        </div>
      ))}
      <div className="border-t border-border pt-3">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Updated total</p>
        <OrderSummaryBreakdown totals={order.pricing} compact />
      </div>
    </div>
  );
}