import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleAdminSignIn } from "@/lib/admin-sign-in-handler.server";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), signIn: vi.fn(), remove: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  rpc: mocks.rpc,
  from: () => ({ delete: () => ({ eq: mocks.remove }) }),
} }));
vi.mock("@/lib/admin-sign-in.server", () => ({ passwordAuthClient: () => ({ auth: { signInWithPassword: mocks.signIn } }) }));

const request = () => new Request("https://example.test/api/public/admin-sign-in", {
  method: "POST", headers: { Origin: "https://example.test", "Content-Type": "application/json" },
  body: JSON.stringify({ email: "admin@example.test", password: "invalid-password" }),
});

describe("Server sign-in gate", () => {
  beforeEach(() => { vi.resetAllMocks(); });
  it("blocks the sixth attempt before checking the password", async () => {
    let attempts = 0;
    mocks.rpc.mockImplementation(async () => ({ data: [{ allowed: ++attempts <= 5, retry_after: attempts <= 5 ? 0 : 900 }], error: null }));
    mocks.signIn.mockResolvedValue({ data: { session: null }, error: { message: "Invalid credentials" } });
    for (let i = 0; i < 5; i++) expect((await handleAdminSignIn(request())).status).toBe(401);
    const blocked = await handleAdminSignIn(request());
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBe("900");
    expect(mocks.signIn).toHaveBeenCalledTimes(5);
  });
  it("fails closed if the persistent limit check fails", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "Unavailable" } });
    expect((await handleAdminSignIn(request())).status).toBe(503);
    expect(mocks.signIn).not.toHaveBeenCalled();
  });
  it("clears the counter only after successful password verification", async () => {
    mocks.rpc.mockResolvedValue({ data: [{ allowed: true, retry_after: 0 }], error: null });
    mocks.signIn.mockResolvedValue({ data: { session: { access_token: "synthetic-access", refresh_token: "synthetic-refresh" } }, error: null });
    mocks.remove.mockResolvedValue({ error: null });
    const response = await handleAdminSignIn(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(mocks.remove).toHaveBeenCalledOnce();
  });
});