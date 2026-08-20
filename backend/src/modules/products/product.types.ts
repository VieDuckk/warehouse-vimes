import { z } from "zod";

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(255),
  unit: z.string().trim().min(1).max(50),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

export type Product = z.infer<typeof ProductSchema>;

export const CreateProductSchema = z.object({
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
  unit: z
    .string({ message: "unit is required" })
    .trim()
    .min(1, "unit is required")
    .max(50, "unit must not exceed 50 characters"),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;

export const UpdateProductSchema = CreateProductSchema.partial();

export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
