import { z } from "zod";
import { paginationQuerySchema } from "../../types";

export const InventorySchema = z.object({
  id: z.number().int().positive(),
  product_id: z.number().int().positive(),
  warehouse_id: z.number().int().positive(),
  quantity: z.coerce.number(),
  updated_at: z.coerce.date(),
});

export type Inventory = z.infer<typeof InventorySchema>;

export const CreateInventorySchema = z.object({
  product_id: z.coerce
    .number({ message: "product_id is required" })
    .int("product_id must be an integer")
    .positive("product_id must be positive"),
  warehouse_id: z.coerce
    .number({ message: "warehouse_id is required" })
    .int("warehouse_id must be an integer")
    .positive("warehouse_id must be positive"),
  quantity: z.coerce
    .number()
    .min(0, "quantity must be greater than or equal to 0")
    .optional()
    .default(0),
});

export type CreateInventoryInput = z.infer<typeof CreateInventorySchema>;

export const UpdateInventorySchema = CreateInventorySchema.partial();

export type UpdateInventoryInput = z.infer<typeof UpdateInventorySchema>;

export const InventoryQuerySchema = paginationQuerySchema.extend({
  product_id: z.coerce.number().int().positive().optional(),

  warehouse_id: z.coerce.number().int().positive().optional(),

  search: z.string().trim().optional(),
});

export type InventoryQuery = z.infer<typeof InventoryQuerySchema>;
