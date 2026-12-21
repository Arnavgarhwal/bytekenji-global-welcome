/** Recognize recovery callbacks without treating ordinary sign-ins as password resets. */
export function isPasswordRecoveryCallback(search: string, hash: string): boolean {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  return [query, fragment].some((params) =>
    params.get("type") === "recovery" || params.get("type") === "invite" ||
    params.get("error_code") === "otp_expired",
  );
}

/** Use the browser's verified origin, never a proxy's internal address or an arbitrary return URL. */
export function passwordResetRedirect(appOrigin: string, requestOrigin: string): string | null {
  try {
    const url = new URL(appOrigin);
    if (url.origin !== requestOrigin || appOrigin !== url.origin || !["http:", "https:"].includes(url.protocol)) return null;
    return `${url.origin}/reset-password`;
  } catch {
    return null;
  }
}