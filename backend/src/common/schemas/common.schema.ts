import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce
    .number({ message: "Invalid id" })
    .int("Invalid id")
    .positive("Invalid id"),
});

export type IdParam = z.infer<typeof idParamSchema>;

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().trim().optional(),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
