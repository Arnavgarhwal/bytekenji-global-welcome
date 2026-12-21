import { documentDimensions } from "./certificateLayouts";
import DOMPurify from "dompurify";
import { DOC_TYPES, buildSystemValues, publicSiteOrigin, type DocType } from "./config";
import { fillTemplate } from "./templateParser";


/** Removes scripts and event handlers from a filled template before it is shown or printed. */
export const sanitizeDocumentHtml = (html: string) =>
  DOMPurify.sanitize(html, { FORCE_BODY: true, ADD_TAGS: ["style"], FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "link", "meta"] });

export const wrapDocumentHtml = (bodyHtml: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#ffffff;}</style></head><body>${bodyHtml}</body></html>`;

/** The finished, safe HTML of one document, with its QR code when the type has one. */
export const buildDocumentHtml = async (
  docType: DocType,
  templateHtml: string,
  values: Record<string, string>,
  doc: { reference_no: string; verification_code: string | null },
  origin: string = publicSiteOrigin(),
) => {
  const system = buildSystemValues(docType, doc, origin);
  if (DOC_TYPES[docType].qr !== "none" && system.verificationUrl) {
    const { default: QRCode } = await import("qrcode");
    system.qrDataUrl = await QRCode.toDataURL(system.verificationUrl, { margin: 1, width: 330, errorCorrectionLevel: "M" });
  }
  return sanitizeDocumentHtml(fillTemplate(templateHtml, values, system));
};

/** Draws the document onto A4 pages and returns the PDF file. */
export const htmlToPdfBlob = async (safeHtml: string): Promise<Blob> => {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas-pro"), import("jspdf")]);
  const dimensions = documentDimensions(safeHtml);
  const PAGE_WIDTH_PX = dimensions.width;
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_WIDTH_PX}px;height:${dimensions.height}px;border:0;`;
  document.body.appendChild(frame);
  try {
    const frameDoc = frame.contentDocument!;
    frameDoc.open();
    frameDoc.write(wrapDocumentHtml(safeHtml));
    frameDoc.close();
    await Promise.all(Array.from(frameDoc.images).map((image) => image.decode().catch(() => undefined)));
    const canvas = await html2canvas(frameDoc.body, { scale: 2, backgroundColor: "#ffffff", width: PAGE_WIDTH_PX, windowWidth: PAGE_WIDTH_PX, useCORS: true, logging: false });

    const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: dimensions.orientation, compress: true });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const sliceHeight = Math.floor((canvas.width * pageHeight) / pageWidth);
    let pageIndex = 0;
    // A few pixels of rounding must not create an empty extra page.
    for (let top = 0; top < canvas.height - 8 || pageIndex === 0; top += sliceHeight, pageIndex += 1) {
      const slice = document.createElement("canvas");
      slice.width = canvas.width;
      slice.height = Math.min(sliceHeight, canvas.height - top);
      const context = slice.getContext("2d")!;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, slice.width, slice.height);
      context.drawImage(canvas, 0, top, slice.width, slice.height, 0, 0, slice.width, slice.height);
      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(slice.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pageWidth, (slice.height * pageWidth) / canvas.width);
    }
    return pdf.output("blob");
  } finally {
    frame.remove();
  }
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

export const pdfFileName = (referenceNo: string, recipientName: string) =>
  `${referenceNo}-${recipientName.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "document"}.pdf`;
