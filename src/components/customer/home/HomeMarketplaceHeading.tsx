/** Hero headline above the home search field — matches brand marketing lockup. */
export function HomeMarketplaceHeading() {
  return (
    <div className="space-y-1.5">
      <h1 className="text-[2.35rem] font-extrabold leading-[1.08] tracking-tight text-mh-text sm:text-[2.65rem] md:text-6xl md:leading-[1.05]">
        <span className="block">Local Eats &amp; Essentials</span>
        <span className="block">
          Delivered in <span className="text-mh-primary">8 Blocks</span>
        </span>
      </h1>
      <p className="pt-2 text-xl font-semibold text-muted-foreground md:text-2xl">
        Your neighborhood, on demand.
      </p>
    </div>
  );
}