import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function Submissions() {
  const query = useQuery({ queryKey: ["contact-submissions"], queryFn: async () => {
    const { data, error } = await supabase.from("contact_submissions").select("id,type,data,created_at,notification_status").order("created_at", { ascending: false }).order("id").limit(30);
    if (error) throw error;
    return data;
  } });
  return <section className="mt-6 rounded-xl border border-border bg-card p-5">
    <h2 className="font-display text-lg font-semibold">Recent contact and booking requests</h2>
    {query.isError && <p role="alert">Could not load requests.</p>}
    {query.isLoading && <p>Loading requests…</p>}
    {query.data?.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No requests yet.</p>}
    <div className="mt-3 space-y-3">{query.data?.map((row) => {
      const values = row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data : {};
      return <article key={row.id} className="rounded-lg border border-border p-4">
        <p className="font-medium">{String(values["name"] ?? "Request")} · {row.type}</p>
        <p className="text-sm text-muted-foreground">{String(values["email"] ?? "")} · {new Date(row.created_at).toLocaleString()}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm">{String(values["message"] ?? values["consultationType"] ?? "")}</p>
        <p className="mt-2 text-xs text-muted-foreground">Discord: {row.notification_status}</p>
      </article>;
    })}</div>
  </section>;
}
