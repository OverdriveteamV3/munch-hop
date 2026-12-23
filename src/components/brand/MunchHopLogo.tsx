import { brand } from "@/lib/brand";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface MunchHopLogoProps {
  className?: string;
  /** Full wordmark image vs compact mark crop */
  variant?: "full" | "mark";
  size?: "sm" | "md" | "lg" | "xl";
  priority?: boolean;
}

const heightMap = {
  sm: 32,
  md: 40,
  lg: 56,
  xl: 72,
};

const widthMap = {
  sm: 128,
  md: 168,
  lg: 240,
  xl: 308,
};

const markWidthMap = {
  sm: 40,
  md: 48,
  lg: 60,
  xl: 76,
};

export function MunchHopLogo({
  className,
  variant = "full",
  size = "md",
  priority,
}: MunchHopLogoProps) {
  const h = heightMap[size];
  const w = variant === "mark" ? markWidthMap[size] : widthMap[size];

  return (
    <div className={cn("relative inline-flex shrink-0 items-center", className)}>
      <Image
        src={brand.logoSrc}
        alt={brand.nameSpaced}
        width={w}
        height={h}
        priority={priority}
        className="h-auto max-h-[var(--logo-h)] w-auto max-w-full object-contain object-left"
        style={{ ["--logo-h" as string]: `${h}px`, maxWidth: w }}
      />
    </div>
  );
}