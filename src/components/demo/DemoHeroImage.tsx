"use client";

import { DEMO_MEDIA_ASSETS } from "@/services/demo/demo-media-catalog";
import { useDemoMediaStore } from "@/stores/use-demo-media-store";
import Image from "next/image";
import { useMemo } from "react";

const HERO_POOL = DEMO_MEDIA_ASSETS.filter(
  (a) =>
    a.tags.includes("food") ||
    ["Pizza", "Sandwiches", "Mexican", "Bakery", "Breakfast"].includes(
      a.category,
    ),
);

function pickHeroPath(epoch: number): string {
  const pool = HERO_POOL.length > 0 ? HERO_POOL : DEMO_MEDIA_ASSETS;
  const idx = Math.abs(epoch) % pool.length;
  return pool[idx]?.path ?? "/marketplace/hero.svg";
}

export function DemoHeroImage() {
  const epoch = useDemoMediaStore((s) => s.epoch);
  const src = useMemo(() => pickHeroPath(epoch), [epoch]);

  return (
    <div className="relative mx-auto hidden h-36 w-full max-w-[200px] md:block">
      <Image
        src={src}
        alt=""
        fill
        className="rounded-2xl object-cover object-center shadow-lg ring-2 ring-white/25"
        sizes="200px"
        priority
      />
    </div>
  );
}