import { createFileRoute } from "@tanstack/react-router";
import { submissionSchema } from "@/lib/submissions";

export const Route = createFileRoute("/api/public/discord-notify")({
  server: { handlers: { POST: async ({ request }) => {
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
    let input: unknown;
    try { input = await request.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
    const parsed = submissionSchema.safeParse(input);
    if (!parsed.success) return Response.json({ error: "Please check your contact details." }, { status: 400 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("contact_submissions").insert(parsed.data).select("id").single();
    if (error) return Response.json({ error: "Could not save your request." }, { status: 500 });
    const webhook = process.env["DISCORD_WEBHOOK_URL"];
    let status = "not_configured";
    if (webhook) {
      try {
        const response = await fetch(webhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          username: "ByteKenji Bot", allowed_mentions: { parse: [] },
          embeds: [{ title: `New ${parsed.data.type} request`, color: 0x00D4FF,
            fields: Object.entries(parsed.data.data).map(([name, value]) => ({ name, value: String(value || "Not provided").slice(0, 1024), inline: name !== "message" })), timestamp: new Date().toISOString() }],
        }) });
        status = response.ok ? "sent" : "failed";
      } catch { status = "failed"; }
    }
    await supabaseAdmin.from("contact_submissions").update({ notification_status: status }).eq("id", row.id);
    return Response.json({ success: true, message: "Your request has been saved." });
  } } },
});