import { createFileRoute } from "@tanstack/react-router";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MIN_PASSWORD_LENGTH = 10;
type Stage = "checking" | "form" | "invalid" | "done";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [factorId, setFactorId] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    let settled = false;
    const linkFailed = window.location.hash.includes("error=") || window.location.search.includes("error=");
    if (linkFailed) {
      setStage("invalid");
      return;
    }

    const prepare = async () => {
      if (settled || !active) return;
      settled = true;
      // An account that already uses an authenticator must confirm a code before its password can change.
      const [{ data: factors }, { data: assurance }] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      if (!active) return;
      const verified = factors?.totp.find((factor) => factor.status === "verified");
      setFactorId(verified && assurance?.currentLevel !== "aal2" ? verified.id : "");
      setStage("form");
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setTimeout(() => void prepare(), 0);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) void prepare();
      else if (linkFailed) setStage("invalid");
    });
    // The link's token is exchanged for a session on load; without one shortly after, the link is not usable.
    const timer = window.setTimeout(() => { if (active && !settled) setStage("invalid"); }, 4000);
    return () => {
      active = false;
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setErrorMessage("The two passwords don't match.");
      return;
    }
    setSaving(true);
    if (factorId) {
      const { error: codeError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: totpCode.replace(/\s/g, "") });
      if (codeError) {
        setSaving(false);
        setErrorMessage("That authenticator code didn't verify. Enter the current six-digit code.");
        return;
      }
      setFactorId("");
      setTotpCode("");
    }
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      setErrorMessage(/pwned|weak|leaked|compromised/i.test(error.message)
        ? "That password is too common or has appeared in a data leak. Choose a different one."
        : error.message || "Could not save the password. Request a new link and try again.");
      return;
    }
    setStage("done");
  };

  return (
    <main className="min-h-screen bg-background text-foreground px-5 py-12 md:py-20">
      <div className="mx-auto max-w-xl">
        <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground">← Back to admin sign-in</Link>
        <header className="mt-8 mb-10 flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><KeyRound /></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">ByteKenji</p>
            <h1 className="font-display text-3xl font-bold md:text-4xl">Reset your password</h1>
          </div>
        </header>

        {errorMessage && <p role="alert" className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{errorMessage}</p>}

        {stage === "checking" && <section aria-live="polite" className="rounded-2xl border border-border bg-card p-8 text-muted-foreground">Checking your link…</section>}

        {stage === "invalid" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">This link can't be used</h2>
            <p className="mt-2 text-sm text-muted-foreground">It may have expired or already been used. Request a new one from the admin sign-in page.</p>
            <Button className="mt-6" onClick={() => navigate("/admin")}>Go to admin sign-in</Button>
          </section>
        )}

        {stage === "form" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <form onSubmit={savePassword} className="space-y-4">
              <label className="block text-sm font-medium" htmlFor="new-password">New password</label>
              <Input id="new-password" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={password} onChange={(event) => setPassword(event.target.value)} />
              <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD_LENGTH} characters.</p>
              <label className="block text-sm font-medium" htmlFor="confirm-password">Confirm password</label>
              <Input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              {factorId && (
                <>
                  <label className="block text-sm font-medium" htmlFor="reset-totp">Google Authenticator code</label>
                  <Input id="reset-totp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required value={totpCode} onChange={(event) => setTotpCode(event.target.value)} />
                </>
              )}
              <Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save password"}</Button>
            </form>
          </section>
        )}

        {stage === "done" && (
          <section className="rounded-2xl border border-primary/30 bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">Password saved</h2>
            <p className="mt-2 text-sm text-muted-foreground">Continue to the admin workspace. You'll be asked for your Google Authenticator code before any tools open.</p>
            <Button className="mt-6" onClick={() => navigate("/admin")}>Continue to admin</Button>
          </section>
        )}
      </div>
    </main>
  );
};



export const Route = createFileRoute("/reset-password")({ component: ResetPassword, head: () => ({ meta: [{ title: "Reset Password | ByteKenji" }, { name: "description", content: "Explore ByteKenji reset password." }, { property: "og:title", content: "Reset Password | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji reset password." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
