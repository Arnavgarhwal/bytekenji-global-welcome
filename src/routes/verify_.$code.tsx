import { createFileRoute } from "@tanstack/react-router";
import { Link, useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, CircleSlash, SearchX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const CODE = /^[A-Za-z0-9]{16,40}$/;

const Verify = () => {
  const { code = "" } = useParams();
  const valid = CODE.test(code);

  const result = useQuery({
    queryKey: ["verify-certificate", code],
    enabled: valid,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("verify_certificate", { p_code: code });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });

  const certificate = result.data;
  const rows = certificate ? [
    ["Name", certificate.recipient_name],
    ["ID", certificate.reference_no],
    ["Field", certificate.internship_field || "—"],
    ["Tenure", certificate.tenure || "—"],
  ] : [];

  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground">
      <div className="mx-auto max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">ByteKenji</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Certificate verification</h1>

        {valid && result.isLoading && <p aria-live="polite" className="mt-8 rounded-2xl border border-border bg-card p-6 text-muted-foreground">Checking this certificate…</p>}

        {valid && result.isError && <p role="alert" className="mt-8 rounded-2xl border border-destructive/40 bg-card p-6 text-sm">We couldn't check this certificate just now. Please try again in a moment.</p>}

        {(!valid || (result.isSuccess && !certificate)) && (
          <section className="mt-8 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3"><SearchX className="h-6 w-6 text-muted-foreground" /><h2 className="font-display text-lg font-semibold">Not verified</h2></div>
            <p className="mt-2 text-sm text-muted-foreground">No certificate matches this code. Scan the QR code on the certificate again, or contact ByteKenji to confirm it.</p>
          </section>
        )}

        {certificate && (
          <section className="mt-8 rounded-2xl border border-border bg-card p-6">
            {certificate.status === "issued" ? (
              <div className="flex items-center gap-3 text-primary"><BadgeCheck className="h-7 w-7" /><h2 className="font-display text-lg font-semibold">Verified</h2></div>
            ) : (
              <div className="flex items-center gap-3 text-destructive"><CircleSlash className="h-7 w-7" /><h2 className="font-display text-lg font-semibold">Revoked</h2></div>
            )}
            <p className="mt-2 text-sm text-muted-foreground">
              {certificate.status === "issued" ? "This internship certificate was issued by ByteKenji and is valid." : "ByteKenji has withdrawn this certificate. It is no longer valid."}
            </p>
            <dl className="mt-5 divide-y divide-border text-sm">
              {rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
              <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted-foreground">Status</dt><dd className="text-right font-medium">{certificate.status === "issued" ? "Verified" : "Revoked"}</dd></div>
            </dl>
          </section>
        )}

        <footer className="mt-8 flex justify-between text-xs text-muted-foreground"><Link to="/" className="underline">ByteKenji home</Link><Link to="/privacy-policy" className="underline">Privacy policy</Link></footer>
      </div>
    </main>
  );
};



export const Route = createFileRoute("/verify_/$code")({ component: Verify, head: () => ({ meta: [{ title: "Verify | ByteKenji" }, { name: "description", content: "Explore ByteKenji verify." }, { property: "og:title", content: "Verify | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji verify." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
