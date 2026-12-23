import { StoreCard } from "@/components/cards/StoreCard";
import type { Merchant } from "@/types/domain";
import Link from "next/link";

interface MarketplaceSectionRowProps {
  title: string;
  merchants: Merchant[];
  seeAllHref?: string;
}

export function MarketplaceSectionRow({
  title,
  merchants,
  seeAllHref,
}: MarketplaceSectionRowProps) {
  if (merchants.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-mh-text">{title}</h2>
        {seeAllHref ? (
          <Link href={seeAllHref} className="text-sm font-medium text-mh-primary">
            See all
          </Link>
        ) : null}
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 md:overflow-visible">
        {merchants.map((merchant) => (
          <StoreCard key={merchant.id} merchant={merchant} compact className="min-w-0" />
        ))}
      </div>
    </section>
  );
}