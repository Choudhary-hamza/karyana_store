import { z } from "zod";

const saleItemSchema = z.object({
  productRef: z.string().min(1, "Product is required"),
  quantity: z.number({ error: "Quantity must be a number" }).int().min(1, "Quantity must be at least 1"),
});

export const saleSchema = z.object({
  items: z.array(saleItemSchema).min(1, "Sale must contain at least one item"),
  paymentMethod: z.enum(["cash", "online", "credit"]),
  isCreditSale: z.boolean(),
  customerRef: z.string().optional().nullable(),
}).refine(
  (data) => !data.isCreditSale || !!data.customerRef,
  { message: "Credit sale requires a customer", path: ["customerRef"] }
);

export type SaleInput = z.infer<typeof saleSchema>;
export type SaleItemInput = z.infer<typeof saleItemSchema>;
