import type { SystemValues, TemplateField } from "./templateParser";

export type DocType = "offer_letter" | "completion_certificate" | "letter_of_recommendation";
export type DocStatus = "draft" | "issued" | "revoked" | "archived";

export const DOC_TYPE_ORDER: DocType[] = ["offer_letter", "completion_certificate", "letter_of_recommendation"];

const field = (key: string, label: string, type: TemplateField["type"] = "text", required = true): TemplateField => ({ key, label, type, required });

const page = (inner: string, font = "Georgia,'Times New Roman',serif") =>
  `<div style="width:794px;height:1123px;box-sizing:border-box;padding:64px 72px;font-family:${font};color:#0f172a;background:#ffffff;position:relative;line-height:1.65;font-size:15px">${inner}</div>`;

const letterhead = (title: string) => `
<table style="width:100%;border-collapse:collapse;border-bottom:3px solid #0a84ff;margin-bottom:36px"><tr>
  <td style="padding:0 0 18px 0;font-family:Arial,Helvetica,sans-serif;font-size:30px;font-weight:700;letter-spacing:-0.5px">Byte<span style="color:#0a84ff">Kenji</span></td>
  <td style="padding:0 0 18px 0;text-align:right;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#475569">${title}<br />Ref: {{reference_no}}<br />Date: {{issue_date}}</td>
</tr></table>`;

const OFFER_HTML = page(`${letterhead("Internship Offer Letter")}
<p>Dear <strong>{{recipient_name}}</strong>,</p>
<p>We are pleased to offer you an internship at ByteKenji as <strong>{{position}}</strong> in the field of <strong>{{internship_field}}</strong>.</p>
<p>Your internship will run from <strong>{{start_date}}</strong> to <strong>{{end_date}}</strong>, a tenure of <strong>{{tenure}}</strong>. During this period you will work with our team on live projects and receive guidance from experienced mentors.</p>
<p>Please confirm your acceptance of this offer by replying to the email this letter was sent with. We look forward to having you with us.</p>
<p style="margin-top:44px">Warm regards,<br /><strong>ByteKenji</strong><br /><span style="color:#475569">Authorised signatory</span></p>
<table style="position:absolute;left:72px;bottom:60px;border-collapse:collapse"><tr>
  <td style="padding:0 14px 0 0">{{qr_code}}</td>
  <td style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#475569;vertical-align:middle">Scan to visit ByteKenji<br />{{verification_url}}</td>
</tr></table>`);

const CERTIFICATE_HTML = `<div style="width:794px;height:1123px;box-sizing:border-box;padding:28px;background:#ffffff;font-family:Georgia,'Times New Roman',serif;color:#0f172a">
<div style="height:100%;box-sizing:border-box;border:3px solid #0a84ff;outline:1px solid #0f172a;outline-offset:-10px;padding:70px 60px;text-align:center;position:relative;line-height:1.6">
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:700">Byte<span style="color:#0a84ff">Kenji</span></div>
  <div style="margin-top:46px;font-size:15px;letter-spacing:6px;color:#475569">CERTIFICATE OF</div>
  <div style="font-size:40px;font-weight:700;margin-top:6px">Internship Completion</div>
  <div style="margin-top:50px;font-size:16px;color:#475569">This is to certify that</div>
  <div style="margin-top:14px;font-size:34px;font-weight:700;color:#0a84ff">{{recipient_name}}</div>
  <div style="margin:26px auto 0;max-width:520px;font-size:16px">has successfully completed an internship as <strong>{{position}}</strong> in <strong>{{internship_field}}</strong> at ByteKenji from <strong>{{start_date}}</strong> to <strong>{{end_date}}</strong>, a tenure of <strong>{{tenure}}</strong>.</div>
  <div style="margin-top:34px;font-size:14px;color:#475569">Issued on {{issue_date}} &middot; Certificate ID {{reference_no}}</div>
  <table style="position:absolute;left:60px;right:60px;bottom:64px;width:calc(100% - 120px);border-collapse:collapse"><tr>
    <td style="text-align:left;vertical-align:bottom;width:130px">{{qr_code}}</td>
    <td style="text-align:left;vertical-align:bottom;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;color:#475569;word-break:break-all">Scan to verify this certificate<br />{{verification_url}}</td>
    <td style="text-align:right;vertical-align:bottom;font-size:14px;width:190px"><div style="border-top:1px solid #0f172a;padding-top:8px"><strong>ByteKenji</strong><br /><span style="color:#475569">Authorised signatory</span></div></td>
  </tr></table>
</div></div>`;

const LOR_HTML = page(`${letterhead("Letter of Recommendation")}
<p><strong>To whom it may concern,</strong></p>
<p>It is my pleasure to recommend <strong>{{recipient_name}}</strong>, who worked with ByteKenji as <strong>{{position}}</strong> from <strong>{{start_date}}</strong> to <strong>{{end_date}}</strong>.</p>
<p>{{achievements}}</p>
<p>Throughout this time {{recipient_name}} showed commitment, curiosity and a professional attitude. I recommend them without reservation for any opportunity they choose to pursue.</p>
<div style="margin-top:48px">Sincerely,
  <div style="margin:10px 0 6px;min-height:20px">{{signature}}</div>
  <strong>{{recommender_name}}</strong><br /><span style="color:#475569">{{recommender_title}}, ByteKenji</span>
</div>`);

const internshipCore: TemplateField[] = [
  field("recipient_name", "Recipient name"),
  field("position", "Position"),
  field("internship_field", "Internship field"),
  field("start_date", "Start date", "date"),
  field("end_date", "End date", "date"),
  field("tenure", "Tenure"),
  field("issue_date", "Issue date", "date"),
];

export interface DocTypeConfig {
  label: string;
  plural: string;
  /** Where the QR code leads: the homepage, the public verification page, or no QR at all. */
  qr: "home" | "verify" | "none";
  coreFields: TemplateField[];
  defaultHtml: string;
}

export const DOC_TYPES: Record<DocType, DocTypeConfig> = {
  offer_letter: { label: "Offer letter", plural: "Offer letters", qr: "home", coreFields: internshipCore, defaultHtml: OFFER_HTML },
  completion_certificate: { label: "Completion certificate", plural: "Certificates", qr: "verify", coreFields: internshipCore, defaultHtml: CERTIFICATE_HTML },
  letter_of_recommendation: {
    label: "Letter of recommendation",
    plural: "Recommendation letters",
    qr: "none",
    coreFields: [
      field("recipient_name", "Intern name"),
      field("position", "Role"),
      field("start_date", "Start date", "date"),
      field("end_date", "End date", "date"),
      field("achievements", "Achievements", "textarea"),
      field("recommender_name", "Recommender name"),
      field("recommender_title", "Recommender title"),
      field("issue_date", "Issue date", "date"),
      field("signature", "Signature", "image", false),
    ],
    defaultHtml: LOR_HTML,
  },
};

export const STATUS_LABELS: Record<DocStatus, string> = { draft: "Draft", issued: "Issued", revoked: "Revoked", archived: "Archived" };

/** Statuses a document of this type can be set to. Only verifiable certificates can be revoked. */
export const statusesFor = (docType: DocType): DocStatus[] =>
  docType === "completion_certificate" ? ["draft", "issued", "revoked", "archived"] : ["draft", "issued", "archived"];

export const isDocType = (value: string | null): value is DocType => !!value && value in DOC_TYPES;

const PUBLISHED_SITE = "https://project--16816c3a-385f-4b0f-a95e-c123d38b0ae4.lovable.app";

/**
 * The address printed in QR codes. Documents made from the editor preview must still open for
 * outsiders, so preview and local addresses are swapped for the published site.
 */
export const publicSiteOrigin = (current: string = window.location.origin) =>
  /localhost|127\.0\.0\.1|lovableproject\.com|id-preview--/.test(current) ? PUBLISHED_SITE : current;

/** What the QR code and verification text of a document point to. The QR image itself is added by the caller. */
export const buildSystemValues = (
  docType: DocType,
  doc: { reference_no: string; verification_code: string | null },
  origin: string,
): SystemValues => {
  const base = origin.replace(/\/+$/, "");
  const mode = DOC_TYPES[docType].qr;
  if (mode === "verify" && doc.verification_code) {
    return { qrDataUrl: null, verificationUrl: `${base}/verify/${doc.verification_code}`, verificationCode: doc.verification_code, referenceNo: doc.reference_no };
  }
  if (mode === "home") return { qrDataUrl: null, verificationUrl: `${base}/`, verificationCode: null, referenceNo: doc.reference_no };
  return { qrDataUrl: null, verificationUrl: null, verificationCode: null, referenceNo: doc.reference_no };
};
