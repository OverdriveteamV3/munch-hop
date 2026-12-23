import { ActiveDeliveryView } from "@/components/workforce/ActiveDeliveryView";

export const instant = false;

export default async function WorkforceDeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ActiveDeliveryView jobId={id} />;
}