import { z } from "zod";

export const transactionSchema = z.object({
  title: z.string().trim().min(1),
  category_id: z.number().int().positive(),
  amount: z.number().positive().finite(),
});
