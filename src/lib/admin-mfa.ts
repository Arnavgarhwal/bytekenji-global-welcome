/** Missing or failed security checks must never unlock the workspace. */
export const adminMfaStage = (
  verifiedFactor: boolean,
  assuranceLevel: string | null | undefined,
  recoveryGrant: boolean,
  checkFailed: boolean,
): "error" | "enroll" | "verify" | "authorized" => {
  if (checkFailed) return "error";
  if (!verifiedFactor) return "enroll";
  return assuranceLevel === "aal2" || recoveryGrant ? "authorized" : "verify";
};