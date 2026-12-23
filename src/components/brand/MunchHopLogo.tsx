import { brand } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface MunchHopLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { mark: "h-8 w-8", text: "text-base" },
  md: { mark: "h-10 w-10", text: "text-lg" },
  lg: { mark: "h-12 w-12", text: "text-xl" },
};

export function MunchHopLogo({
  className,
  showWordmark = true,
  size = "md",
}: MunchHopLogoProps) {
  const s = sizeMap[size];
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          s.mark,
          "flex shrink-0 items-center justify-center rounded-xl bg-mh-primary text-white shadow-sm",
        )}
        aria-hidden
      >
        <span className="text-sm font-bold tracking-tight">MH</span>
      </div>
      {showWordmark ? (
        <div className="min-w-0">
          <p className={cn(s.text, "font-semibold leading-tight text-mh-text")}>
            {brand.name}
          </p>
        </div>
      ) : null}
    </div>
  );
}