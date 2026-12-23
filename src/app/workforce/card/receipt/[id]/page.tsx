import { ReceiptScreen } from "@/components/workforce/financial/ReceiptScreen";

export const instant = false;

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptScreen receiptId={id} />;
}