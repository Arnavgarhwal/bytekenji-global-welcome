import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/request-password-reset")({ server: { handlers: { POST: async ({ request }) => {
  const { handlePasswordReset } = await import("@/lib/password-reset-handler.server");
  return handlePasswordReset(request);
} } } });
