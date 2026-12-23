import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import type { Order } from "@/types/domain";
import Link from "next/link";

interface OrderCardProps {
  order: Order;
  href?: string;
}

export function OrderCard({ order, href }: OrderCardProps) {
  const content = (
    <Card className="rounded-xl border-border shadow-sm">
      <CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-mh-text">{order.merchantName}</p>
            <p className="text-xs text-muted-foreground">#{order.id}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          {order.items.length} item{order.items.length === 1 ? "" : "s"} · $
          {order.total.toFixed(2)}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(order.createdAt).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}