import { z } from "zod";

/** Browsers provide user text only; instructions and privileged roles belong to the server. */
export const chatInputSchema = z.object({
  messages: z.array(z.object({ role: z.literal("user"), content: z.string().min(1).max(6000) })).min(1).max(40),
});