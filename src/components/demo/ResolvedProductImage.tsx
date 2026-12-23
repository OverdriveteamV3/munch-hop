"use client";

import { useResolvedProductImage } from "@/hooks/use-resolved-demo-media";
import Image from "next/image";
import { cn } from "@/lib/utils";

type ResolvedProductImageProps = {
  productId: string;
  fallback: string;
  alt?: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
};

/** Product photo that follows the live demo media catalog rotation. */
export function ResolvedProductImage({
  productId,
  fallback,
  alt = "",
  className,
  imageClassName,
  sizes,
}: ResolvedProductImageProps) {
  const src = useResolvedProductImage(productId, fallback);
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        className={cn("object-contain p-2", imageClassName)}
        sizes={sizes}
      />
    </div>
  );
}