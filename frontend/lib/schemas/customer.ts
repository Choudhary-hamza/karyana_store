import { z } from "zod";

const optionalPhoneRegex = /^[0-9+\-\s]{7,15}$/;

export const customerSchema = z.object({
  customerName: z.string().min(1, "Customer name is required").max(80, "Customer name is too long"),
  phone: z.string().regex(optionalPhoneRegex, "Invalid phone number").optional().or(z.literal("")),
  address: z.string().optional(),
});

export const addCreditSchema = z.object({
  amount: z.number({ error: "Amount must be a number" }).positive("Amount must be greater than 0"),
  note: z.string().optional(),
});

export const receivePaymentSchema = z.object({
  amount: z.number({ error: "Amount must be a number" }).positive("Amount must be greater than 0"),
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type AddCreditInput = z.infer<typeof addCreditSchema>;
export type ReceivePaymentInput = z.infer<typeof receivePaymentSchema>;
