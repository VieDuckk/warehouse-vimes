import { z } from "zod";

export const SupplierSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(255),
  phone: z.string().trim().max(30).nullable().optional(),
  address: z.string().trim().nullable().optional(),
  created_at: z.coerce.date(),
});

export type Supplier = z.infer<typeof SupplierSchema>;

export const CreateSupplierSchema = z.object({
  name: z
    .string({ message: "name is required" })
    .trim()
    .min(1, "name is required")
    .max(255, "name must not exceed 255 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "phone must not exceed 30 characters")
    .optional()
    .nullable(),
  address: z.string().trim().optional().nullable(),
});

export type CreateSupplierInput = z.infer<typeof CreateSupplierSchema>;

export const UpdateSupplierSchema = CreateSupplierSchema.partial();

export type UpdateSupplierInput = z.infer<typeof UpdateSupplierSchema>;
