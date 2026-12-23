"use client";

import { OrderSummaryBreakdown } from "@/components/customer/checkout/OrderSummaryBreakdown";
import { DeliveryJobCard } from "@/components/workforce/DeliveryJobCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DELIVERY_STEP_LABELS,
  stepProgressIndex,
  totalProgressSteps,
} from "@/lib/workforce/delivery-workflow";
import { formatMoney } from "@/lib/money";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { Headphones, MapPin, Navigation, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { WorkerLocationTracker } from "@/components/dispatch/WorkerLocationTracker";
import { useMemo, useState } from "react";

interface ActiveDeliveryViewProps {
  jobId: string;
}

export function ActiveDeliveryView({ jobId }: ActiveDeliveryViewProps) {
  const user = useDemoSessionStore((s) => s.currentUser());
  const job = useWorkforceStore((s) => s.deliveryJobs.find((j) => j.id === jobId));
  const finCard = useFinancialStore((s) => s.getCardForWorker(user.id));
  const recordPurchase = useFinancialStore((s) => s.recordSimulatedPurchase);
  const getAuth = useFinancialStore((s) => s.getActiveAuthorizationForJob);
  const remainingCard = useFinancialStore((s) => s.remainingOnCard(finCard.id));
  const acceptDeliveryJob = useWorkforceStore((s) => s.acceptDeliveryJob);
  const advanceDeliveryStep = useWorkforceStore((s) => s.advanceDeliveryStep);
  const setChecklistItem = useWorkforceStore((s) => s.setChecklistItem);
  const requestSubstitution = useWorkforceStore((s) => s.requestSubstitution);
  const authorizePurchase = useWorkforceStore((s) => s.authorizePurchase);
  const uploadReceipt = useWorkforceStore((s) => s.uploadReceipt);
  const submitProofOfDelivery = useWorkforceStore((s) => s.submitProofOfDelivery);
  const order = useOrdersStore((s) => (job ? s.getOrder(job.orderId) : undefined));

  const [pin, setPin] = useState("");
  const [notes, setNotes] = useState("");
  const [photoReady, setPhotoReady] = useState(false);

  const progress = useMemo(() => {
    if (!job) return { current: 0, total: 1 };
    return {
      current: stepProgressIndex(job.workflowStep),
      total: totalProgressSteps(job.purchaseRequired),
    };
  }, [job]);

  if (!job) {
    return (
      <div className="space-y-4">
        <SectionIntro title="Delivery not found" description="This job may have been removed." />
        <Button render={<Link href="/workforce/jobs" />}>Back to jobs</Button>
      </div>
    );
  }

  const showAcceptOnly = job.status === "available";

  if (showAcceptOnly) {
    return (
      <div className="space-y-4">
        <SectionIntro title="Delivery job" description={job.merchantName} />
        <DeliveryJobCard
          job={job}
          workerId={user.id}
          onAccept={acceptDeliveryJob}
          showAccept
        />
      </div>
    );
  }

  if (job.assignedWorkerId && job.assignedWorkerId !== user.id) {
    return (
      <SectionIntro
        title="Job unavailable"
        description="Another worker accepted this assignment."
      />
    );
  }

  const stepLabel = DELIVERY_STEP_LABELS[job.workflowStep];
  const activePurchaseAuth = getAuth(job.id);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
      <div className="space-y-4">
        <SectionIntro title={job.merchantName} description={`Delivery · ${job.orderId}`} />
        <div className="rounded-xl border border-border bg-mh-surface p-4">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>
              Step {progress.current + 1} / {progress.total}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-mh-primary transition-all"
              style={{ width: `${((progress.current + 1) / progress.total) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-medium text-mh-text">{stepLabel}</p>
        </div>
        {job.assignedWorkerId === user.id ? (
          <WorkerLocationTracker workerId={user.id} jobId={job.id} kind="delivery" />
        ) : null}

        <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
          <p className="font-semibold text-mh-text">Merchant</p>
          <p>{job.merchantAddress}</p>
          {job.customerAddressFull ? (
            <>
              <p className="mt-3 font-semibold text-mh-text">Customer</p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4" />
                {job.customerAddressFull}
              </p>
              {job.customerInstructions ? (
                <p className="mt-1 text-muted-foreground">{job.customerInstructions}</p>
              ) : null}
            </>
          ) : null}
        </div>

        {(job.workflowStep === "shopping" ||
          job.workflowStep === "substitution_requested") && (
          <div className="rounded-xl border border-border bg-mh-surface p-4">
            <p className="mb-2 text-sm font-semibold">Product checklist</p>
            <ul className="space-y-2">
              {job.checklist.map((item) => (
                <li
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={item.available === true ? "default" : "outline"}
                      className="rounded-lg"
                      onClick={() =>
                        setChecklistItem(job.id, item.productId, true)
                      }
                    >
                      In stock
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={item.available === false ? "destructive" : "outline"}
                      className="rounded-lg"
                      onClick={() =>
                        requestSubstitution(job.id, item.productId)
                      }
                    >
                      Substitute
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {job.purchaseRequired &&
        (job.workflowStep === "purchase_authorized" ||
          job.workflowStep === "shopping") ? (
          <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
            <p className="font-semibold">Purchasing card</p>
            <p className="text-muted-foreground">{finCard.maskedPan}</p>
            <p>Available: {formatMoney(remainingCard)}</p>
            <p className="text-xs text-muted-foreground">
              Earnings balance is separate from card spend limits.
            </p>
            {!job.purchasingAuthorized ? (
              <Button
                type="button"
                className="mt-2 rounded-xl"
                onClick={() => {
                  const amount = order?.pricing.merchandiseSubtotalCents ?? 3000;
                  if (authorizePurchase(job.id, amount)) {
                    ToastNotification.success(
                      "Authorization active (demo)",
                      `Approved ${formatMoney(amount)} on purchasing card.`,
                    );
                  } else {
                    ToastNotification.error("Authorization failed", "Insufficient card limit.");
                  }
                }}
              >
                Activate purchasing authorization
              </Button>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="font-medium text-emerald-700">Authorization active (demo)</p>
                {job.workflowStep === "purchase_authorized" && activePurchaseAuth ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="rounded-xl"
                    onClick={() => {
                      const amount =
                        activePurchaseAuth.remainingAuthorizedCents ||
                        order?.pricing.merchandiseSubtotalCents ||
                        3000;
                      const result = recordPurchase(activePurchaseAuth.id, amount);
                      if (result.ok) {
                        ToastNotification.success(
                          "Purchase recorded (demo)",
                          formatMoney(amount),
                        );
                        advanceDeliveryStep(job.id, user.id);
                      } else {
                        ToastNotification.error("Declined", result.reason ?? "Purchase failed");
                      }
                    }}
                  >
                    Complete simulated purchase
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        ) : null}

        {job.workflowStep === "receipt_uploaded" ||
        job.workflowStep === "purchase_complete" ||
        (job.workflowStep === "shopping" && !job.purchaseRequired) ? (
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              uploadReceipt(job.id);
              ToastNotification.success("Receipt uploaded", "Demo file attached.");
              advanceDeliveryStep(job.id, user.id);
            }}
          >
            Upload receipt (demo)
          </Button>
        ) : null}

        {job.workflowStep === "proof_of_delivery" ? (
          <div className="space-y-3 rounded-xl border border-border bg-mh-surface p-4">
            <p className="text-sm font-semibold">Delivery confirmation</p>
            <label className="flex min-h-[44px] items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={photoReady}
                onChange={(e) => setPhotoReady(e.target.checked)}
              />
              Photo uploaded (simulated)
            </label>
            <div className="space-y-2">
              <Label htmlFor="deliveryPin">Delivery PIN (demo hint: check job record)</Label>
              <Input
                id="deliveryPin"
                className="h-11 rounded-xl"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="4-digit PIN"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryNotes">Delivery notes</Label>
              <Input
                id="deliveryNotes"
                className="h-11 rounded-xl"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Demo PIN for this job: {job.deliveryPin} (shown for testing only)
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {job.workflowStep !== "proof_of_delivery" &&
          job.workflowStep !== "completed" ? (
            <Button
              type="button"
              className="h-11 flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
              onClick={() => {
                advanceDeliveryStep(job.id, user.id);
                ToastNotification.info("Step updated", DELIVERY_STEP_LABELS[job.workflowStep]);
              }}
            >
              Complete current step
            </Button>
          ) : null}
          {job.workflowStep === "proof_of_delivery" ? (
            <Button
              type="button"
              className="h-11 flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
              onClick={() => {
                const result = submitProofOfDelivery(job.id, {
                  pin,
                  notes,
                  photoUploaded: photoReady,
                });
                if (result.ok) {
                  ToastNotification.success(
                    "Delivery complete",
                    `Earned ${formatMoney(job.basePayCents + job.tipEstimateCents)}`,
                  );
                } else {
                  ToastNotification.error("Not confirmed", result.message ?? "");
                }
              }}
            >
              Confirm delivery
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-2 rounded-xl"
            onClick={() =>
              ToastNotification.info("Navigation", "Opens maps provider in production.")
            }
          >
            <Navigation className="h-4 w-4" />
            Navigate
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-2"
            onClick={() => ToastNotification.info("Support", "Demo support queue.")}
          >
            <Headphones className="h-4 w-4" />
            Contact support
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-2"
            onClick={() => ToastNotification.info("Report", "Issue logged (demo).")}
          >
            <AlertTriangle className="h-4 w-4" />
            Report problem
          </Button>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="relative min-h-[220px] overflow-hidden rounded-2xl border border-dashed border-amber-400/60 bg-gradient-to-br from-slate-100 to-sky-50 p-4">
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
            Simulated map
          </span>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Route preview — live GPS when maps provider is connected
          </p>
        </div>
        {order ? (
          <div className="rounded-xl border border-border bg-mh-surface p-4">
            <p className="mb-2 text-sm font-semibold">Order payout estimate</p>
            <OrderSummaryBreakdown totals={order.pricing} compact />
          </div>
        ) : null}
        {job.workflowStep === "completed" ? (
          <Button className="w-full rounded-xl" render={<Link href="/workforce/earnings" />}>
            View earnings
          </Button>
        ) : null}
      </aside>
    </div>
  );
}