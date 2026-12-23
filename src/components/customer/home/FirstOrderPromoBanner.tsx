import { Tag } from "lucide-react";

export function FirstOrderPromoBanner() {
  return (
    <section
      className="flex flex-wrap items-center justify-between gap-3 rounded-3xl mh-gradient px-5 py-4 text-white mh-shadow-soft"
      aria-label="First order promotion"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Tag className="h-5 w-5" />
        </span>
        <div>
          <p className="text-lg font-bold leading-tight">$5 OFF</p>
          <p className="text-sm text-white/90">Your first order</p>
        </div>
      </div>
      <code className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold tracking-wide">
        Use code: MUNCH5
      </code>
    </section>
  );
}