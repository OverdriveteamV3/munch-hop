import { brand } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const HERO_IMAGE = "/brand/munchhop-hero-feast.jpg";

const heroTitleShadow =
  "[text-shadow:0_2px_4px_rgba(0,0,0,0.85),0_6px_22px_rgba(0,0,0,0.65),0_12px_36px_rgba(0,0,0,0.45)]";

const heroBodyShadow =
  "[text-shadow:0_2px_5px_rgba(0,0,0,0.9),0_8px_24px_rgba(0,0,0,0.7),0_16px_40px_rgba(0,0,0,0.5)]";

export function PromotionalHero() {
  return (
    <section className="relative min-h-[13.5rem] overflow-hidden rounded-3xl mh-shadow-soft md:min-h-[15rem]">
      <Image
        src={HERO_IMAGE}
        alt=""
        fill
        priority
        sizes="(max-width: 768px) 100vw, 72rem"
        className="object-cover object-[72%_center] md:object-[78%_center]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#5b21b6]/72 via-[#7c00ff]/35 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent md:hidden"
        aria-hidden
      />

      <div className="relative z-10 grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_min(42%,280px)] md:items-center md:p-7">
        <div className="space-y-3 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
            Jackson Heights · hyperlocal
          </p>
          <h2
            className={cn(
              "text-2xl font-bold leading-tight tracking-tight md:text-3xl",
              heroTitleShadow,
            )}
          >
            {brand.tagline}
          </h2>
          <p
            className={cn(
              "max-w-sm text-sm font-semibold leading-relaxed text-white",
              heroBodyShadow,
            )}
          >
            Food, bodega essentials, pizza, groceries, and drinks from merchants around your block.
          </p>
          <Button
            size="lg"
            className="mt-1 h-11 rounded-full bg-white px-6 font-semibold text-mh-primary hover:bg-white/95"
            render={<Link href="/customer/search" />}
          >
            Order now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="hidden md:block" aria-hidden />
      </div>
    </section>
  );
}