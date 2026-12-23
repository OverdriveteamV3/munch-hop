"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { inventory as demoInventory } from "@/services/demo";
import { useMemo, useState } from "react";

export function MerchantInventoryView() {
  const merchantId = useMerchantId();
  const catalog = useMerchantStore((s) => s.getCatalog(merchantId));
  const bulkSetStock = useMerchantStore((s) => s.bulkSetStock);
  const csvPreview = useMerchantStore((s) => s.csvImportPreview);
  const setCsvImportPreview = useMerchantStore((s) => s.setCsvImportPreview);
  const getConfidence = useInventoryStore((s) => s.getProductConfidence);
  const [lowOnly, setLowOnly] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const rows = useMemo(() => {
    return catalog
      .filter((p) => !p.archived)
      .map((p) => {
        const inv = demoInventory.find((i) => i.productId === p.id);
        const confidence = getConfidence(p.id);
        return {
          ...p,
          quantity: inv?.quantityOnHand ?? 0,
          lastAuditedAt: inv?.lastAuditedAt ?? "—",
          lastAuditor: "Field team",
          confidence: confidence.score,
          priceOk: true,
        };
      })
      .filter((r) => (lowOnly ? !r.inStock || r.quantity <= 8 : true));
  }, [catalog, getConfidence, lowOnly]);

  return (
    <div className="space-y-4">
      <SectionIntro
        title="Inventory"
        description="Stock levels, confidence scores, and bulk updates."
      />
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 rounded border"
            checked={lowOnly}
            onChange={(e) => setLowOnly(e.target.checked)}
          />
          Low stock only
        </label>
        <Button
          type="button"
          variant="secondary"
          disabled={selected.length === 0}
          onClick={() => bulkSetStock(merchantId, selected, true)}
        >
          Mark in stock
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={selected.length === 0}
          onClick={() => bulkSetStock(merchantId, selected, false)}
        >
          Mark out of stock
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setCsvImportPreview({
              fileName: "inventory-import-demo.csv",
              rows: [
                ["upc", "name", "qty", "price"],
                ["012345678905", "Demo Item A", "24", "3.99"],
                ["012345678912", "Demo Item B", "6", "5.49"],
              ],
            })
          }
        >
          CSV import preview
        </Button>
      </div>
      {csvPreview ? (
        <div className="overflow-x-auto rounded-xl border p-3 text-sm">
          <p className="mb-2 font-medium">Preview: {csvPreview.fileName}</p>
          <table className="w-full min-w-[28rem]">
            <tbody>
              {csvPreview.rows.map((row, i) => (
                <tr key={i} className="border-t">
                  {row.map((cell, j) => (
                    <td key={j} className="px-2 py-1">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[48rem] text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="p-3" />
              <th className="p-3">Product</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Last verified</th>
              <th className="p-3">Auditor</th>
              <th className="p-3">Confidence</th>
              <th className="p-3">Price OK</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t">
                <td className="p-3">
                  <input
                    type="checkbox"
                    className="size-4 rounded border"
                    checked={selected.includes(row.id)}
                    onChange={(e) => {
                      setSelected((prev) =>
                        e.target.checked
                          ? [...prev, row.id]
                          : prev.filter((id) => id !== row.id),
                      );
                    }}
                  />
                </td>
                <td className="p-3 font-medium">{row.name}</td>
                <td className="p-3">
                  {row.inStock ? `${row.quantity} on hand` : "Out of stock"}
                </td>
                <td className="p-3">{row.lastAuditedAt}</td>
                <td className="p-3">{row.lastAuditor}</td>
                <td className="p-3">{row.confidence}%</td>
                <td className="p-3">{row.priceOk ? "Yes" : "Review"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}