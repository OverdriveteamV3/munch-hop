import { z } from "zod";
import { paginationSchema, uuidSchema } from "@/server/contracts/common";

export const createOrderBodySchema = z.object({
  merchantId: uuidSchema,
  cartId: uuidSchema.optional(),
  delivery: z.object({
    streetAddress: z.string().min(3).max(200),
    apartmentFloor: z.string().max(50).optional(),
    instructions: z.string().max(500).optional(),
    contactName: z.string().min(1).max(100),
    contactPhone: z.string().min(7).max(20),
    contactless: z.boolean().default(false),
  }),
  tipCents: z.number().int().min(0).max(500_00),
  promoCode: z.string().max(32).optional(),
  idempotencyKey: z.string().min(8).max(128),
});

export const assignDeliveryJobSchema = z.object({
  deliveryJobId: uuidSchema,
  workerId: uuidSchema,
});

export const merchantProductUpsertSchema = z.object({
  merchantId: uuidSchema,
  name: z.string().min(1).max(200),
  priceCents: z.number().int().min(0),
  sku: z.string().max(64).optional(),
  productId: uuidSchema.optional(),
  isAvailable: z.boolean().default(true),
});

export const ledgerPostRequestSchema = z.object({
  description: z.string().min(3).max(500),
  referenceType: z.string().min(1).max(64),
  referenceId: uuidSchema,
  idempotencyKey: z.string().min(8).max(128),
  postings: z
    .array(
      z.object({
        accountCode: z.string().min(1).max(64),
        debitCents: z.number().int().min(0),
        creditCents: z.number().int().min(0),
        merchantId: uuidSchema.optional(),
      }),
    )
    .min(2),
});

export const listOrdersQuerySchema = paginationSchema.extend({
  status: z.string().optional(),
  merchantId: uuidSchema.optional(),
  customerId: uuidSchema.optional(),
});