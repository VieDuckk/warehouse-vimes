import { z } from "zod";
import { paginationQuerySchema } from "../../types";

export const GoodsReceiptItemSchema = z.object({
  id: z.number().int().positive(),
  receipt_id: z.number().int().positive(),
  product_id: z.number().int().positive(),
  product_name: z.string().optional(),
  product_code: z.string().optional(),
  unit: z.string().optional(),
  quantity_document: z.coerce.number().min(0),
  quantity_received: z.coerce.number().min(0),
  unit_price: z.coerce.number().min(0),
  amount: z.coerce.number().min(0),
  created_at: z.coerce.date(),
});

export type GoodsReceiptItem = z.infer<typeof GoodsReceiptItemSchema>;

export const CreateGoodsReceiptItemSchema = z.object({
  product_id: z.coerce
    .number({ message: "product_id is required" })
    .int("product_id must be an integer")
    .positive("product_id must be positive"),

  quantity_document: z.coerce
    .number()
    .min(0, "quantity_document must be greater than or equal to 0")
    .optional(),

  quantity_received: z.coerce
    .number()
    .min(0, "quantity_received must be greater than or equal to 0"),
  unit_price: z.coerce
    .number()
    .min(0, "unit_price must be greater than or equal to 0")
    .optional()
    .default(0),
});

export type CreateGoodsReceiptItemInput = z.infer<
  typeof CreateGoodsReceiptItemSchema
>;

export const UpdateGoodsReceiptItemSchema =
  CreateGoodsReceiptItemSchema.partial();

export type UpdateGoodsReceiptItemInput = z.infer<
  typeof UpdateGoodsReceiptItemSchema
>;

// Goods Receipt Schema & Types
export const GoodsReceiptSchema = z.object({
  id: z.number().int().positive(),
  receipt_no: z.string().trim().min(1).max(50),
  receipt_date: z.coerce.date(),
  supplier_id: z.number().int().positive().nullable().optional(),
  company_name: z.string().trim().max(255).nullable().optional(),
  department_name: z.string().trim().max(255).nullable().optional(),
  sender_name: z.string().trim().max(255).nullable().optional(),
  document_no: z.string().trim().max(100).nullable().optional(),
  document_date: z.coerce.date().nullable().optional(),
  warehouse_id: z.number().int().positive(),
  location: z.string().trim().max(255).nullable().optional(),
  debit_account: z.string().trim().max(50).nullable().optional(),
  credit_account: z.string().trim().max(50).nullable().optional(),
  total_amount: z.coerce.number().min(0),
  attached_document: z.string().trim().nullable().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  items: z.array(GoodsReceiptItemSchema).optional(),
});

export type GoodsReceipt = z.infer<typeof GoodsReceiptSchema>;

export const CreateGoodsReceiptSchema = z.object({
  receipt_no: z
    .string({ message: "receipt_no is required" })
    .trim()
    .min(1, "receipt_no is required")
    .max(50, "receipt_no must not exceed 50 characters"),
  receipt_date: z.coerce.date({ message: "receipt_date is required" }),
  supplier_id: z.coerce.number().int().positive().optional().nullable(),
  company_name: z.string().trim().max(255).optional().nullable(),
  department_name: z.string().trim().max(255).optional().nullable(),
  sender_name: z.string().trim().max(255).optional().nullable(),
  document_no: z.string().trim().max(100).optional().nullable(),
  document_date: z.coerce.date().optional().nullable(),
  warehouse_id: z.coerce
    .number({ message: "warehouse_id is required" })
    .int("warehouse_id must be an integer")
    .positive("warehouse_id must be positive"),
  location: z.string().trim().max(255).optional().nullable(),
  debit_account: z.string().trim().max(50).optional().nullable(),
  credit_account: z.string().trim().max(50).optional().nullable(),
  attached_document: z.string().trim().optional().nullable(),
  items: z
    .array(CreateGoodsReceiptItemSchema)
    .min(1, "at least one item is required"),
});

export type CreateGoodsReceiptInput = z.infer<typeof CreateGoodsReceiptSchema>;

export const UpdateGoodsReceiptSchema = CreateGoodsReceiptSchema.partial();

export type UpdateGoodsReceiptInput = z.infer<typeof UpdateGoodsReceiptSchema>;

export const GoodsReceiptListQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),

  warehouse_id: z.coerce.number().int().positive().optional(),

  supplier_id: z.coerce.number().int().positive().optional(),

  from_date: z.coerce.date().optional(),

  to_date: z.coerce.date().optional(),
});

export type GoodsReceiptListQuery = z.infer<typeof GoodsReceiptListQuerySchema>;
