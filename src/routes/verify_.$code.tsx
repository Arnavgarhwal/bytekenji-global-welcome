import { createFileRoute } from "@tanstack/react-router";
import { Link, useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, SearchX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/bytekenji-multicolor.asset.json";
import { INTERNSHIP_STATUS_LABELS } from "@/lib/documents/certificateLayouts";

const CODE = /^[A-Za-z0-9]{16,40}$/;
const Verify = () => {
  const { code = "" } = useParams();
  const valid = CODE.test(code);
  const result = useQuery({
    queryKey: ["verify-internship", code], enabled: valid, retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("verify_internship", { p_code: code });
      if (error) throw error;
      if (data?.[0]) return data[0];
      // Preserve already-issued certificate links from before shared internship records.
      const legacy = await supabase.rpc("verify_certificate", { p_code: code });
      if (legacy.error) throw legacy.error;
      const old = legacy.data?.[0];
      return old ? { recipient_name: old.recipient_name, internship_field: old.internship_field, tenure: old.tenure, branch: "", stream_program: "", institute: "", start_date: "", end_date: "", internship_status: old.status === "revoked" ? "cancelled" : "completed" } : null;
    },
  });
  const internship = result.data;
  const rows = internship ? [
    ["Student Name", internship.recipient_name], ["Internship Domain", internship.internship_field],
    ["Branch", internship.branch], ["Stream/Program", internship.stream_program], ["Institute", internship.institute],
    ["Internship Status", INTERNSHIP_STATUS_LABELS[internship.internship_status] ?? internship.internship_status],
    ["Duration", [internship.start_date, internship.end_date].filter(Boolean).join(" – ") + (internship.tenure ? ` (${internship.tenure})` : "")],
  ] : [];
  return <main className="min-h-screen bg-background px-5 py-12 text-foreground">
    <div className="mx-auto max-w-xl">
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
        <header className="border-b border-border bg-primary/10 px-7 py-8">
          <div className="flex items-center gap-3"><img src={logo.url} alt="ByteKenji" width={56} height={56} className="rounded-xl" /><span className="font-display text-xl font-bold">ByteKenji</span></div>
          <h1 className="mt-5 font-display text-2xl font-bold">Internship verification</h1>
        </header>
        <div className="px-7 py-5">
          {valid && result.isLoading && <p aria-live="polite" className="py-6 text-muted-foreground">Checking this internship…</p>}
          {valid && result.isError && <p role="alert" className="py-6 text-destructive">We couldn't check this internship just now. Please try again.</p>}
          {(!valid || (result.isSuccess && !internship)) && <div className="py-6"><div className="flex items-center gap-3"><SearchX className="h-6 w-6 text-muted-foreground" /><h2 className="font-display text-lg font-semibold">Not verified</h2></div><p className="mt-2 text-sm text-muted-foreground">No issued internship document matches this code. Scan the QR code again or contact ByteKenji.</p></div>}
          {internship && <><dl className="divide-y divide-border">{rows.map(([label, value]) => <div key={label} className="py-4"><dt className="text-sm font-semibold text-primary">{label}</dt><dd className="mt-2 break-words text-base font-medium">{label === "Internship Status" ? <span className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm">{value}</span> : value || "—"}</dd></div>)}</dl><div className="mt-3 flex items-center gap-2 border-t border-border py-5 text-sm text-muted-foreground"><BadgeCheck className="h-5 w-5 text-primary" />Details verified by ByteKenji</div></>}
        </div>
      </section>
      <footer className="mt-6 flex justify-between text-xs text-muted-foreground"><Link to="/" className="underline">ByteKenji home</Link><Link to="/privacy-policy" className="underline">Privacy policy</Link></footer>
    </div>
  </main>;
};
export const Route = createFileRoute("/verify_/$code")({ component: Verify, head: () => ({ meta: [{ title: "Internship verification | ByteKenji" }, { name: "description", content: "Verify ByteKenji student internship details and current status." }, { property: "og:title", content: "Internship verification | ByteKenji" }, { property: "og:description", content: "Verify ByteKenji student internship details and current status." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }) });
