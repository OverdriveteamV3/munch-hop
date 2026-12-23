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
        <h2 className="text-base font-semibold text-mh-text">{title}</h2>
        {seeAllHref ? (
          <Link href={seeAllHref} className="text-sm font-medium text-mh-primary">
            See all
          </Link>
        ) : null}
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-3">
        {merchants.map((merchant) => (
          <div key={merchant.id} className="w-[260px] shrink-0 md:w-auto">
            <StoreCard merchant={merchant} compact />
          </div>
        ))}
      </div>
    </section>
  );
}