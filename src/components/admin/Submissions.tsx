import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Row = {
  id: string;
  type: string;
  data: unknown;
  created_at: string;
  notification_status: string;
};

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  company: "Company",
  service: "Service",
  budget: "Budget",
  consultationType: "Consultation type",
  date: "Preferred date",
  time: "Preferred time",
  message: "Message",
};
// Known fields first, in a sensible order; anything else the form sends follows.
const FIELD_ORDER = Object.keys(FIELD_LABELS);

const valuesOf = (data: unknown): Record<string, unknown> =>
  data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : {};

const labelOf = (key: string) =>
  FIELD_LABELS[key] ??
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

const typeLabel = (type: string) =>
  type === "booking" ? "Booking" : type === "inquiry" ? "Inquiry" : "Contact";

const discordLabel = (status: string) =>
  status === "sent"
    ? "Sent to Discord"
    : status === "failed"
      ? "Discord failed"
      : status === "not_configured"
        ? "Discord not set up"
        : "Pending";

export function Submissions() {
  const [selected, setSelected] = useState<Row | null>(null);
  const query = useQuery({
    queryKey: ["contact-submissions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("id,type,data,created_at,notification_status")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(30);
      if (error) throw error;
      return data as Row[];
    },
  });

  const selectedValues = selected ? valuesOf(selected.data) : {};
  const selectedKeys = Object.keys(selectedValues).sort((a, b) => {
    const ia = FIELD_ORDER.indexOf(a),
      ib = FIELD_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-5">
      <h2 className="font-display text-lg font-semibold">Recent contact and booking requests</h2>
      {query.isError && <p role="alert">Could not load requests.</p>}
      {query.isLoading && <p>Loading requests…</p>}
      {query.data?.length === 0 && (
        <p className="mt-3 text-sm text-muted-foreground">No requests yet.</p>
      )}
      <div className="mt-3 space-y-3">
        {query.data?.map((row) => {
          const values = valuesOf(row.data);
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => setSelected(row)}
              aria-label={`Open full details for ${String(values["name"] ?? "request")}`}
              className="block w-full cursor-pointer rounded-lg border border-border p-4 text-left transition-colors hover:border-primary/60 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="font-medium">
                {String(values["name"] ?? "Request")} · {typeLabel(row.type)}
              </p>
              <p className="text-sm text-muted-foreground">
                {String(values["email"] ?? "")} · {new Date(row.created_at).toLocaleString()}
              </p>
              <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm">
                {String(values["message"] ?? values["consultationType"] ?? "")}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {discordLabel(row.notification_status)} · Click to view full details
              </p>
            </button>
          );
        })}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {String(selectedValues["name"] ?? "Request")} · {typeLabel(selected.type)}
                </DialogTitle>
                <DialogDescription>
                  Received {new Date(selected.created_at).toLocaleString()} ·{" "}
                  {discordLabel(selected.notification_status)}
                </DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                {selectedKeys.map((key) => {
                  const raw = selectedValues[key];
                  const text =
                    raw === null || raw === undefined || raw === ""
                      ? "Not provided"
                      : typeof raw === "object"
                        ? JSON.stringify(raw, null, 2)
                        : String(raw);
                  return (
                    <div key={key}>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {labelOf(key)}
                      </dt>
                      <dd className="mt-0.5 whitespace-pre-wrap break-words">
                        {key === "email" && text !== "Not provided" ? (
                          <a className="text-primary underline" href={`mailto:${text}`}>
                            {text}
                          </a>
                        ) : key === "phone" && text !== "Not provided" ? (
                          <a className="text-primary underline" href={`tel:${text}`}>
                            {text}
                          </a>
                        ) : (
                          text
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
