import { adminEmailHash, adminSignInSchema, signInCooldownMessage } from "@/lib/admin-sign-in";

export async function handleAdminSignIn(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403, headers });
  try {
    const parsed = adminSignInSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Enter a valid email and password." }, { status: 400, headers });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const key = await adminEmailHash(parsed.data.email);
    const { data: reserved, error: limitError } = await supabaseAdmin.rpc("reserve_admin_sign_in", { p_email_hash: key });
    const limit = reserved?.[0];
    if (limitError || !limit) return Response.json({ error: "Sign-in protection is unavailable. Please try later." }, { status: 503, headers });
    if (!limit.allowed) return Response.json({ error: signInCooldownMessage(limit.retry_after), retryAfter: limit.retry_after }, { status: 429, headers: { ...headers, "Retry-After": String(limit.retry_after) } });
    const { passwordAuthClient } = await import("@/lib/admin-sign-in.server");
    const { data, error } = await passwordAuthClient().auth.signInWithPassword(parsed.data);
    if (error || !data.session) return Response.json({ error: "We couldn't sign you in with those details." }, { status: 401, headers });
    // The password is verified by Cloud Auth; role and MFA checks still run before tools open.
    const { error: clearError } = await supabaseAdmin.from("admin_sign_in_limits").delete().eq("email_hash", key);
    if (clearError) return Response.json({ error: "Could not finish sign-in. Please try later." }, { status: 503, headers });
    return Response.json({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } }, { headers });
  } catch {
    return Response.json({ error: "Could not process sign-in. Please try again later." }, { status: 503, headers });
  }
}
