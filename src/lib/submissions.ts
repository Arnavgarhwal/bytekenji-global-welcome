import { z } from "zod";

export const submissionSchema = z.object({
  type: z.enum(["contact", "booking", "inquiry"]),
  data: z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    phone: z.string().max(40).optional(),
    message: z.string().max(5000).optional(),
    consultationType: z.string().max(120).optional(),
    date: z.string().max(60).optional(), time: z.string().max(60).optional(),
    company: z.string().max(200).optional(), service: z.string().max(200).optional(), budget: z.string().max(120).optional(),
  }),
});