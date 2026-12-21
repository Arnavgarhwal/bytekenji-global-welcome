import { describe, expect, it } from "vitest";
import { isPasswordRecoveryCallback, passwordResetRedirect } from "@/lib/password-recovery";

describe("admin password recovery", () => {
  it("opens the new-password page for recovery and invitation callbacks", () => {
    expect(isPasswordRecoveryCallback("", "#type=recovery&access_token=test")).toBe(true);
    expect(isPasswordRecoveryCallback("?type=invite", "")).toBe(true);
    expect(isPasswordRecoveryCallback("", "#type=signup")).toBe(false);
    expect(isPasswordRecoveryCallback("", "")).toBe(false);
  });
  it("routes expired links to recovery rather than leaving users on the homepage", () => {
    expect(isPasswordRecoveryCallback("?error_code=otp_expired&error=access_denied", "")).toBe(true);
    expect(isPasswordRecoveryCallback("", "#error_code=otp_expired&error=access_denied")).toBe(true);
  });
  it("sends reset links to the same browser origin's new-password page", () => {
    expect(passwordResetRedirect("https://preview.example.com", "https://preview.example.com")).toBe("https://preview.example.com/reset-password");
    expect(passwordResetRedirect("https://other.example.com", "https://preview.example.com")).toBeNull();
    expect(passwordResetRedirect("https://preview.example.com/other", "https://preview.example.com")).toBeNull();
    expect(passwordResetRedirect("invalid", "https://preview.example.com")).toBeNull();
  });
});