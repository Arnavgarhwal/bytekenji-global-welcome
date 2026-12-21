import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/admin-sign-in")({ server: { handlers: { POST: async ({ request }) => {
  const { handleAdminSignIn } = await import("@/lib/admin-sign-in-handler.server");
  return handleAdminSignIn(request);
} } } });
