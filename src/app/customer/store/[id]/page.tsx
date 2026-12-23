import { StorefrontView } from "@/components/customer/store/StorefrontView";
import { getMerchantById } from "@/services/demo";
import { notFound } from "next/navigation";

export const instant = false;

interface StorePageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerStorePage({ params }: StorePageProps) {
  const { id } = await params;
  const merchant = getMerchantById(id);
  if (!merchant) notFound();

  return <StorefrontView merchant={merchant} />;
}