"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFavoritesStore } from "@/stores/use-favorites-store";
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
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const isFavorite = useFavoritesStore((s) => s.isFavorite(merchant.id));

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-xl border-border shadow-sm transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="relative aspect-[16/10] bg-muted">
        <Link href={`/customer/store/${merchant.id}`} className="block h-full w-full">
          <Image
            src={merchant.coverImageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        </Link>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="absolute top-2 right-2 h-10 w-10 rounded-full bg-mh-surface/90 shadow-sm"
          aria-label={isFavorite ? "Remove favorite" : "Save favorite"}
          onClick={() => toggleFavorite(merchant.id)}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isFavorite ? "fill-red-500 text-red-500" : "text-mh-text",
            )}
          />
        </Button>
        <Badge
          className={cn(
            "absolute bottom-2 left-2 border-transparent",
            merchant.isOpen ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground",
          )}
        >
          {merchant.isOpen ? "Open" : "Closed"}
        </Badge>
      </div>
      <CardContent className={cn("space-y-2", compact ? "p-3" : "p-4")}>
        <Link href={`/customer/store/${merchant.id}`} className="block">
          <div className="flex items-start gap-2">
            <div className="relative mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-border bg-mh-surface">
              <Image src={merchant.logoUrl} alt="" fill className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-mh-text">{merchant.name}</p>
              <p className="text-xs text-muted-foreground">{merchant.category}</p>
            </div>
          </div>
        </Link>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {merchant.rating} ({merchant.reviewCount})
          </span>
          <span className="inline-flex items-center gap-1" title={distanceDisclaimer}>
            <MapPin className="h-3.5 w-3.5" />
            ~{merchant.distanceBlocks} blocks
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {merchant.deliveryEtaMin}–{merchant.deliveryEtaMax} min
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          ${merchant.deliveryFee.toFixed(2)} delivery · ${merchant.minOrder} min
        </p>
      </CardContent>
    </Card>
  );
}