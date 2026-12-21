import { describe, expect, it } from "vitest";
import { adminMfaStage } from "@/lib/admin-mfa";

describe("Admin MFA gate", () => {
  it("requires enrollment without a verified authenticator", () => {
    expect(adminMfaStage(false, "aal1", false, false)).toBe("enroll");
  });
  it("does not accept password-only access", () => {
    expect(adminMfaStage(true, "aal1", false, false)).toBe("verify");
  });
  it("accepts verified MFA", () => {
    expect(adminMfaStage(true, "aal2", false, false)).toBe("authorized");
  });
  it("accepts a server-validated one-time recovery grant", () => {
    expect(adminMfaStage(true, "aal1", true, false)).toBe("authorized");
  });
  it("fails closed even with a previously verified session", () => {
    expect(adminMfaStage(true, "aal2", true, true)).toBe("error");
  });
});