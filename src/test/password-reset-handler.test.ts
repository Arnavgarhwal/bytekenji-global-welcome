import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handlePasswordReset } from "@/lib/password-reset-handler.server";

const mocks = vi.hoisted(() => ({ eligibility: vi.fn(), invite: vi.fn(), reset: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  rpc: mocks.eligibility,
  auth: { admin: { inviteUserByEmail: mocks.invite }, resetPasswordForEmail: mocks.reset },
} }));
const request = () => new Request("https://example.test/api/public/request-password-reset", {
  method: "POST", headers: { Origin: "https://example.test", "Content-Type": "application/json" },
  body: JSON.stringify({ email: "admin@example.test", appOrigin: "https://example.test" }),
});

describe("Password reset privacy", () => {
  beforeEach(() => { vi.resetAllMocks(); vi.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });
  it.each(["unregistered", "registered", "delivery-failure", "eligibility-failure"])("returns the same acknowledgement for %s", async (scenario) => {
    mocks.eligibility.mockResolvedValue({ data: scenario !== "unregistered", error: scenario === "eligibility-failure" ? { message: "Unavailable" } : null });
    mocks.invite.mockResolvedValue({ error: scenario === "delivery-failure" ? { message: "Unavailable" } : null });
    const response = await handlePasswordReset(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});