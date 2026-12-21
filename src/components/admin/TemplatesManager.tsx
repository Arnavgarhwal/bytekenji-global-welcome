import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DOC_TYPES, DOC_TYPE_ORDER, type DocType } from "@/lib/documents/config";
import { extractPlaceholders, fillTemplate } from "@/lib/documents/templateParser";
import { sanitizeDocumentHtml } from "@/lib/documents/renderPdf";
import { DocumentPreview } from "./DocumentPreview";

import { certificateHtml } from "@/lib/documents/certificateLayouts";

const MAX_HTML = 200_000;
const SAMPLE_QR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const emptyForm = { id: "", name: "", docType: "offer_letter" as DocType, html: "" };

export const TemplatesManager = () => {
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState("");
  const queryClient = useQueryClient();

  const templatesQuery = useQuery({
    queryKey: ["document-templates", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("document_templates")
        .select("id, name, doc_type, html, placeholder_schema, is_default, updated_at")
        .order("doc_type").order("name").limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  const fields = useMemo(() => extractPlaceholders(form.html), [form.html]);
  const previewHtml = useMemo(() => {
    if (!form.html.trim()) return "";
    const sample = Object.fromEntries(fields.filter((field) => field.type !== "image" && field.type !== "date").map((field) => [field.key, `[${field.label}]`]));
    const hasQr = DOC_TYPES[form.docType].qr !== "none";
    return sanitizeDocumentHtml(fillTemplate(form.html, sample, {
      qrDataUrl: hasQr ? SAMPLE_QR : null,
      verificationUrl: hasQr ? "https://example.com/verify/SAMPLE" : null,
      verificationCode: hasQr ? "SAMPLE" : null,
      referenceNo: "BK-SAMPLE",
    }));
  }, [form.html, form.docType, fields]);
  const ignoredQr = DOC_TYPES[form.docType].qr === "none" && /\{\{\s*(qr_code|verification_url|verification_code)\s*\}\}/i.test(form.html);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["document-templates"] });

  const save = useMutation({
    mutationFn: async () => {
      const row = { name: form.name.trim(), doc_type: form.docType, html: form.html, placeholder_schema: JSON.parse(JSON.stringify(fields)) };
      const { error } = form.id
        ? await supabase.from("document_templates").update(row).eq("id", form.id)
        : await supabase.from("document_templates").insert(row);
      if (error) throw error;
    },
    onSuccess: async () => { await invalidate(); setForm(emptyForm); toast.success("Template saved."); },
    onError: (error: Error) => toast.error(error.message || "Could not save the template."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("document_templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async (_data, id) => { await invalidate(); setConfirmDelete(""); if (form.id === id) setForm(emptyForm); toast.success("Template deleted."); },
    onError: (error: Error) => toast.error(error.message || "Could not delete the template."),
  });

  const makeDefault = useMutation({
    mutationFn: async (template: { id: string; doc_type: DocType }) => {
      // Only one template per document type can be the default, so the old one is cleared first.
      const { error: clearError } = await supabase.from("document_templates").update({ is_default: false }).eq("doc_type", template.doc_type).eq("is_default", true);
      if (clearError) throw clearError;
      const { error } = await supabase.from("document_templates").update({ is_default: true }).eq("id", template.id);
      if (error) throw error;
    },
    onSuccess: async () => { await invalidate(); toast.success("Default template updated."); },
    onError: (error: Error) => toast.error(error.message || "Could not change the default template."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (form.html.length > MAX_HTML) { toast.error("This template is too large. Keep it under 200,000 characters."); return; }
    save.mutate();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_HTML) { toast.error("This file is too large. Keep it under 200 KB."); return; }
    const html = await file.text();
    setForm((current) => ({ ...current, html, name: current.name || file.name.replace(/\.html?$/i, "") }));
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-semibold">{form.id ? "Edit template" : "New template"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Write fill-in fields as <code>{"{{field_name}}"}</code>. They are found automatically and become the form for that document.</p>
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="template-name">Template name</Label><Input id="template-name" required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
              <div className="space-y-1.5">
                <Label htmlFor="template-type">Document type</Label>
                <Select value={form.docType} onValueChange={(docType) => setForm({ ...form, docType: docType as DocType })}>
                  <SelectTrigger id="template-type"><SelectValue /></SelectTrigger>
                  <SelectContent>{DOC_TYPE_ORDER.map((type) => <SelectItem key={type} value={type}>{DOC_TYPES[type].label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, html: DOC_TYPES[form.docType].defaultHtml })}>Start from the ByteKenji layout</Button>
              {form.docType === "completion_certificate" && <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, html: certificateHtml("portrait") })}>Start from portrait layout</Button>}
              <Button type="button" variant="outline" size="sm" asChild>
                <label className="cursor-pointer"><Upload className="mr-2 h-4 w-4" /> Upload .html file<input type="file" accept=".html,.htm,text/html" className="sr-only" onChange={(event) => { void onFile(event.target.files?.[0]); event.target.value = ""; }} /></label>
              </Button>
            </div>
            <div className="space-y-1.5"><Label htmlFor="template-html">Template HTML</Label><Textarea id="template-html" required rows={14} className="font-mono text-xs" value={form.html} onChange={(event) => setForm({ ...form, html: event.target.value })} data-lenis-prevent /></div>
            <div>
              <p className="text-sm font-medium">Fields found ({fields.length})</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {fields.length === 0 && <span className="text-sm text-muted-foreground">No fill-in fields yet.</span>}
                {fields.map((field) => <Badge key={field.key} variant="secondary">{field.label} · {field.type}{field.required ? "" : " · optional"}</Badge>)}
              </div>
              {DOC_TYPES[form.docType].qr !== "none" && <p className="mt-3 text-xs text-muted-foreground">Add <code>{"{{qr_code}}"}</code>, <code>{"{{verification_url}}"}</code> and <code>{"{{reference_no}}"}</code> where they should appear; they are filled in for you.</p>}
              {ignoredQr && <p role="alert" className="mt-3 text-xs text-destructive">Recommendation letters never carry a QR code, so the QR and verification fields in this template will be left blank.</p>}
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : form.id ? "Save changes" : "Save template"}</Button>
              {(form.id || form.html || form.name) && <Button type="button" variant="ghost" onClick={() => setForm(emptyForm)}>Clear</Button>}
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-semibold">Saved templates</h2>
          <p className="mt-1 text-sm text-muted-foreground">Every document type also has a built-in ByteKenji layout that is always available.</p>
          {templatesQuery.isLoading && <p className="mt-4 text-sm text-muted-foreground">Loading templates…</p>}
          {templatesQuery.isError && <p role="alert" className="mt-4 text-sm text-destructive">Could not load templates.</p>}
          {templatesQuery.data?.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No custom templates yet.</p>}
          <ul className="mt-4 space-y-2">
            {(templatesQuery.data ?? []).map((template) => (
              <li key={template.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm">
                <div><div className="font-medium">{template.name}{template.is_default && <Badge className="ml-2">Default</Badge>}</div><p className="text-xs text-muted-foreground">{DOC_TYPES[template.doc_type].label} · {Array.isArray(template.placeholder_schema) ? template.placeholder_schema.length : 0} fields</p></div>
                <div className="flex gap-1">
                  {!template.is_default && <Button variant="ghost" size="sm" disabled={makeDefault.isPending} onClick={() => makeDefault.mutate(template)}>Make default</Button>}
                  <Button variant="ghost" size="sm" onClick={() => setForm({ id: template.id, name: template.name, docType: template.doc_type, html: template.html })}><Pencil className="mr-1 h-4 w-4" /> Edit</Button>
                  {confirmDelete === template.id
                    ? <Button variant="destructive" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(template.id)}>Confirm delete</Button>
                    : <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(template.id)}><Trash2 className="mr-1 h-4 w-4" /> Delete</Button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <aside className="space-y-3">
        <p className="text-sm font-medium">Preview</p>
        {previewHtml ? <DocumentPreview html={previewHtml} title="Template preview" /> : <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">Add template HTML to see a preview.</p>}
      </aside>
    </div>
  );
};
