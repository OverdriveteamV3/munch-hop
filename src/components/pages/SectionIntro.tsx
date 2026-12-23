import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface SectionIntroProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function SectionIntro({
  title,
  description,
  actions,
  className,
}: SectionIntroProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-mh-text md:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}