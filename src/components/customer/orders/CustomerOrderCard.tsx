import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import type { CustomerOrder } from "@/types/orders";
import Link from "next/link";

interface CustomerOrderCardProps {
  order: CustomerOrder;
}

export function CustomerOrderCard({ order }: CustomerOrderCardProps) {
  return (
    <Link href={`/customer/orders/${order.id}`}>
      <Card className="rounded-xl border-border shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-mh-text">{order.merchantName}</p>
              <p className="text-xs text-muted-foreground">#{order.id}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {order.items.length} item{order.items.length === 1 ? "" : "s"} ·{" "}
            {formatMoney(order.pricing.totalCents)}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}