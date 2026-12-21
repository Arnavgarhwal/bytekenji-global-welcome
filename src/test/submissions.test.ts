import { describe, expect, it } from "vitest";
import { submissionSchema } from "@/lib/submissions";
describe("migrated public submissions", () => {
  it("requires the name and valid email collected by the source forms", () => {
    expect(submissionSchema.safeParse({ type: "contact", data: { name: "", email: "invalid" } }).success).toBe(false);
    expect(submissionSchema.safeParse({ type: "contact", data: { name: "Migration Check", email: "check@example.com", message: "Hello" } }).success).toBe(true);
  });
  it("preserves every supported source form and rejects unsupported requests", () => {
    for (const type of ["contact", "booking", "inquiry"]) expect(submissionSchema.safeParse({ type, data: { name: "Migration Check", email: "check@example.com" } }).success).toBe(true);
    expect(submissionSchema.safeParse({ type: "unknown", data: { name: "Migration Check", email: "check@example.com" } }).success).toBe(false);
  });
});
