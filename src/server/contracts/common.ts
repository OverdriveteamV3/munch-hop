import { z } from "zod";

export const uuidSchema = z.string().uuid();

export const paginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

export interface ServiceResult<T> {
  data: T;
}

export interface ServiceError {
  code: string;
  message: string;
  status: number;
}