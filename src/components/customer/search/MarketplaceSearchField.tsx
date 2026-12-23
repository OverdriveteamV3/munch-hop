"use client";

import { suggestedSearches } from "@/config/marketplace-categories";
import { cn } from "@/lib/utils";
import { autocompleteSuggestions } from "@/services/marketplace/search";
import { useSearchHistoryStore } from "@/stores/use-search-history-store";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

interface MarketplaceSearchFieldProps {
  className?: string;
  autoFocus?: boolean;
  defaultQuery?: string;
  onSubmitQuery?: (query: string) => void;
}

export function MarketplaceSearchField({
  className,
  autoFocus,
  defaultQuery = "",
  onSubmitQuery,
}: MarketplaceSearchFieldProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);
  const [open, setOpen] = useState(false);
  const recent = useSearchHistoryStore((s) => s.recent);
  const addSearch = useSearchHistoryStore((s) => s.addSearch);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return autocompleteSuggestions(query);
  }, [query]);

  const submit = (term: string) => {
    const t = term.trim();
    if (!t) return;
    addSearch(t);
    setOpen(false);
    if (onSubmitQuery) {
      onSubmitQuery(t);
      return;
    }
    router.push(`/customer/search?q=${encodeURIComponent(t)}`);
  };

  const showPanel = open && (query || recent.length > 0);

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-4 z-10 h-5 w-5 -translate-y-1/2 text-mh-primary" />
      <Input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit(query);
        }}
        placeholder="Search food, groceries, drinks…"
        autoFocus={autoFocus}
        className="h-12 min-h-[48px] w-full rounded-full border-border/80 bg-mh-surface pl-10 pr-10 text-base shadow-sm focus-visible:ring-mh-primary/30"
      />
      {query ? (
        <button
          type="button"
          className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
          onClick={() => setQuery("")}
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
      {showPanel ? (
        <div className="absolute top-[calc(100%+6px)] z-50 w-full overflow-hidden rounded-xl border border-border bg-mh-surface shadow-md">
          {suggestions.length > 0 ? (
            <ul className="border-b border-border py-1">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    className="w-full px-3 py-2.5 text-left text-sm hover:bg-muted"
                    onClick={() => submit(s)}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {recent.length > 0 && !query ? (
            <div className="py-1">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Recent</p>
              {recent.map((r) => (
                <button
                  key={r}
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onClick={() => submit(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          ) : null}
          {!query ? (
            <div className="border-t border-border py-2">
              <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Suggested</p>
              <div className="flex flex-wrap gap-2 px-3 pb-2">
                {suggestedSearches.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-mh-text hover:bg-accent"
                    onClick={() => submit(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}