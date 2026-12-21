// Reads {{placeholder}} fields out of a document template and fills them back in.

export type FieldType = "text" | "textarea" | "date" | "email" | "number" | "image";

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
}

/** Tokens the system fills in itself; they never appear in the form. */
export const SYSTEM_TOKENS = ["qr_code", "verification_url", "verification_code", "reference_no"] as const;

export interface SystemValues {
  /** PNG data address of the QR code, or null when the document has no QR code. */
  qrDataUrl: string | null;
  verificationUrl: string | null;
  verificationCode: string | null;
  referenceNo: string;
}

const PLACEHOLDER = /\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/g;
const IMAGE_DATA_URL = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;

export const inferFieldType = (key: string): FieldType => {
  if (/signature|logo|photo|stamp/.test(key)) return "image";
  if (/(^|_)(date|dob)($|_)|_on$/.test(key)) return "date";
  if (/email/.test(key)) return "email";
  if (/achievement|description|summary|remarks|notes|responsibilit|body|message|paragraph/.test(key)) return "textarea";
  if (/(^|_)(count|number|amount|stipend|salary|hours|score)($|_)/.test(key)) return "number";
  return "text";
};

export const labelFromKey = (key: string) =>
  key.split("_").filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

/** Every distinct fill-in field of a template, in the order it first appears. */
export const extractPlaceholders = (html: string): TemplateField[] => {
  const seen = new Set<string>();
  const fields: TemplateField[] = [];
  for (const match of html.matchAll(PLACEHOLDER)) {
    const key = (match[1] ?? "").toLowerCase();
    if (seen.has(key) || (SYSTEM_TOKENS as readonly string[]).includes(key)) continue;
    seen.add(key);
    const type = inferFieldType(key);
    fields.push({ key, label: labelFromKey(key), type, required: type !== "image" && !key.startsWith("optional_") });
  }
  return fields;
};

/** Core fields first, then any extra field the template adds. */
export const mergeFields = (core: TemplateField[], extra: TemplateField[]): TemplateField[] => {
  const keys = new Set(core.map((field) => field.key));
  return [...core, ...extra.filter((field) => !keys.has(field.key))];
};

export const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const formatLongDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

/** Replaces every placeholder; typed values are escaped so they can never add markup. */
export const fillTemplate = (html: string, values: Record<string, string>, system: SystemValues): string =>
  html.replace(PLACEHOLDER, (_whole, rawKey: string) => {
    const key = rawKey.toLowerCase();
    if (key === "qr_code") {
      return system.qrDataUrl && IMAGE_DATA_URL.test(system.qrDataUrl)
        ? `<img src="${system.qrDataUrl}" width="110" height="110" alt="QR code" style="display:block" />`
        : "";
    }
    if (key === "verification_url") return system.qrDataUrl && system.verificationUrl ? escapeHtml(system.verificationUrl) : "";
    if (key === "verification_code") return system.qrDataUrl && system.verificationCode ? escapeHtml(system.verificationCode) : "";
    if (key === "reference_no") return escapeHtml(system.referenceNo);
    const value = (values[key] ?? "").trim();
    const type = inferFieldType(key);
    if (type === "image") {
      return IMAGE_DATA_URL.test(value) ? `<img src="${value}" alt="" style="max-height:64px;max-width:220px;display:block" />` : "";
    }
    if (type === "date") return escapeHtml(formatLongDate(value));
    return escapeHtml(value).replace(/\r?\n/g, "<br />");
  });
