"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFavoritesStore } from "@/stores/use-favorites-store";
import { useResolvedMerchant } from "@/hooks/use-resolved-demo-media";
import type { Merchant } from "@/types/domain";
import { distanceDisclaimer } from "@/services/demo/jackson-heights-catalog";
import { cn } from "@/lib/utils";
import { Clock, Heart, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface StoreCardProps {
  merchant: Merchant;
  className?: string;
  compact?: boolean;
}

export function StoreCard({ merchant, className, compact }: StoreCardProps) {
  const m = useResolvedMerchant(merchant);
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const isFavorite = useFavoritesStore((s) => s.isFavorite(m.id));

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-2xl border-border/80 bg-mh-surface mh-shadow-card transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div
        className={cn("relative bg-muted", compact ? "aspect-[4/3]" : "aspect-[16/10]")}
      >
        <Link href={`/customer/store/${m.id}`} className="block h-full w-full">
          <Image
            src={m.coverImageUrl}
            alt=""
            fill
            className="object-cover"
            sizes={compact ? "(max-width: 768px) 33vw, 20vw" : "(max-width:768px) 100vw, 33vw"}
          />
        </Link>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className={cn(
            "absolute rounded-full border-0 bg-black/40 text-white shadow-md backdrop-blur-sm hover:bg-black/55",
            compact ? "top-1.5 right-1.5 h-8 w-8" : "top-2.5 right-2.5 h-9 w-9",
          )}
          aria-label={isFavorite ? "Remove favorite" : "Save favorite"}
          onClick={() => toggleFavorite(m.id)}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isFavorite ? "fill-red-400 text-red-400" : "text-white",
            )}
          />
        </Button>
        <Badge
          className={cn(
            "absolute border-transparent",
            compact ? "bottom-1.5 left-1.5 px-1.5 py-0 text-[10px]" : "bottom-2 left-2",
            m.isOpen ? "bg-mh-primary text-white" : "bg-muted text-muted-foreground",
          )}
        >
          {m.isOpen ? "Open" : "Closed"}
        </Badge>
      </div>
      <CardContent className={cn("space-y-1.5", compact ? "p-2.5" : "space-y-2 p-4")}>
        <Link href={`/customer/store/${m.id}`} className="block">
          <div className={cn("flex items-start gap-2", compact && "gap-1.5")}>
            {!compact ? (
              <div className="relative mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-border bg-mh-surface">
                <Image src={m.logoUrl} alt="" fill className="object-cover" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "truncate font-semibold text-mh-text",
                  compact && "text-sm leading-tight",
                )}
              >
                {m.name}
              </p>
              <p className={cn("text-muted-foreground", compact ? "text-[10px]" : "text-xs")}>
                {m.category}
              </p>
            </div>
          </div>
        </Link>
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-muted-foreground",
            compact ? "text-[10px]" : "gap-x-3 gap-y-1 text-xs",
          )}
        >
          <span className="inline-flex items-center gap-0.5">
            <Star
              className={cn(
                "fill-mh-rating text-mh-rating",
                compact ? "h-3 w-3" : "h-3.5 w-3.5",
              )}
            />
            {m.rating}
            {!compact ? ` (${m.reviewCount})` : null}
          </span>
          <span className="inline-flex items-center gap-0.5" title={distanceDisclaimer}>
            <MapPin className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
            ~{m.distanceBlocks} blk
          </span>
          {!compact ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {m.deliveryEtaMin}–{m.deliveryEtaMax} min
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5">
              <Clock className="h-3 w-3" />
              {m.deliveryEtaMin}–{m.deliveryEtaMax}m
            </span>
          )}
        </div>
        <p className={cn("text-muted-foreground", compact ? "text-[10px]" : "text-xs")}>
          ${m.deliveryFee.toFixed(2)} del · ${m.minOrder} min
        </p>
      </CardContent>
    </Card>
  );
}