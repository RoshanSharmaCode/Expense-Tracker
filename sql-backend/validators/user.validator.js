import { z } from "zod";

export const userRegistrationSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: z.string().min(7),
});

export const userLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const idSchema = z.object({
  id: z.uuid(),
});
