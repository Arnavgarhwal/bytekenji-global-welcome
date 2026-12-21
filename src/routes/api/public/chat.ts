import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { streamChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

const schema = z.object({ messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) })).min(1).max(40) });

export const Route = createFileRoute("/api/public/chat")({ server: { handlers: { POST: async ({ request }) => {
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Please enter a message." }, { status: 400 });
    const stream = await streamChatCompletion({ model: "google/gemini-3.8-flash", messages: [
      { role: "system", content: "You are ByteKenji's friendly AI assistant. ByteKenji is a web design agency based in Mumbai, India. Help with web design, UI/UX, development, branding, projects and consultations. Be helpful, concise and professional. Never invent prices or claim a booking has been made; direct users to the booking form." },
      ...parsed.data.messages,
    ] });
    return stream.toResponse({ headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof GatewayError && (error.httpStatus === 402 || error.httpStatus === 429) ? error.httpStatus : 500;
    return Response.json({ error: "The assistant is temporarily unavailable. Please try again later." }, { status });
  }
} } } });