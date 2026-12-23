import { brand } from "@/lib/brand";
import { distanceDisclaimer } from "@/services/demo/jackson-heights-catalog";
import Image from "next/image";

export function PromotionalHero() {
  return (
    <section className="grid overflow-hidden rounded-xl border border-border bg-mh-surface shadow-sm md:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col justify-center gap-2 p-5 md:p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-mh-primary">
          Jackson Heights · 8-block demo zone
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-mh-text md:text-2xl">
          {brand.tagline}
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          Bodegas, pizza, groceries, and late-night essentials from merchants around
          your block—delivered with hyperlocal focus.
        </p>
        <p className="text-[11px] text-muted-foreground">{distanceDisclaimer}</p>
      </div>
      <div className="relative min-h-[140px] bg-muted md:min-h-[180px]">
        <Image
          src="/marketplace/hero.svg"
          alt=""
          fill
          className="object-cover"
          priority
        />
      </div>
    </section>
  );
}