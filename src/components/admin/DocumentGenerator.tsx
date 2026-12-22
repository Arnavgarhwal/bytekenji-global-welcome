import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "@/lib/router-compat";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, ExternalLink, FileDown, Pencil, RefreshCcw, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DOC_TYPES, STATUS_LABELS, statusesFor, type DocStatus, type DocType } from "@/lib/documents/config";
import { extractPlaceholders, mergeFields, type TemplateField } from "@/lib/documents/templateParser";
import { buildDocumentHtml, downloadBlob, htmlToPdfBlob, pdfFileName } from "@/lib/documents/renderPdf";
import { DocumentPreview } from "./DocumentPreview";
import { readImageFile } from "./readImageFile";

import { certificateHtml, internshipValues, INTERNSHIP_STATUS_LABELS } from "@/lib/documents/certificateLayouts";

const PAGE_SIZE = 20;
type ReadyFile = { blob: Blob; filename: string };

class PdfFailedAfterSave extends Error {}

export const DocumentGenerator = ({ docType, isAdmin }: { docType: DocType; isAdmin: boolean }) => {
  const config = DOC_TYPES[docType];
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(0, Math.floor(Number(searchParams.get("page"))) || 0);
  // Until the user picks one, the template marked as default for this document type is used.
  const [internshipId, setInternshipId] = useState("new");
  const [chosenTemplate, setTemplateId] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [readyFile, setReadyFile] = useState<ReadyFile | null>(null);
  const [previewHtml, setPreviewHtml] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");
  const [busyRow, setBusyRow] = useState("");
  const [fileKey, setFileKey] = useState(0);

  const templatesQuery = useQuery({
    queryKey: ["document-templates", docType],
    queryFn: async () => {
      const { data, error } = await supabase.from("document_templates").select("id, name, html, is_default").eq("doc_type", docType).order("name").limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const templateId = chosenTemplate ?? templatesQuery.data?.find((template) => template.is_default)?.id ?? (docType === "completion_certificate" ? "builtin-landscape" : "builtin");
  const templateHtml = templatesQuery.data?.find((template) => template.id === templateId)?.html ?? (docType === "completion_certificate" ? certificateHtml(templateId === "builtin-portrait" ? "portrait" : "landscape") : config.defaultHtml);
  const fields = useMemo(() => mergeFields(config.coreFields, extractPlaceholders(templateHtml)), [config, templateHtml]);
  const wantsSignatory = fields.some((field) => /^(recommender|signatory)_name$|^signature$/.test(field.key));

  const signatoriesQuery = useQuery({
    queryKey: ["signatories"],
    enabled: wantsSignatory,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_signatories");
      if (error) throw error;
      return data ?? [];
    },
  });

  const internshipsQuery = useQuery({
    queryKey: ["internship-records"],
    enabled: config.qr === "verify",
    queryFn: async () => {
      // "!inner" keeps only internships that still have at least one document, so deleted ones disappear from the list.
      const { data, error } = await supabase.from("internship_records").select("*, internship_documents!inner(id)").order("created_at", { ascending: false }).order("id").limit(100);
      if (error) throw error;
      return (data ?? []).map(({ internship_documents: _documents, ...record }) => record);
    },
  });

  const documentsQuery = useQuery({
    queryKey: ["documents", docType, page],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("internship_documents")
        .select("id, reference_no, recipient_name, status, pdf_path, verification_code, created_at, internship_id, internship_records(internship_status)", { count: "exact" })
        .eq("doc_type", docType)
        .order("created_at", { ascending: false })
        .order("id")
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (error) throw error;
      return { rows: data ?? [], total: count ?? 0 };
    },
  });

  useEffect(() => {
    let active = true;
    buildDocumentHtml(docType, templateHtml, values, { reference_no: "BK-PREVIEW", verification_code: config.qr === "verify" ? "PREVIEW" : null })
      .then((html) => { if (active) setPreviewHtml(html); })
      .catch(() => { if (active) setPreviewHtml(""); });
    return () => { active = false; };
  }, [docType, templateHtml, values, config.qr]);

  const refreshLists = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["documents"] }),
    queryClient.invalidateQueries({ queryKey: ["document-stats"] }),
    queryClient.invalidateQueries({ queryKey: ["internship-records"] }),
    queryClient.invalidateQueries({ queryKey: ["verify-internship"] }),
  ]);

  /** Makes the PDF for a saved document, stores it privately and marks the document as issued. */
  const issueDocument = async (id: string): Promise<ReadyFile> => {
    const { data: doc, error } = await supabase
      .from("internship_documents")
      .select("id, reference_no, verification_code, recipient_name, form_data, template_id")
      .eq("id", id).single();
    if (error) throw error;
    let html = docType === "completion_certificate" ? certificateHtml((doc.form_data as Record<string, string>)["certificate_layout"] === "portrait" ? "portrait" : "landscape") : config.defaultHtml;
    if (doc.template_id) {
      const { data: template } = await supabase.from("document_templates").select("html").eq("id", doc.template_id).maybeSingle();
      if (template) html = template.html;
    }
    const safeHtml = await buildDocumentHtml(docType, html, doc.form_data as Record<string, string>, doc);
    const blob = await htmlToPdfBlob(safeHtml);
    const path = `${doc.id}.pdf`;
    const { error: uploadError } = await supabase.storage.from("documents").upload(path, blob, { upsert: true, contentType: "application/pdf" });
    if (uploadError) throw uploadError;
    const { error: updateError } = await supabase.from("internship_documents").update({ status: "issued", pdf_path: path }).eq("id", id);
    if (updateError) throw updateError;
    return { blob, filename: pdfFileName(doc.reference_no, doc.recipient_name) };
  };

  const resetForm = () => {
    setValues({});
    setInternshipId("new");
    setConsent(false);
    setEditingId("");
    setTemplateId(null);
    setFileKey((key) => key + 1);
  };

  const saveDocument = useMutation({
    mutationFn: async (issue: boolean) => {
      const formData = Object.fromEntries(fields.map((field) => [field.key, (values[field.key] ?? "").trim()]).filter(([, value]) => value !== ""));
      if (docType === "completion_certificate" && templateId.startsWith("builtin")) formData["certificate_layout"] = templateId === "builtin-portrait" ? "portrait" : "landscape";
      const row = {
        doc_type: docType,
        template_id: templateId.startsWith("builtin") ? null : templateId,
        ...(config.qr === "verify" && internshipId !== "new" ? { internship_id: internshipId } : {}),
        recipient_name: formData.recipient_name ?? "",
        form_data: formData,
        consent_confirmed: true,
      };
      const { data, error } = editingId
        ? await supabase.from("internship_documents").update(row).eq("id", editingId).select("id").single()
        : await supabase.from("internship_documents").insert(row).select("id").single();
      if (error) throw error;
      if (!issue) return null;
      try {
        return await issueDocument(data.id);
      } catch (issueError) {
        console.error("PDF generation failed", issueError);
        throw new PdfFailedAfterSave();
      }
    },
    onSuccess: (file) => {
      resetForm();
      setReadyFile(file);
      toast.success(file ? `${config.label} created. Your PDF is ready to download.` : "Draft saved.");
    },
    onError: (error: Error) => {
      if (error instanceof PdfFailedAfterSave) {
        resetForm();
        toast.error("The details were saved as a draft, but the PDF could not be made. Try “Generate PDF” on the draft below.");
      } else toast.error(error.message || "Could not save this document.");
    },
    onSettled: () => void refreshLists(),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setReadyFile(null);
    saveDocument.mutate(true);
  };

  const rowAction = async (id: string, action: () => Promise<void>, failure: string) => {
    setBusyRow(id);
    try { await action(); } catch (error) { console.error(error); toast.error(failure); } finally { setBusyRow(""); void refreshLists(); }
  };

  const changeStatus = (row: { id: string; pdf_path: string | null }, status: DocStatus) => rowAction(row.id, async () => {
    if (status === "issued" && !row.pdf_path) {
      setReadyFile(await issueDocument(row.id));
      toast.success("PDF created and document issued.");
      return;
    }
    const { error } = await supabase.from("internship_documents").update({ status }).eq("id", row.id);
    if (error) throw error;
    toast.success(`Status set to ${STATUS_LABELS[status].toLowerCase()}.`);
  }, "Could not change the status.");

  const downloadStored = (row: { id: string; pdf_path: string | null; reference_no: string; recipient_name: string }) => rowAction(row.id, async () => {
    const { data, error } = await supabase.storage.from("documents").download(row.pdf_path!);
    if (error) throw error;
    downloadBlob(data, pdfFileName(row.reference_no, row.recipient_name));
  }, "Could not download the PDF.");

  const updateQr = (id: string) => rowAction(id, async () => {
    const file = await issueDocument(id);
    setReadyFile(file);
    toast.success("QR code updated. Download the new PDF and replace the old copy.");
  }, "Could not update the QR code.");

  const editDraft = (id: string) => rowAction(id, async () => {
    const { data, error } = await supabase.from("internship_documents").select("form_data, template_id, internship_id").eq("id", id).single();
    if (error) throw error;
    setTemplateId(data.template_id && templatesQuery.data?.some((template) => template.id === data.template_id) ? data.template_id : docType === "completion_certificate" ? ((data.form_data as Record<string, string>)["certificate_layout"] === "portrait" ? "builtin-portrait" : "builtin-landscape") : "builtin");
    setValues(data.form_data as Record<string, string>);
    setInternshipId(data.internship_id ?? "new");
    setConsent(false);
    setEditingId(id);
    setReadyFile(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, "Could not open this draft.");

  const deleteDocument = (row: { id: string; pdf_path: string | null }) => rowAction(row.id, async () => {
    const { data, error } = await supabase.from("internship_documents").delete().eq("id", row.id).select("id");
    if (error || !data?.length) throw error ?? new Error("Not deleted");
    if (row.pdf_path) await supabase.storage.from("documents").remove([row.pdf_path]);
    setConfirmDelete("");
    toast.success("Document deleted.");
  }, "Could not delete this document.");

  const setValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const pickSignatory = (index: string) => {
    const person = signatoriesQuery.data?.[Number(index)];
    if (!person) return;
    setValues((current) => {
      const next = { ...current };
      for (const field of fields) {
        if (/^(recommender|signatory)_name$/.test(field.key)) next[field.key] = person.full_name ?? "";
        if (/^(recommender|signatory)_(title|designation)$/.test(field.key)) next[field.key] = person.designation ?? "";
        if (field.key === "signature") next[field.key] = person.signature ?? "";
      }
      return next;
    });
  };

  const renderField = (field: TemplateField) => {
    const id = `doc-${field.key}`;
    const value = values[field.key] ?? "";
    const shared = internshipId !== "new" && ["recipient_name", "internship_field", "branch", "stream_program", "institute", "tenure", "start_date", "end_date"].includes(field.key);
    const label = <Label htmlFor={id}>{field.label}{!field.required && <span className="font-normal text-muted-foreground"> (optional)</span>}</Label>;
    if (field.type === "textarea") {
      return <div key={field.key} className="space-y-1.5 sm:col-span-2">{label}<Textarea id={id} rows={4} maxLength={4000} required={field.required} value={value} onChange={(event) => setValue(field.key, event.target.value)} /></div>;
    }
    if (field.type === "image") {
      return (
        <div key={field.key} className="space-y-1.5 sm:col-span-2">
          {label}
          <Input key={fileKey} id={id} type="file" accept="image/png,image/jpeg" onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return setValue(field.key, "");
            try { setValue(field.key, await readImageFile(file)); } catch (error) { event.target.value = ""; toast.error((error as Error).message); }
          }} />
          {value && <div className="flex items-center gap-3"><img src={value} alt={`${field.label} preview`} className="h-12 rounded bg-white p-1" /><Button type="button" variant="ghost" size="sm" onClick={() => { setValue(field.key, ""); setFileKey((key) => key + 1); }}>Remove</Button></div>}
        </div>
      );
    }
    return <div key={field.key} className="space-y-1.5">{label}<Input id={id} readOnly={shared} type={field.type} maxLength={field.type === "text" ? 200 : undefined} required={field.required} value={value} onChange={(event) => setValue(field.key, event.target.value)} /></div>;
  };

  const total = documentsQuery.data?.total ?? 0;
  const goToPage = (next: number) => setSearchParams((previous) => { const params = new URLSearchParams(previous); if (next > 0) params.set("page", String(next)); else params.delete("page"); return params; });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-display text-lg font-semibold">{editingId ? `Edit draft ${config.label.toLowerCase()}` : `New ${config.label.toLowerCase()}`}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {config.qr === "home" && "The PDF carries a QR code that opens the ByteKenji homepage."}
            {config.qr === "verify" && "The offer letter and completion certificate share the same student QR page. Choose the existing internship when creating its second document."}
            {config.qr === "none" && "Recommendation letters carry no QR code and are never shown on the public verification page."}
          </p>
          <form ref={formRef} onSubmit={onSubmit} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="doc-template">Template</Label>
                {/* Remounted once the saved templates arrive, so the chosen default shows its name. */}
                <Select key={templatesQuery.isSuccess ? "loaded" : "loading"} value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger id="doc-template"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {docType === "completion_certificate" ? <><SelectItem value="builtin-landscape">ByteKenji Landscape (default)</SelectItem><SelectItem value="builtin-portrait">ByteKenji Portrait</SelectItem></> : <SelectItem value="builtin">ByteKenji basic layout</SelectItem>}
                    {(templatesQuery.data ?? []).map((template) => <SelectItem key={template.id} value={template.id}>{template.name}{template.is_default ? " (default)" : ""}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {wantsSignatory && (signatoriesQuery.data?.length ?? 0) > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="doc-signatory">Fill signatory from staff</Label>
                  <Select onValueChange={pickSignatory}>
                    <SelectTrigger id="doc-signatory"><SelectValue placeholder="Choose a staff member" /></SelectTrigger>
                    <SelectContent>{signatoriesQuery.data!.map((person, index) => <SelectItem key={index} value={String(index)}>{person.full_name}{person.designation ? ` — ${person.designation}` : ""}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              )}
            </div>
            {config.qr === "verify" && <div className="space-y-1.5"><Label htmlFor="doc-internship">Student internship</Label>
              <Select value={internshipId} disabled={!!editingId} onValueChange={(id) => { setInternshipId(id); const record = internshipsQuery.data?.find((r) => r.id === id); if (record) setValues((current) => ({ ...current, ...internshipValues(record) })); else setValues({}); }}>
                <SelectTrigger id="doc-internship"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="new">New student internship</SelectItem>{(internshipsQuery.data ?? []).map((record) => <SelectItem key={record.id} value={record.id}>{record.recipient_name} — {record.internship_field} — {record.start_date} ({record.verification_code.slice(-6)})</SelectItem>)}</SelectContent>
              </Select>
              {internshipsQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load existing internships. Refresh before creating a second document.</p>}
              {internshipId !== "new" && <p className="text-sm text-muted-foreground">Student details are shared with the original document. The QR code stays the same.</p>}
            </div>}
            <div className="grid gap-4 sm:grid-cols-2">{fields.map(renderField)}</div>
            <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 text-sm">
              <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 accent-primary" />
              <span>The recipient has agreed to ByteKenji storing these details to issue{config.qr === "verify" ? " and publicly verify" : ""} this document. See the <Link to="/privacy-policy" target="_blank" className="underline">privacy policy</Link>.</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saveDocument.isPending}><FileDown className="mr-2 h-4 w-4" />{saveDocument.isPending ? "Working…" : "Generate PDF"}</Button>
              <Button type="button" variant="outline" disabled={saveDocument.isPending} onClick={() => { if (formRef.current?.reportValidity()) { setReadyFile(null); saveDocument.mutate(false); } }}>Save as draft</Button>
              {editingId && <Button type="button" variant="ghost" onClick={resetForm}>Cancel editing</Button>}
            </div>
          </form>
          {readyFile && (
            <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 p-4 text-sm">
              <span>Your PDF is ready: <strong>{readyFile.filename}</strong></span>
              <Button onClick={() => downloadBlob(readyFile.blob, readyFile.filename)}><Download className="mr-2 h-4 w-4" /> Download PDF</Button>
            </div>
          )}
        </section>
        <aside className="space-y-3">
          <p className="text-sm font-medium">Live preview</p>
          {previewHtml ? <DocumentPreview html={previewHtml} /> : <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">Preparing preview…</p>}
        </aside>
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold">{config.plural}</h2>
        {documentsQuery.isLoading && <p className="mt-4 text-sm text-muted-foreground">Loading…</p>}
        {documentsQuery.isError && <p role="alert" className="mt-4 text-sm text-destructive">Could not load documents. Refresh and try again.</p>}
        {documentsQuery.data && total === 0 && <p className="mt-4 text-sm text-muted-foreground">Nothing here yet. Fill in the form above to create the first one.</p>}
        {documentsQuery.data && total > 0 && (
          <>
            <div className="mt-4 overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Recipient</TableHead><TableHead>Document status</TableHead>{config.qr === "verify" && <TableHead>Internship Status</TableHead>}<TableHead>Created</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {documentsQuery.data.rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="whitespace-nowrap font-mono text-xs">{row.reference_no}</TableCell>
                      <TableCell>{row.recipient_name}</TableCell>
                      <TableCell>
                        <Select value={row.status} disabled={busyRow === row.id} onValueChange={(status) => void changeStatus(row, status as DocStatus)}>
                          <SelectTrigger className="h-8 w-[120px]" aria-label={`Status of ${row.reference_no}`}><SelectValue /></SelectTrigger>
                          <SelectContent>{statusesFor(docType).map((status) => <SelectItem key={status} value={status}>{STATUS_LABELS[status]}</SelectItem>)}</SelectContent>
                        </Select>
                      </TableCell>
                      {config.qr === "verify" && <TableCell>{isAdmin && row.internship_id ? <Select value={row.internship_records?.internship_status ?? "in_progress"} disabled={busyRow === row.id} onValueChange={(status) => void rowAction(row.id, async () => { const { error } = await supabase.rpc("set_internship_status", { p_id: row.internship_id!, p_status: status }); if (error) throw error; toast.success("Internship status updated for both documents."); }, "Could not update internship status.")}><SelectTrigger aria-label={`Internship status of ${row.reference_no}`} className="w-[150px]"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(INTERNSHIP_STATUS_LABELS).map(([status, label]) => <SelectItem key={status} value={status}>{label}</SelectItem>)}</SelectContent></Select> : <span>{INTERNSHIP_STATUS_LABELS[row.internship_records?.internship_status ?? ""] ?? "—"}</span>}</TableCell>}
                      <TableCell className="whitespace-nowrap text-muted-foreground">{new Date(row.created_at).toLocaleDateString("en-GB")}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap justify-end gap-1">
                          {row.pdf_path
                            ? <><Button variant="ghost" size="sm" disabled={busyRow === row.id} onClick={() => void downloadStored(row)}><Download className="mr-1 h-4 w-4" /> PDF</Button>{config.qr === "verify" && row.verification_code && <Button variant="ghost" size="sm" disabled={busyRow === row.id} onClick={() => void updateQr(row.id)}><RefreshCcw className="mr-1 h-4 w-4" /> Update QR</Button>}</>
                            : <Button variant="ghost" size="sm" disabled={busyRow === row.id} onClick={() => void changeStatus(row, "issued")}><FileDown className="mr-1 h-4 w-4" /> Generate PDF</Button>}
                          {row.status === "draft" && <Button variant="ghost" size="sm" disabled={busyRow === row.id} onClick={() => void editDraft(row.id)}><Pencil className="mr-1 h-4 w-4" /> Edit</Button>}
                          {row.verification_code && <Button variant="ghost" size="sm" asChild><Link to={`/verify/${row.verification_code}`} target="_blank"><ExternalLink className="mr-1 h-4 w-4" /> Verify page</Link></Button>}
                          {isAdmin && (confirmDelete === row.id
                            ? <Button variant="destructive" size="sm" disabled={busyRow === row.id} onClick={() => void deleteDocument(row)}>Confirm delete</Button>
                            : <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(row.id)}><Trash2 className="mr-1 h-4 w-4" /> Delete</Button>)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {total > PAGE_SIZE && (
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>Showing {page * PAGE_SIZE + 1}–{Math.min(total, (page + 1) * PAGE_SIZE)} of {total}</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => goToPage(page - 1)}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={(page + 1) * PAGE_SIZE >= total} onClick={() => goToPage(page + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
