/** Retain the source invocation shape while using same-deployment HTTP routes. */
export async function invokeAppFunction(name: "discord-notify" | "request-password-reset" | "admin-sign-in", options: { body: unknown }) {
  try {
    const response = await fetch(`/api/public/${name}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(options.body),
    });
    const data = await response.json();
    return { data, error: response.ok ? null : new Error(typeof data.error === "string" ? data.error : "Could not process the request") };
  } catch {
    return { data: null, error: new Error("Could not reach the service. Please try again.") };
  }
}