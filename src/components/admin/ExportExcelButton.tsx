import { useState } from "react";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { DOC_TYPES, DOC_TYPE_ORDER, STATUS_LABELS } from "@/lib/documents/config";
import { INTERNSHIP_STATUS_LABELS } from "@/lib/documents/certificateLayouts";

const fmt = (value: string | null) => (value ? new Date(value).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" }) : "");
const titleCase = (key: string) => key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const cell = (value: unknown): string | number | boolean => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.startsWith("data:") ? "" : value.slice(0, 32000);
  if (typeof value === "number" || typeof value === "boolean") return value;
  return JSON.stringify(value).slice(0, 32000);
};

export const ExportExcelButton = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      const [recordsRes, docsRes] = await Promise.all([
        supabase.from("internship_records").select("*").order("created_at", { ascending: false }),
        supabase.from("internship_documents").select("*").order("created_at", { ascending: false }),
      ]);
      if (recordsRes.error) throw recordsRes.error;
      if (docsRes.error) throw docsRes.error;
      const records = recordsRes.data ?? [];
      const docs = docsRes.data ?? [];
      const ExcelJS = (await import("exceljs")).default;
      const book = new ExcelJS.Workbook();
      book.creator = "ByteKenji Admin";

      const addSheet = (name: string, columns: string[], rows: (string | number | boolean)[][]) => {
        const sheet = book.addWorksheet(name);
        sheet.columns = columns.map((header) => ({ header, key: header, width: Math.min(Math.max(header.length + 4, 16), 40) }));
        rows.forEach((row) => sheet.addRow(row));
        sheet.getRow(1).font = { bold: true };
        sheet.views = [{ state: "frozen", ySplit: 1 }];
        if (rows.length) sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
      };

      const docCount = (id: string, type: string) => docs.filter((d) => d.internship_id === id && d.doc_type === type).length;
      addSheet(
        "Internships",
        ["Recipient", "Field", "Branch", "Stream / Program", "Institute", "Tenure", "Start date", "End date", "Internship status", "Verification code", ...DOC_TYPE_ORDER.map((t) => `${DOC_TYPES[t].label} count`), "Created"],
        records.map((r) => [
          r.recipient_name, r.internship_field, r.branch, r.stream_program, r.institute, r.tenure, r.start_date, r.end_date,
          INTERNSHIP_STATUS_LABELS[r.internship_status] ?? r.internship_status, r.verification_code,
          ...DOC_TYPE_ORDER.map((t) => docCount(r.id, t)), fmt(r.created_at),
        ]),
      );

      const byId = new Map(records.map((r) => [r.id, r]));
      for (const type of DOC_TYPE_ORDER) {
        const list = docs.filter((d) => d.doc_type === type);
        const keys: string[] = [];
        for (const d of list) for (const [k, v] of Object.entries((d.form_data ?? {}) as Record<string, unknown>)) {
          if (typeof v === "string" && v.startsWith("data:")) continue;
          if (!keys.includes(k)) keys.push(k);
        }
        addSheet(
          DOC_TYPES[type].label.slice(0, 31),
          ["Reference no", "Recipient", "Status", "Internship status", "Verification code", "Issued", "Created", ...keys.map(titleCase)],
          list.map((d) => {
            const record = d.internship_id ? byId.get(d.internship_id) : undefined;
            const data = (d.form_data ?? {}) as Record<string, unknown>;
            return [
              d.reference_no, d.recipient_name, STATUS_LABELS[d.status] ?? d.status,
              record ? INTERNSHIP_STATUS_LABELS[record.internship_status] ?? record.internship_status : "",
              d.verification_code ?? record?.verification_code ?? "", fmt(d.issued_at), fmt(d.created_at),
              ...keys.map((k) => cell(data[k])),
            ];
          }),
        );
      }

      const buffer = await book.xlsx.writeBuffer();
      const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `bytekenji-internship-data-${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not export. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="sm" onClick={run} disabled={busy}>
        <Download className="mr-2 h-4 w-4" />{busy ? "Preparing…" : "Download Excel"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
};
