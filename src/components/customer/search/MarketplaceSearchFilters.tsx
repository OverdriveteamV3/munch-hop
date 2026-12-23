"use client";

import { marketplaceCategories } from "@/config/marketplace-categories";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { SortOption } from "@/services/marketplace/search";
import type { MarketplaceCategorySlug } from "@/types/domain";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  DollarSign,
  Footprints,
  LayoutGrid,
  MapPin,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";

const DISTANCE_OPTIONS = ["2", "4", "6", "8"] as const;
const PRICE_OPTIONS = ["10", "20", "30", "50"] as const;

const SORT_OPTIONS: {
  value: SortOption;
  label: string;
  icon: typeof Sparkles;
}[] = [
  { value: "relevance", label: "Relevance", icon: Sparkles },
  { value: "distance", label: "Nearest", icon: MapPin },
  { value: "price_low", label: "Price ↑", icon: ArrowUpWideNarrow },
  { value: "price_high", label: "Price ↓", icon: ArrowDownWideNarrow },
];

export interface MarketplaceSearchFiltersProps {
  category: MarketplaceCategorySlug | "all";
  maxDistance: string;
  maxPrice: string;
  inStockOnly: boolean;
  openOnly: boolean;
  sort: SortOption;
  onCategoryChange: (value: MarketplaceCategorySlug | "all") => void;
  onMaxDistanceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onInStockOnlyChange: (value: boolean) => void;
  onOpenOnlyChange: (value: boolean) => void;
  onSortChange: (value: SortOption) => void;
  className?: string;
}

function isDefaultFilters(props: MarketplaceSearchFiltersProps): boolean {
  return (
    props.category === "all" &&
    props.maxDistance === "8" &&
    props.maxPrice === "50" &&
    props.inStockOnly === true &&
    props.openOnly === false &&
    props.sort === "relevance"
  );
}

function FilterBlock({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: typeof LayoutGrid;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {Icon ? <Icon className="h-3.5 w-3.5 text-mh-primary" aria-hidden /> : null}
        {title}
      </p>
      {children}
    </div>
  );
}

function SegmentedOption({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-xl border px-2 text-center text-xs font-semibold transition-colors",
        selected
          ? "border-mh-primary bg-mh-primary text-white shadow-sm"
          : "border-border bg-background text-mh-text hover:border-mh-primary/40 hover:bg-mh-primary-soft/50",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function MarketplaceSearchFilters(props: MarketplaceSearchFiltersProps) {
  const {
    category,
    maxDistance,
    maxPrice,
    inStockOnly,
    openOnly,
    sort,
    onCategoryChange,
    onMaxDistanceChange,
    onMaxPriceChange,
    onInStockOnlyChange,
    onOpenOnlyChange,
    onSortChange,
    className,
  } = props;

  const showReset = !isDefaultFilters(props);

  const resetAll = () => {
    onCategoryChange("all");
    onMaxDistanceChange("8");
    onMaxPriceChange("50");
    onInStockOnlyChange(true);
    onOpenOnlyChange(false);
    onSortChange("relevance");
  };

  return (
    <aside
      className={cn(
        "space-y-5 rounded-2xl border border-border/80 bg-mh-surface p-4 mh-shadow-card md:p-5",
        "lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-mh-text">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mh-primary-soft text-mh-primary">
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
            </span>
            Filters
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Narrow results across the demo zone.</p>
        </div>
        {showReset ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 shrink-0 rounded-lg text-xs text-mh-primary hover:bg-mh-primary-soft"
            onClick={resetAll}
          >
            Reset
          </Button>
        ) : null}
      </div>

      <FilterBlock title="Category" icon={LayoutGrid}>
        <div className="flex flex-wrap gap-1.5">
          <SegmentedOption
            selected={category === "all"}
            onClick={() => onCategoryChange("all")}
            className="px-3"
          >
            All
          </SegmentedOption>
          {marketplaceCategories.map((c) => {
            const Icon = c.icon;
            return (
              <SegmentedOption
                key={c.slug}
                selected={category === c.slug}
                onClick={() => onCategoryChange(c.slug)}
                className="inline-flex items-center gap-1 px-2.5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden />
                <span className="truncate">{c.label}</span>
              </SegmentedOption>
            );
          })}
        </div>
      </FilterBlock>

      <Separator className="bg-border/80" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <FilterBlock title="Walk distance" icon={Footprints}>
          <div className="grid grid-cols-4 gap-1.5">
            {DISTANCE_OPTIONS.map((n) => (
              <SegmentedOption
                key={n}
                selected={maxDistance === n}
                onClick={() => onMaxDistanceChange(n)}
              >
                {n}
                <span className="block text-[10px] font-medium opacity-80">blk</span>
              </SegmentedOption>
            ))}
          </div>
        </FilterBlock>

        <FilterBlock title="Max item price" icon={DollarSign}>
          <div className="grid grid-cols-4 gap-1.5">
            {PRICE_OPTIONS.map((n) => (
              <SegmentedOption
                key={n}
                selected={maxPrice === n}
                onClick={() => onMaxPriceChange(n)}
              >
                ${n}
              </SegmentedOption>
            ))}
          </div>
        </FilterBlock>
      </div>

      <div className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-3">
        <ToggleRow
          id="filter-in-stock"
          label="In stock only"
          hint="Hide unavailable items"
          checked={inStockOnly}
          onCheckedChange={onInStockOnlyChange}
        />
        <ToggleRow
          id="filter-open-only"
          label="Open now"
          hint="Merchants accepting orders"
          checked={openOnly}
          onCheckedChange={onOpenOnlyChange}
        />
      </div>

      <FilterBlock title="Sort by">
        <div className="grid grid-cols-2 gap-1.5">
          {SORT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <SegmentedOption
                key={opt.value}
                selected={sort === opt.value}
                onClick={() => onSortChange(opt.value)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {opt.label}
              </SegmentedOption>
            );
          })}
        </div>
      </FilterBlock>
    </aside>
  );
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  hint: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-medium text-mh-text">
          {label}
        </Label>
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}