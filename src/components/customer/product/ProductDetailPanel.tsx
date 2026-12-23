"use client";

import { BottomSheet } from "@/components/shared/BottomSheet";
import { Modal } from "@/components/shared/Modal";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useResolvedProduct } from "@/hooks/use-resolved-demo-media";
import { breakpoints, useMediaQuery } from "@/hooks/use-media-query";
import { useAddToCartContext } from "@/components/providers/add-to-cart-provider";
import type { Product, SubstitutionPreference } from "@/types/domain";
import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface ProductDetailPanelProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductDetailPanel({
  product,
  open,
  onOpenChange,
}: ProductDetailPanelProps) {
  const isTabletUp = useMediaQuery(breakpoints.tabletUp);

  if (!product) return null;

  const body = (
    <ProductDetailBody
      key={product.id}
      product={product}
      onClose={() => onOpenChange(false)}
    />
  );

  if (isTabletUp) {
    return (
      <Modal open={open} onOpenChange={onOpenChange} title={product.name}>
        {open ? body : null}
      </Modal>
    );
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={product.name}>
      {open ? body : null}
    </BottomSheet>
  );
}

function ProductDetailBody({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const resolved = useResolvedProduct(product);
  const { tryAdd } = useAddToCartContext();
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState("");
  const [substitution, setSubstitution] =
    useState<SubstitutionPreference>("allow_substitutions");

  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-xl bg-muted">
        <Image src={resolved.imageUrl} alt="" fill className="object-contain p-4" />
      </div>
      <div>
        <p className="text-lg font-semibold text-mh-text">{resolved.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">{resolved.description}</p>
        <p className="mt-2 text-xl font-semibold text-mh-primary">
          ${resolved.price.toFixed(2)}
        </p>
        {resolved.quantityAvailable !== undefined ? (
          <p className="mt-1 text-xs text-muted-foreground">
            ~{resolved.quantityAvailable} available (demo inventory)
          </p>
        ) : null}
        {!product.inStock ? (
          <p className="mt-1 text-xs font-medium text-destructive">Currently unavailable</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label>Substitution preference</Label>
        <Select
          value={substitution}
          onValueChange={(v) => setSubstitution(v as SubstitutionPreference)}
        >
          <SelectTrigger className="h-11 rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="allow_substitutions">Allow substitutions</SelectItem>
            <SelectItem value="contact_me">Contact me first</SelectItem>
            <SelectItem value="no_substitutions">No substitutions</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="instructions">Special instructions</Label>
        <Input
          id="instructions"
          className="h-11 rounded-xl"
          placeholder="e.g. extra napkins, light ice"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-11 w-11 rounded-xl"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-8 text-center font-medium">{quantity}</span>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-11 w-11 rounded-xl"
            onClick={() => setQuantity((q) => q + 1)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Button
          type="button"
          className="h-11 min-h-[44px] flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
          disabled={!resolved.inStock}
          onClick={() => {
            const added = tryAdd(resolved, {
              quantity,
              specialInstructions: instructions || undefined,
              substitutionPreference: substitution,
            });
            if (added) {
              ToastNotification.success("Added to cart", resolved.name);
              onClose();
            }
          }}
        >
          Add to cart
        </Button>
      </div>
    </div>
  );
}