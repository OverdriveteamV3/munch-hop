"use client";

import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { getMerchantById } from "@/services/demo";
import type { Product } from "@/types/domain";

interface MerchantSwitchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingProduct: Product | null;
  currentMerchantId: string | null;
  onConfirm: () => void;
}

export function MerchantSwitchDialog({
  open,
  onOpenChange,
  pendingProduct,
  currentMerchantId,
  onConfirm,
}: MerchantSwitchDialogProps) {
  const currentName = currentMerchantId
    ? getMerchantById(currentMerchantId)?.name
    : "another store";
  const nextName = pendingProduct
    ? getMerchantById(pendingProduct.merchantId)?.name
    : "this store";

  return (
    <ConfirmationDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Replace cart?"
      description={`Your cart has items from ${currentName ?? "another store"}. Munch Hop allows one merchant per order. Add from ${nextName} and replace your cart?`}
      confirmLabel="Replace cart"
      destructive
      onConfirm={onConfirm}
    />
  );
}