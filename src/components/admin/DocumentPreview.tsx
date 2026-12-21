import { wrapDocumentHtml } from "@/lib/documents/renderPdf";

const SCALE = 0.5;

/** A scaled-down, script-free view of a document page. */
export const DocumentPreview = ({ html, title = "Document preview" }: { html: string; title?: string }) => (
  <div className="mx-auto overflow-hidden rounded-lg border border-border bg-white shadow-sm" style={{ width: 794 * SCALE, height: 1123 * SCALE, maxWidth: "100%" }}>
    <iframe
      title={title}
      sandbox=""
      srcDoc={wrapDocumentHtml(html)}
      style={{ width: 794, height: 1123, border: 0, transform: `scale(${SCALE})`, transformOrigin: "top left" }}
    />
  </div>
);
