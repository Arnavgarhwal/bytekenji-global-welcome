import { z } from "zod";

export const adminSignInSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(1024),
});

export const signInCooldownMessage = (seconds: number) =>
  `Too many sign-in attempts. Try again in ${Math.max(1, Math.ceil(seconds / 60))} minute(s).`;

export const adminEmailHash = async (email: string) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`admin-sign-in:${email.trim().toLowerCase()}`));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
};