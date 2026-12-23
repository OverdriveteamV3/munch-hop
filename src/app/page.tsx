import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { brand } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Shield, Store, Truck, UtensilsCrossed } from "lucide-react";
import Link from "next/link";

const entries = [
  {
    title: "Order as a customer",
    description: "Browse neighborhood stores within an 8-block walkable zone.",
    href: "/customer",
    icon: UtensilsCrossed,
  },
  {
    title: "Workforce hub",
    description: "Couriers and auditors manage jobs, cards, and earnings.",
    href: "/workforce",
    icon: Truck,
  },
  {
    title: "Merchant console",
    description: "Run orders, catalog, inventory, and store financials.",
    href: "/merchant",
    icon: Store,
  },
  {
    title: "Admin demo",
    description: "Dispatch, zones, workforce, and platform operations preview.",
    href: "/admin",
    icon: Shield,
  },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="safe-top border-b border-border bg-mh-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 md:px-6">
          <MunchHopLogo size="md" />
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="h-11 min-h-[44px] rounded-xl"
              render={<Link href="/login" />}
            >
              Log in
            </Button>
            <Button
              className="h-11 min-h-[44px] rounded-full bg-mh-primary hover:bg-mh-primary-hover"
              render={<Link href="/register" />}
            >
              Sign up
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-16">
        <section className="grid gap-10 md:grid-cols-2 md:items-center">
          <div className="space-y-5">
            <p className="text-sm font-medium text-mh-primary">Hyperlocal delivery</p>
            <h1 className="text-3xl font-semibold tracking-tight text-mh-text md:text-4xl">
              {brand.tagline}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
              Munch Hop connects you with bodegas, pizzerias, convenience stores,
              food trucks, bakeries, delis, and groceries—delivered from around the corner.
            </p>
            <Button
              size="lg"
              className="h-12 rounded-full bg-mh-primary px-8 hover:bg-mh-primary-hover"
              render={<Link href="/customer" />}
            >
              Start ordering
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <Card className="rounded-2xl border-border bg-mh-surface shadow-sm">
            <CardContent className="space-y-4 p-6">
              <p className="text-sm font-medium text-mh-text">Phase 01 foundation</p>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>Responsive web app across mobile, tablet, and desktop</li>
                <li>Shared design system and demo data services</li>
                <li>Role previews for customers, workforce, merchants, and admins</li>
                <li>PWA-ready configuration for future installable builds</li>
              </ul>
              <p className="text-xs text-muted-foreground">
                Payments and live APIs are intentionally not connected in this phase.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          {entries.map((entry) => {
            const Icon = entry.icon;
            return (
              <Link key={entry.href} href={entry.href} className="group">
                <Card className="h-full rounded-2xl border-border/80 mh-shadow-card transition-shadow group-hover:shadow-md">
                  <CardContent className="flex h-full flex-col gap-3 p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mh-primary-soft">
                      <Icon className="h-5 w-5 text-mh-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-mh-text">{entry.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {entry.description}
                      </p>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-mh-primary">
                      Enter <ArrowRight className="h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}