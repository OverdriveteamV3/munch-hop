"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useResolvedProductImage } from "@/hooks/use-resolved-demo-media";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useMerchantStore } from "@/stores/use-merchant-store";
import type { MerchantCatalogProduct } from "@/types/merchant-ops";
import { Pencil, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export function MerchantProductsView() {
  const merchantId = useMerchantId();
  const catalog = useMerchantStore((s) => s.getCatalog(merchantId));
  const upsertProduct = useMerchantStore((s) => s.upsertProduct);
  const archiveProduct = useMerchantStore((s) => s.archiveProduct);
  const addProduct = useMerchantStore((s) => s.addProduct);

  const visible = catalog.filter((p) => !p.archived);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionIntro
          title="Products"
          description="Manage menu items, modifiers, and availability."
        />
        <ProductDialog
          title="Add product"
          onSave={(draft) => {
            addProduct(merchantId, draft);
          }}
          trigger={
            <Button type="button" className="min-h-11 gap-2">
              <Plus className="size-4" />
              Add product
            </Button>
          }
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <MerchantProductCard
            key={product.id}
            product={product}
            merchantId={merchantId}
            upsertProduct={upsertProduct}
            archiveProduct={archiveProduct}
          />
        ))}
      </div>
    </div>
  );
}

function MerchantProductCard({
  product,
  merchantId,
  upsertProduct,
  archiveProduct,
}: {
  product: MerchantCatalogProduct;
  merchantId: string;
  upsertProduct: (product: MerchantCatalogProduct) => void;
  archiveProduct: (merchantId: string, productId: string) => void;
}) {
  const imageSrc = useResolvedProductImage(
    product.id,
    product.imageUrl || "/marketplace/products/pizza.svg",
  );
  return (
    <article className="rounded-xl border bg-card p-3">
            <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-lg bg-muted">
              <Image
                src={imageSrc}
                alt=""
                fill
                className="object-cover"
                sizes="240px"
              />
            </div>
            <p className="font-semibold leading-tight">{product.name}</p>
            <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
            <p className="mt-1 text-sm">
              ${product.price.toFixed(2)} · {product.category}
            </p>
            {product.upc ? (
              <p className="text-xs text-muted-foreground">UPC {product.upc}</p>
            ) : null}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Switch
                  checked={product.available && product.inStock}
                  onCheckedChange={(v) =>
                    upsertProduct({ ...product, available: v, inStock: v })
                  }
                />
                <span>Available</span>
              </div>
              <ProductDialog
                title="Edit product"
                product={product}
                onSave={(draft) =>
                  upsertProduct({
                    ...product,
                    ...draft,
                    id: product.id,
                    merchantId,
                  })
                }
                trigger={
                  <Button type="button" variant="outline" size="icon" aria-label="Edit">
                    <Pencil className="size-4" />
                  </Button>
                }
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2 text-destructive"
              onClick={() => archiveProduct(merchantId, product.id)}
            >
              Archive
            </Button>
    </article>
  );
}

function ProductDialog({
  title,
  product,
  onSave,
  trigger,
}: {
  title: string;
  product?: MerchantCatalogProduct;
  onSave: (
    draft: Omit<MerchantCatalogProduct, "id" | "merchantId" | "archived">,
  ) => void;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [category, setCategory] = useState(product?.category ?? "General");
  const [upc, setUpc] = useState(product?.upc ?? "");
  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl ?? "/marketplace/products/pizza.svg",
  );
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [available, setAvailable] = useState(product?.available ?? true);

  return (
    <>
      <span
        className="inline-flex"
        role="presentation"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen(true);
        }}
      >
        {trigger}
      </span>
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Description">
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Price (USD)">
            <Input
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </Field>
          <Field label="Category">
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
          </Field>
          <Field label="UPC">
            <Input value={upc} onChange={(e) => setUpc(e.target.value)} />
          </Field>
          <Field label="Image URL">
            <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </Field>
          <div className="flex items-center justify-between">
            <span className="text-sm">In stock</span>
            <Switch checked={inStock} onCheckedChange={setInStock} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Listed on storefront</span>
            <Switch checked={available} onCheckedChange={setAvailable} />
          </div>
          <Button
            type="button"
            className="w-full min-h-11"
            onClick={() => {
              const parsed = Number.parseFloat(price);
              onSave({
                name,
                description,
                price: Number.isFinite(parsed) ? parsed : 0,
                category,
                upc: upc || undefined,
                imageUrl,
                inStock,
                available,
                modifiers: product?.modifiers ?? [],
              });
              setOpen(false);
            }}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}