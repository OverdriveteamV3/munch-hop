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
    <div className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto mb-8 max-w-md">
        <Link href="/">
          <MunchHopLogo />
        </Link>
        <p className="mt-2 text-sm text-muted-foreground">{brand.tagline}</p>
      </div>
      <Card className="mx-auto max-w-md rounded-xl border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}