import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "Product name is required").max(100, "Product name is too long"),
  category: z.string().min(1, "Category is required"),
  brand: z.string().optional(),
  purchasePrice: z.number({ error: "Purchase price must be a number" }).min(0, "Purchase price cannot be negative"),
  salePrice: z.number({ error: "Sale price must be a number" }).min(0, "Sale price cannot be negative"),
  stockQuantity: z.number({ error: "Stock quantity must be a number" }).min(0, "Stock quantity cannot be negative"),
  unit: z.string().min(1, "Unit is required"),
  barcode: z.string().optional(),
  expiryDate: z.string().optional(),
  supplierRef: z.string().optional().nullable(),
});

export type ProductInput = z.infer<typeof productSchema>;
