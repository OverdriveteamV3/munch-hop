"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAddToCartContext } from "@/components/providers/add-to-cart-provider";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { useResolvedProduct } from "@/hooks/use-resolved-demo-media";
import type { Product } from "@/types/domain";
import Image from "next/image";
import { Plus } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { tryAdd } = useAddToCartContext();
  const resolved = useResolvedProduct(product);

  return (
    <Card className="overflow-hidden rounded-xl border-border shadow-sm">
      <div className="relative aspect-square bg-muted">
        <Image
          src={resolved.imageUrl}
          alt=""
          fill
          className="object-contain p-4"
        />
      </div>
      <CardContent className="space-y-3 p-4">
        <div>
          <p className="font-medium text-mh-text">{resolved.name}</p>
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {resolved.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-mh-text">${resolved.price.toFixed(2)}</p>
          <Button
            type="button"
            size="sm"
            className="h-11 min-h-[44px] rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
            onClick={() => {
              if (tryAdd(resolved)) {
                ToastNotification.success("Added", resolved.name);
              }
            }}
            disabled={!resolved.inStock}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}