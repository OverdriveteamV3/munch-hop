"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dollarsToCents, formatMoney } from "@/lib/money";
import { stockStatusLabel } from "@/stores/use-inventory-store";
import type { Product } from "@/types/domain";
import type { ProductVerificationDraft, StockStatus } from "@/types/inventory-audit";
import { useState } from "react";

const STOCK_OPTIONS: StockStatus[] = [
  "in_stock",
  "low_stock",
  "out_of_stock",
  "discontinued",
  "unknown",
];

interface ProductVerificationFormProps {
  auditJobId: string;
  auditorId: string;
  upc: string;
  matchedProduct: Product | null;
  onSave: (draft: Omit<ProductVerificationDraft, "id" | "auditJobId" | "verifiedAt">) => void;
  onCancel: () => void;
}

export function ProductVerificationForm({
  auditJobId,
  auditorId,
  upc,
  matchedProduct,
  onSave,
  onCancel,
}: ProductVerificationFormProps) {
  const isNew = !matchedProduct;
  const [productName, setProductName] = useState(matchedProduct?.name ?? "");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState(matchedProduct?.category ?? "");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState(matchedProduct?.unit ?? "each");
  const [price, setPrice] = useState(
    matchedProduct ? String(matchedProduct.price) : "",
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    matchedProduct?.inStock ? "in_stock" : "unknown",
  );
  const [qty, setQty] = useState(
    matchedProduct?.quantityAvailable != null
      ? String(matchedProduct.quantityAvailable)
      : "",
  );
  const [notes, setNotes] = useState("");
  const [productPhoto, setProductPhoto] = useState<string | undefined>();
  const [shelfPhoto, setShelfPhoto] = useState<string | undefined>();

  function readFile(file: File | undefined, setter: (v: string) => void) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-mh-surface p-4">
      <p className="text-sm font-semibold">
        {isNew ? "Unknown product — create record" : "Matched product"}
      </p>
      {matchedProduct ? (
        <p className="text-xs text-muted-foreground">
          Catalog: {matchedProduct.name} · expected{" "}
          {formatMoney(dollarsToCents(matchedProduct.price))}
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>UPC</Label>
          <Input className="h-11 rounded-xl" value={upc} readOnly />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Product name</Label>
          <Input
            className="h-11 rounded-xl"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Brand</Label>
          <Input className="h-11 rounded-xl" value={brand} onChange={(e) => setBrand(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Input className="h-11 rounded-xl" value={category} onChange={(e) => setCategory(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Size</Label>
          <Input
            className="h-11 rounded-xl"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder="12 oz"
          />
        </div>
        <div className="space-y-2">
          <Label>Unit</Label>
          <Input className="h-11 rounded-xl" value={unit} onChange={(e) => setUnit(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Current shelf price ($)</Label>
          <Input
            className="h-11 rounded-xl"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
          />
        </div>
        <div className="space-y-2">
          <Label>Stock status</Label>
          <select
            className="h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value as StockStatus)}
          >
            {STOCK_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {stockStatusLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>Estimated quantity</Label>
          <Input
            className="h-11 rounded-xl"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            inputMode="numeric"
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Product image
          <Input
            type="file"
            accept="image/*"
            className="mt-1 rounded-xl"
            onChange={(e) => readFile(e.target.files?.[0], setProductPhoto)}
          />
        </label>
        <label className="text-sm">
          Shelf image
          <Input
            type="file"
            accept="image/*"
            className="mt-1 rounded-xl"
            onChange={(e) => readFile(e.target.files?.[0], setShelfPhoto)}
          />
        </label>
      </div>
      <div className="space-y-2">
        <Label>Verification notes</Label>
        <Input className="h-11 rounded-xl" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <p className="text-xs text-muted-foreground">
        Auditor ref: {auditorId.slice(-8)} · Job {auditJobId} · Not published until admin approval
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="h-11 flex-1 rounded-xl" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          className="h-11 flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
          onClick={() => {
            const cents = dollarsToCents(parseFloat(price || "0"));
            onSave({
              upc,
              productId: matchedProduct?.id ?? null,
              productName: productName || "Unnamed product",
              brand,
              category,
              size,
              unit,
              currentPriceCents: cents,
              stockStatus,
              estimatedQuantity: qty ? Number.parseInt(qty, 10) : null,
              productImageDataUrl: productPhoto,
              shelfImageDataUrl: shelfPhoto,
              notes,
              auditorId,
              isNewProduct: isNew,
            });
          }}
        >
          Save verification
        </Button>
      </div>
    </div>
  );
}