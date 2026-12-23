import { OrderTrackingView } from "@/components/customer/orders/OrderTrackingView";

export const instant = false;

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderTrackingView orderId={id} />;
}