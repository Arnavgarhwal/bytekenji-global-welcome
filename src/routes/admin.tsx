import { invokeAppFunction } from "@/lib/app-endpoints";
import { createFileRoute } from "@tanstack/react-router";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowRight, ShieldCheck, ShieldEllipsis } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { adminMfaStage } from "@/lib/admin-mfa";

type Stage = "loading" | "signed-out" | "checking" | "enroll" | "verify" | "recovery" | "recovery-codes" | "ready" | "denied" | "error";

const bytesToHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const hashCode = async (code: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
  return bytesToHex(new Uint8Array(digest));
};

const makeRecoveryCodes = () =>
  Array.from({ length: 10 }, () => bytesToHex(crypto.getRandomValues(new Uint8Array(16))).toUpperCase());

const Admin = () => {
  const [stage, setStage] = useState<Stage>("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordMode, setPasswordMode] = useState(false);
  const [passwordLinkSent, setPasswordLinkSent] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [role, setRole] = useState<"admin" | "staff" | "">("");
  const [errorMessage, setErrorMessage] = useState("");
  const [factorId, setFactorId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [recoveryInput, setRecoveryInput] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [recoveryAccepted, setRecoveryAccepted] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [signingIn, setSigningIn] = useState(false);
  const [alarm, setAlarm] = useState(false);

  useEffect(() => {
    let active = true;
    const applySession = (user: { email?: string } | null) => {
      if (!active) return;
      setUserEmail(user?.email ?? "");
      setStage(user ? "checking" : "signed-out");
    };
    // Security: every time the admin page is loaded or refreshed, any saved session is ended so the
    // admin must sign in again (password + authenticator code).
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) await supabase.auth.signOut({ scope: "local" });
      applySession(null);
    }).catch(() => {
      if (active) {
        setErrorMessage("Could not check your session. Please reload and sign in again.");
        setStage("error");
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      applySession(session?.user ?? null);
      if (active && session?.user) setRefreshKey((key) => key + 1);
      if (active && !session) {
        setRole("");
        setPassword("");
        setQrCode("");
        setTotpCode("");
        setRecoveryCodes([]);
        setRecoveryAccepted(false);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const checkAccess = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !user) {
        setStage("signed-out");
        return;
      }

      const readRole = () => (supabase as any)
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      let { data: roleRow, error: roleError } = await readRole();
      if (!roleError && !roleRow?.role) {
        // The backend decides who the first administrator is; the address never ships to the browser.
        const { data: granted } = await (supabase as any).rpc("bootstrap_initial_admin");
        if (granted) ({ data: roleRow, error: roleError } = await readRole());
      }
      if (!active) return;
      if (roleError || !roleRow?.role) {
        setStage("denied");
        return;
      }
      setRole(roleRow.role);

      const [{ data: factors, error: factorError }, { data: assurance, error: assuranceError }] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      if (!active) return;
      if (factorError || assuranceError) {
        setErrorMessage("Could not confirm authenticator protection. Please try signing in again.");
        setStage("error");
        return;
      }
      const verifiedTotp = factors.totp.find((factor) => factor.status === "verified");
      if (!verifiedTotp) {
        setFactorId("");
        setStage("enroll");
        return;
      }
      setFactorId(verifiedTotp.id);
      const { data: recoveryGrant, error: recoveryError } = await supabase.rpc("has_mfa_admin_access");
      if (!active) return;
      const mfaStage = adminMfaStage(true, assurance?.currentLevel, recoveryGrant === true, Boolean(recoveryError));
      if (mfaStage !== "authorized") {
        if (mfaStage === "error") setErrorMessage("Could not confirm secure access. Please sign in again.");
        setStage(mfaStage);
        return;
      }
      const { data: hasCodes, error: codesError } = await (supabase as any).rpc("has_my_mfa_recovery_codes");
      if (!active) return;
      if (codesError) {
        setErrorMessage(codesError.message);
        setStage("error");
        return;
      }
      if (!hasCodes) {
        const codes = makeRecoveryCodes();
        const hashes = await Promise.all(codes.map(hashCode));
        const { error: saveError } = await (supabase as any).rpc("replace_my_mfa_recovery_codes", { p_code_hashes: hashes });
        if (!active) return;
        if (saveError) {
          setErrorMessage(saveError.message);
          setStage("error");
          return;
        }
        setRecoveryCodes(codes);
        setRecoveryAccepted(false);
        setStage("recovery-codes");
        return;
      }
      setStage("ready");
    };

    if (userEmail) {
      setStage("checking");
      void checkAccess().catch(() => {
        if (active) {
          setErrorMessage("Could not confirm secure access. Please sign in again.");
          setStage("error");
        }
      });
    } else {
      setRole("");
    }
    return () => { active = false; };
  }, [userEmail, refreshKey]);

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    if (signingIn) return;
    setErrorMessage("");
    setSigningIn(true);
    try {
      const { data, error } = await invokeAppFunction("admin-sign-in", { body: { email: email.trim(), password } });
      if (error) {
        setErrorMessage(error.message);
        setAlarm(true);
        setTimeout(() => setAlarm(false), 5000);
        return;
      }
      if (!data?.session?.access_token || !data.session.refresh_token) {
        setErrorMessage("Could not finish sign-in. Please try again.");
        return;
      }
      const { error: sessionError } = await supabase.auth.setSession(data.session);
      if (sessionError) setErrorMessage("Could not finish sign-in. Please try again.");
      else setPassword("");
    } finally { setSigningIn(false); }
  };

  const beginTotpSetup = async () => {
    setErrorMessage("");
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "ByteKenji admin", issuer: "ByteKenji" });
    if (error || !data?.totp) {
      setErrorMessage(error?.message ?? "Could not start authenticator setup.");
      return;
    }
    setFactorId(data.id);
    setQrCode(data.totp.qr_code);
    setStage("enroll");
  };

  const verifyTotp = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    if (!factorId) {
      setErrorMessage("Start authenticator setup first.");
      return;
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: totpCode.replace(/\s/g, "") });
    if (error) {
      setErrorMessage("That code didn't verify. Check the current six-digit code in your authenticator app.");
      return;
    }
    setTotpCode("");
    setQrCode("");
    setRefreshKey((key) => key + 1);
  };

  const useRecoveryCode = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    const { data: ok, error } = await (supabase as any).rpc("redeem_my_mfa_recovery_code", {
      p_code_hash: await hashCode(recoveryInput.trim().replace(/\s/g, "").toUpperCase()),
    });
    if (error || !ok) {
      setErrorMessage("That recovery code is invalid or has already been used.");
      return;
    }
    setRecoveryInput("");
    setRefreshKey((key) => key + 1);
  };

  const saveNewRecoveryCodes = async () => {
    setErrorMessage("");
    const codes = makeRecoveryCodes();
    const hashes = await Promise.all(codes.map(hashCode));
    const { error } = await (supabase as any).rpc("replace_my_mfa_recovery_codes", { p_code_hashes: hashes });
    if (error) {
      setErrorMessage(error.message);
      toast.error("Could not create new recovery codes. Please try again.");
      return;
    }
    setRecoveryCodes(codes);
    setRecoveryAccepted(false);
    setStage("recovery-codes");
  };

  const sendPasswordLink = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    setPasswordLinkSent(false);
    // The backend sends the link only to emails the administrator registered.
    const { error } = await invokeAppFunction("request-password-reset", {
      body: { email: email.trim().toLowerCase(), appOrigin: window.location.origin },
    });
    if (error) {
      setErrorMessage("We couldn't send the email just now. Please wait a minute and try again.");
      return;
    }
    setPasswordLinkSent(true);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setErrorMessage("Could not sign out. Please try again.");
      return;
    }
    setStage("signed-out");
  };

  if (stage === "ready" && role) {
    return <AdminWorkspace userEmail={userEmail} role={role} onSignOut={signOut} onRegenerateCodes={saveNewRecoveryCodes} />;
  }

  return (
    <main className="min-h-screen bg-background text-foreground px-5 py-12 md:py-20">
      {alarm && (
        <>
          <div aria-hidden="true" className="admin-alarm pointer-events-none fixed inset-0 z-50" />
          <img src="/police-chase.png" alt="" aria-hidden="true" className="admin-chase pointer-events-none fixed bottom-0 left-0 z-50 w-40 md:w-56" />
        </>
      )}
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back to ByteKenji</Link>
        <header className="mt-8 mb-10 flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck /></div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">ByteKenji</p>
            <h1 className="font-display text-3xl font-bold md:text-4xl">Admin workspace</h1>
          </div>
        </header>

        {errorMessage && <p role="alert" className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{errorMessage}</p>}

        {stage === "loading" || stage === "checking" ? (
          <section aria-live="polite" className="rounded-2xl border border-border bg-card p-8 text-muted-foreground">Checking secure access…</section>
        ) : null}

        {stage === "signed-out" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">Sign in to continue</h2>
            <p className="mt-2 text-sm text-muted-foreground">Only invited ByteKenji staff can sign in. Multi-factor authentication is required before admin tools open.</p>
            {!passwordMode ? (
              <>
                <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                  <label className="block text-sm font-medium" htmlFor="admin-email">Email</label>
                  <Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
                  <label className="block text-sm font-medium" htmlFor="admin-password">Password</label>
                  <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <Button type="submit" className="w-full" disabled={signingIn}>{signingIn ? "Signing in…" : "Sign in"} <ArrowRight className="ml-2 h-4 w-4" /></Button>
                </form>
                <p className="mt-4 text-xs text-muted-foreground">After your password, you'll be asked for the code from Google Authenticator.</p>
                <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setErrorMessage(""); setPasswordLinkSent(false); setPasswordMode(true); }}>Reset your password</button>
              </>
            ) : (
              <>
                <form onSubmit={sendPasswordLink} className="mt-6 space-y-4">
                  <p className="text-sm text-muted-foreground">Enter the email your administrator registered and we'll send a link to reset your password.</p>
                  <label className="block text-sm font-medium" htmlFor="password-email">Email</label>
                  <Input id="password-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
                  <Button type="submit" className="w-full">Send reset link</Button>
                </form>
                {passwordLinkSent && <p role="status" className="mt-4 text-sm text-primary">If this email is registered by the administrator, a reset link is on its way. Check your inbox and spam folder.</p>}
                <button type="button" className="mt-4 text-sm text-primary underline" onClick={() => { setErrorMessage(""); setPasswordMode(false); }}>Back to sign in</button>
              </>
            )}
          </section>
        )}

        {stage === "denied" && (
          <section className="rounded-2xl border border-border bg-card p-8">
            <h2 className="font-display text-xl font-semibold">This account has no staff access</h2>
            <p className="mt-2 text-sm text-muted-foreground">Ask a ByteKenji administrator to register your email in the admin workspace before sending your invitation.</p>
            <Button className="mt-6" variant="outline" onClick={signOut}>Sign out</Button>
          </section>
        )}

        {(stage === "enroll" || stage === "verify" || stage === "recovery") && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-center gap-3"><ShieldEllipsis className="h-6 w-6 text-primary" /><h2 className="font-display text-xl font-semibold">Secure your account</h2></div>
            {stage === "enroll" && (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Set up a time-based code in Google Authenticator or another TOTP app. You must verify a code before any staff tools are unlocked.</p>
                {qrCode ? <img className="mx-auto h-52 w-52 rounded-xl bg-white p-3" src={qrCode} alt="Scan this QR code with your authenticator app" /> : <Button onClick={beginTotpSetup}>Set up authenticator</Button>}
                {qrCode && <form onSubmit={verifyTotp} className="space-y-3">
                  <label htmlFor="setup-totp" className="block text-sm font-medium">Enter the six-digit code shown in your app</label>
                  <Input id="setup-totp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required value={totpCode} onChange={(event) => setTotpCode(event.target.value)} />
                  <Button type="submit" className="w-full">Verify and continue</Button>
                </form>}
              </div>
            )}
            {stage === "verify" && (
              <form onSubmit={verifyTotp} className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Enter the current code from your authenticator app to continue.</p>
                <Input aria-label="Authenticator code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} required value={totpCode} onChange={(event) => setTotpCode(event.target.value)} />
                <Button type="submit" className="w-full">Verify code</Button>
                <button type="button" className="text-sm text-primary underline" onClick={() => setStage("recovery")}>Use a recovery code instead</button>
              </form>
            )}
            {stage === "recovery" && (
              <form onSubmit={useRecoveryCode} className="mt-5 space-y-4">
                <p className="text-sm text-muted-foreground">Each recovery code works once and grants a short, fifteen-minute admin session. Store unused codes somewhere private.</p>
                <Input aria-label="Recovery code" autoComplete="off" required value={recoveryInput} onChange={(event) => setRecoveryInput(event.target.value)} />
                <Button type="submit" className="w-full">Use recovery code</Button>
                <button type="button" className="text-sm text-primary underline" onClick={() => setStage("verify")}>Back to authenticator code</button>
              </form>
            )}
          </section>
        )}

        {stage === "recovery-codes" && (
          <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">Save your recovery codes</h2>
            <p className="mt-2 text-sm text-muted-foreground">These ten codes are shown once and stored only as one-way hashes. Each is valid for one use. Save them before continuing.</p>
            <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl bg-background p-4 font-mono text-xs sm:grid-cols-2 sm:text-sm">
              {recoveryCodes.map((code) => <code key={code}>{code}</code>)}
            </div>
            <Button variant="outline" className="mt-4" onClick={() => navigator.clipboard.writeText(recoveryCodes.join("\n"))}>Copy recovery codes</Button>
            <label className="mt-5 flex items-start gap-3 text-sm">
              <input type="checkbox" checked={recoveryAccepted} onChange={(event) => setRecoveryAccepted(event.target.checked)} className="mt-1 accent-primary" />
              I have saved these recovery codes somewhere private.
            </label>
            <Button className="mt-5 w-full" disabled={!recoveryAccepted} onClick={() => setStage("ready")}>Continue to admin</Button>
          </section>
        )}

        {stage === "error" && <section className="rounded-2xl border border-destructive/40 bg-card p-6"><p>Admin security setup needs attention. Please try again or sign out and sign back in.</p><Button className="mt-4" variant="outline" onClick={signOut}>Sign out</Button></section>}
        <footer className="mt-10 flex items-center justify-between text-xs text-muted-foreground"><span>Private ByteKenji staff tools</span><Link to="/privacy-policy" className="underline">Privacy policy</Link></footer>
      </div>
    </main>
  );
};


export const Route = createFileRoute("/admin")({ component: Admin, head: () => ({ meta: [{ title: "Admin | ByteKenji" }, { name: "description", content: "Explore ByteKenji admin." }, { property: "og:title", content: "Admin | ByteKenji" }, { property: "og:description", content: "Explore ByteKenji admin." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }) });
