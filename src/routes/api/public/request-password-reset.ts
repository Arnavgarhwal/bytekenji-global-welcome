import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { passwordResetRedirect } from "@/lib/password-recovery";

export const Route = createFileRoute("/api/public/request-password-reset")({ server: { handlers: { POST: async ({ request }) => {
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
  let input: unknown;
  try { input = await request.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
  const parsed = z.object({ email: z.string().trim().toLowerCase().email().max(254), appOrigin: z.string().max(2048).optional() }).safeParse(input);
  if (!parsed.success) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  const origin = request.headers.get("origin") ?? "";
  const redirectTo = passwordResetRedirect(parsed.data.appOrigin ?? origin, origin);
  if (!redirectTo) return Response.json({ error: "Invalid return address." }, { status: 400 });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: registered, error } = await supabaseAdmin.rpc("is_registered_staff_email", { p_email: parsed.data.email });
  if (error) return Response.json({ error: "Could not process the request." }, { status: 500 });
  if (!registered) return Response.json({ ok: true });
  // The auth service enforces its redirect allowlist. Never accept a redirect in the request body.
  const { error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(parsed.data.email, { redirectTo });
  if (inviteError && !/already|exists|registered/i.test(inviteError.message)) return Response.json({ error: "Could not send the email." }, { status: 500 });
  if (inviteError) {
    const { error: resetError } = await supabaseAdmin.auth.resetPasswordForEmail(parsed.data.email, { redirectTo });
    if (resetError) return Response.json({ error: "Could not send the email." }, { status: 500 });
  }
  return Response.json({ ok: true });
} } } });