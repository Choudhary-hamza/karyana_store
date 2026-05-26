import { z } from "zod";

const phoneRegex = /^[0-9+\-\s]{7,15}$/;

export const supplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required").max(80, "Supplier name is too long"),
  phone: z.string().regex(phoneRegex, "Invalid phone number"),
  companyName: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export type SupplierInput = z.infer<typeof supplierSchema>;
