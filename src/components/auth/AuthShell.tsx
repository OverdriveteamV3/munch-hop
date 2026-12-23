import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { brand } from "@/lib/brand";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <div className="mh-gradient px-4 pb-16 pt-10 text-white md:pb-20 md:pt-14">
        <div className="mx-auto max-w-md">
          <Link href="/" className="inline-block rounded-2xl bg-white/95 px-3 py-2">
            <MunchHopLogo size="md" />
          </Link>
          <p className="mt-4 text-sm text-white/90">{brand.tagline}</p>
        </div>
      </div>
      <Card className="relative z-10 mx-auto -mt-10 max-w-md rounded-3xl border-border/80 mh-shadow-soft">
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
      <p className="mx-auto mt-6 max-w-md px-4 text-center text-xs text-muted-foreground">
        Demo authentication only — not production security.
      </p>
    </div>
  );
}