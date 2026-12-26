import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { OtpKey } from "./OtpKey";

describe("OtpKey", () => {
  it("sends the typed code to onVerify and reaches Continue on success", async () => {
    const onVerify = vi.fn().mockResolvedValue({ ok: true });
    const onContinue = vi.fn();
    render(<OtpKey onVerify={onVerify} onContinue={onContinue} />);
    fireEvent.change(screen.getByLabelText("6-digit verification code"), { target: { value: "123456" } });
    await waitFor(() => expect(onVerify).toHaveBeenCalledWith("123456"), { timeout: 3000 });
    const btn = await screen.findByRole("button", { name: /continue/i }, { timeout: 8000 });
    fireEvent.click(btn);
    expect(onContinue).toHaveBeenCalled();
  }, 15000);
});
