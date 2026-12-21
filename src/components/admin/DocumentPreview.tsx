import { wrapDocumentHtml } from "@/lib/documents/renderPdf";

import { documentDimensions } from "@/lib/documents/certificateLayouts";

/** A scaled-down, script-free view of a document page. */
export const DocumentPreview = ({ html, title = "Document preview" }: { html: string; title?: string }) => {
  const { width, height } = documentDimensions(html);
  const scale = Math.min(0.5, 397 / width);
  return (
  <div className="mx-auto overflow-hidden rounded-lg border border-border bg-white shadow-sm" style={{ width: width * scale, height: height * scale, maxWidth: "100%" }}>
    <iframe
      title={title}
      sandbox=""
      srcDoc={wrapDocumentHtml(html)}
      style={{ width, height, border: 0, transform: `scale(${scale})`, transformOrigin: "top left" }}
    />
  </div>
);
};
