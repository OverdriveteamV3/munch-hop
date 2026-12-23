import { financialLiveModeEnabled } from "@/server/config/env";
import {
  MockStripeConnectAdapter,
  StripeConnectAdapterLive,
  type StripeConnectAdapter,
} from "@/server/providers/payments/stripe-connect";
import {
  MockStripeIssuingAdapter,
  StripeIssuingAdapterLive,
  type StripeIssuingAdapter,
} from "@/server/providers/payments/stripe-issuing";
import {
  MockStripePaymentsAdapter,
  StripePaymentsAdapterLive,
  type StripePaymentsAdapter,
} from "@/server/providers/payments/stripe-payments";

export interface PaymentProviders {
  payments: StripePaymentsAdapter;
  connect: StripeConnectAdapter;
  issuing: StripeIssuingAdapter;
}

/** Mock providers are always the default; live Stripe requires explicit FINANCIAL_LIVE_MODE. */
export function getPaymentProviders(): PaymentProviders {
  if (financialLiveModeEnabled()) {
    return {
      payments: new StripePaymentsAdapterLive(),
      connect: new StripeConnectAdapterLive(),
      issuing: new StripeIssuingAdapterLive(),
    };
  }
  return {
    payments: new MockStripePaymentsAdapter(),
    connect: new MockStripeConnectAdapter(),
    issuing: new MockStripeIssuingAdapter(),
  };
}