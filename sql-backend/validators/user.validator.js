import { z } from "zod";

export const userRegistrationSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(8),
});

export const userLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const userProfileSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
});

export const userPasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});
