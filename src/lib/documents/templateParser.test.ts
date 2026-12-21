import { describe, expect, it } from "vitest";
import { extractPlaceholders, fillTemplate, mergeFields } from "./templateParser";
import { DOC_TYPES, buildSystemValues, publicSiteOrigin } from "./config";

const noQr = { qrDataUrl: null, verificationUrl: null, verificationCode: null, referenceNo: "BK-LR-2026-AAAA1111" };
const QR = "data:image/png;base64,AAAA";

describe("template placeholders", () => {
  it("finds each field once, in order, and infers its input type", () => {
    const fields = extractPlaceholders("<p>{{ intern_name }} {{start_date}} {{achievements}} {{intern_name}} {{recommender_email}} {{signature}}</p>");
    expect(fields.map((field) => [field.key, field.type, field.required])).toEqual([
      ["intern_name", "text", true],
      ["start_date", "date", true],
      ["achievements", "textarea", true],
      ["recommender_email", "email", true],
      ["signature", "image", false],
    ]);
  });

  it("never asks the user for the QR code or verification address", () => {
    expect(extractPlaceholders("{{qr_code}}{{verification_url}}{{verification_code}}{{reference_no}}{{position}}").map((f) => f.key)).toEqual(["position"]);
  });

  it("keeps core fields first and adds only new template fields", () => {
    const core = DOC_TYPES.offer_letter.coreFields;
    const merged = mergeFields(core, extractPlaceholders("{{position}} {{mentor_name}}"));
    expect(merged.slice(0, core.length)).toEqual(core);
    expect(merged.slice(core.length).map((f) => f.key)).toEqual(["mentor_name"]);
  });

  it("escapes typed values so they cannot add markup", () => {
    const html = fillTemplate("<b>{{recipient_name}}</b>", { recipient_name: '<img src=x onerror="alert(1)">' }, noQr);
    expect(html).toBe("<b>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</b>");
  });

  it("writes dates in full", () => {
    expect(fillTemplate("{{issue_date}}", { issue_date: "2026-12-19" }, noQr)).toBe("19 December 2026");
  });
});

describe("QR rules per document type", () => {
  it("offer letter and certificate share the student QR destination", () => {
    const doc = { reference_no: "BK-OL-1", verification_code: "ABCDEF0123456789ABCDEF01" };
    const offer = buildSystemValues("offer_letter", doc, "https://example.test");
    const certificate = buildSystemValues("completion_certificate", doc, "https://example.test");
    expect(offer.verificationUrl).toBe("https://example.test/verify/ABCDEF0123456789ABCDEF01");
    expect(offer.verificationUrl).toBe(certificate.verificationUrl);
    expect(offer.verificationCode).toBe(certificate.verificationCode);
  });

  it("certificate QR points to its public verification page", () => {
    const system = buildSystemValues("completion_certificate", { reference_no: "BK-IC-1", verification_code: "ABCDEF0123456789ABCDEF01" }, "https://example.test");
    expect(system.verificationUrl).toBe("https://example.test/verify/ABCDEF0123456789ABCDEF01");
  });

  it("letter of recommendation has no QR code, address or code even if the template asks for them", () => {
    const system = buildSystemValues("letter_of_recommendation", { reference_no: "BK-LR-1", verification_code: "SHOULD-NOT-APPEAR" }, "https://example.test");
    expect(system.verificationUrl).toBeNull();
    expect(system.verificationCode).toBeNull();
    const html = fillTemplate("<div>{{qr_code}}|{{verification_url}}|{{verification_code}}</div>", {}, { ...system, qrDataUrl: null });
    expect(html).toBe("<div>||</div>");
    expect(DOC_TYPES.letter_of_recommendation.qr).toBe("none");
    expect(DOC_TYPES.letter_of_recommendation.defaultHtml).not.toMatch(/qr_code|verification_url|verification_code/);
  });

  it("never prints a preview or local address in a QR code", () => {
    expect(publicSiteOrigin("http://localhost:8080")).toBe("https://project--16816c3a-385f-4b0f-a95e-c123d38b0ae4.lovable.app");
    expect(publicSiteOrigin("https://id-preview--abc.lovable.app")).toBe("https://project--16816c3a-385f-4b0f-a95e-c123d38b0ae4.lovable.app");
    expect(publicSiteOrigin("https://bytekenji.in")).toBe("https://bytekenji.in");
  });

  it("shows the QR image only when one was made", () => {
    const system = buildSystemValues("offer_letter", { reference_no: "BK-OL-1", verification_code: null }, "https://example.test");
    expect(fillTemplate("{{qr_code}}", {}, { ...system, qrDataUrl: QR })).toContain(`src="${QR}"`);
  });
});
