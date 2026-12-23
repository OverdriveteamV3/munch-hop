"use client";

import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { LocationSelector } from "@/components/shared/LocationSelector";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { useState } from "react";

const steps = [
  {
    title: "Choose your neighborhood",
    description: "Munch Hop delivers from stores within an 8-block walkable area.",
  },
  {
    title: "Pick how you'll use Munch Hop",
    description: "You can always switch demo roles later from the header.",
  },
  {
    title: "You're ready",
    description: "Start with customer ordering or explore workforce and merchant tools.",
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-lg space-y-6">
        <MunchHopLogo />
        <Card className="rounded-xl border-border shadow-sm">
          <CardContent className="space-y-6 p-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-mh-primary">
                Step {step + 1} of {steps.length}
              </p>
              <h1 className="mt-2 text-xl font-semibold text-mh-text">{current.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{current.description}</p>
            </div>
            {step === 0 ? <LocationSelector /> : null}
            {step === 1 ? (
              <div className="grid gap-2 text-sm">
                <Link
                  href="/customer"
                  className="rounded-xl border border-border p-3 hover:bg-muted"
                >
                  Customer ordering
                </Link>
                <Link
                  href="/workforce"
                  className="rounded-xl border border-border p-3 hover:bg-muted"
                >
                  Workforce tools
                </Link>
                <Link
                  href="/merchant"
                  className="rounded-xl border border-border p-3 hover:bg-muted"
                >
                  Merchant console
                </Link>
              </div>
            ) : null}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1 rounded-xl"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </Button>
              {isLast ? (
                <Button
                  className="h-11 flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
                  render={<Link href="/customer" />}
                  onClick={() =>
                    ToastNotification.success("Onboarding complete", "Welcome to the demo.")
                  }
                >
                  Start ordering
                </Button>
              ) : (
                <Button
                  type="button"
                  className="h-11 flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
                  onClick={() => setStep((s) => s + 1)}
                >
                  Continue
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}