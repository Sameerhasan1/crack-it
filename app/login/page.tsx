"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { getBrowserClient } from "@/app/lib/browser-client";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "signup" | "forgot";

export default function LoginPage() {
  const supabase = getBrowserClient();
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${location.origin}/auth/callback`,
        });
        if (error) throw error;
        setSuccess("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${location.origin}/auth/callback` },
        });
        if (error) throw error;
        setSuccess("Account created! Check your email to confirm, then log in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "DM Sans, sans-serif", padding: 20 }}>
      <div style={{ position: "fixed", top: "30%", left: "50%", transform: "translate(-50%, -50%)", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,111,255,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: 400, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px",
            fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 22, color: "#000",
          }}>C</div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 26, letterSpacing: -0.5, margin: 0 }}>
            crack<span style={{ color: "var(--accent)" }}>_it</span>
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 6 }}>AI Interview Copilot</p>
        </div>

        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "28px 28px 24px" }}>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 17, marginBottom: 20, color: "var(--text)" }}>
            {mode === "login" && "Welcome back"}
            {mode === "signup" && "Create account"}
            {mode === "forgot" && "Reset password"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 6, fontWeight: 500 }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com"
                style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px", fontFamily: "DM Sans, sans-serif", fontSize: 13.5, color: "var(--text)", outline: "none" }}
              />
            </div>

            {mode !== "forgot" && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "var(--muted)", display: "block", marginBottom: 6, fontWeight: 500 }}>Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder={mode === "signup" ? "Min 6 characters" : "••••••••"} minLength={6}
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "10px 14px", fontFamily: "DM Sans, sans-serif", fontSize: 13.5, color: "var(--text)", outline: "none" }}
                />
              </div>
            )}

            {mode === "login" && (
              <div style={{ textAlign: "right", marginTop: -12, marginBottom: 18 }}>
                <button type="button" onClick={() => { setMode("forgot"); setError(""); setSuccess(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 12 }}>
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <div style={{ background: "rgba(255,91,107,0.1)", border: "1px solid rgba(255,91,107,0.3)", borderRadius: 8, padding: "9px 12px", marginBottom: 14, fontSize: 12.5, color: "var(--danger)", lineHeight: 1.5 }}>
                <i className="ti ti-alert-circle" style={{ marginRight: 6 }} />{error}
              </div>
            )}
            {success && (
              <div style={{ background: "rgba(78,255,160,0.1)", border: "1px solid rgba(78,255,160,0.3)", borderRadius: 8, padding: "9px 12px", marginBottom: 14, fontSize: 12.5, color: "var(--accent2)", lineHeight: 1.5 }}>
                <i className="ti ti-circle-check" style={{ marginRight: 6 }} />{success}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "11px",
              background: loading ? "rgba(124,111,255,0.5)" : "var(--accent)",
              border: "none", borderRadius: 10, fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14,
              color: "#fff", cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              {loading && <i className="ti ti-loader-2" style={{ animation: "spin 1s linear infinite" }} />}
              {mode === "login" && (loading ? "Signing in…" : "Sign in")}
              {mode === "signup" && (loading ? "Creating account…" : "Create account")}
              {mode === "forgot" && (loading ? "Sending…" : "Send reset link")}
            </button>
          </form>
        </div>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "var(--muted)" }}>
          {mode === "login" && (
            <>No account? <button onClick={() => { setMode("signup"); setError(""); setSuccess(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", fontWeight: 600, fontSize: 13 }}>Sign up</button></>
          )}
          {mode === "signup" && (
            <>Already have an account? <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", fontWeight: 600, fontSize: 13 }}>Sign in</button></>
          )}
          {mode === "forgot" && (
            <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent)", fontWeight: 600, fontSize: 13 }}>← Back to sign in</button>
          )}
        </div>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
