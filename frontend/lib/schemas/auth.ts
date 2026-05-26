import { z } from "zod";

const phoneRegex = /^[0-9+\-\s]{7,15}$/;

export const signUpSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(60, "Full name is too long"),
  shopName: z.string().min(2, "Shop name must be at least 2 characters").max(80, "Shop name is too long"),
  email: z.string().email("Invalid email format"),
  phone: z.string().regex(phoneRegex, "Invalid phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  shopAddress: z.string().max(200, "Shop address is too long").optional(),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
