import { z } from "zod";

const phoneRegex = /^[0-9+\-\s]{7,15}$/;

export const updateProfileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(60, "Full name is too long").optional(),
  shopName: z.string().min(2, "Shop name must be at least 2 characters").max(80, "Shop name is too long").optional(),
  email: z.string().email("Invalid email format").optional(),
  phone: z.string().regex(phoneRegex, "Invalid phone number").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  shopAddress: z.string().max(200, "Shop address is too long").optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
