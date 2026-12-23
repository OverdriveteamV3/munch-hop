import { cn } from "@/lib/utils";
import { MapPin } from "lucide-react";

interface MapContainerProps {
  title?: string;
  subtitle?: string;
  className?: string;
  heightClassName?: string;
}

export function MapContainer({
  title = "Delivery map preview",
  subtitle = "Interactive routing will connect in a later phase.",
  className,
  heightClassName = "h-48 md:h-64",
}: MapContainerProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-muted/60",
        heightClassName,
        className,
      )}
      aria-label={title}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(#E5E7EB 1px, transparent 1px), linear-gradient(90deg, #E5E7EB 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mh-primary/10">
          <MapPin className="h-5 w-5 text-mh-primary" />
        </div>
        <p className="text-sm font-medium text-mh-text">{title}</p>
        <p className="max-w-xs text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}