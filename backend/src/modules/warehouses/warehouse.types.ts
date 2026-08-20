import { z } from "zod";

export const WarehouseSchema = z.object({
  id: z.number().int().positive(),
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(255),
  location: z.string().trim().max(255).nullable().optional(),
  created_at: z.coerce.date(),
});

export type Warehouse = z.infer<typeof WarehouseSchema>;

export const CreateWarehouseSchema = z.object({
  code: z
    .string({ message: "code is required" })
    .trim()
    .min(1, "code is required")
    .max(50, "code must not exceed 50 characters"),
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(1, "name is required")
    .max(255, "name must not exceed 255 characters"),
  location: z
    .string()
    .trim()
    .max(255, "location must not exceed 255 characters")
    .optional()
    .nullable(),
});

export type CreateWarehouseInput = z.infer<typeof CreateWarehouseSchema>;

export const UpdateWarehouseSchema = CreateWarehouseSchema.partial();

export type UpdateWarehouseInput = z.infer<typeof UpdateWarehouseSchema>;
