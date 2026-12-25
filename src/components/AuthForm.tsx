"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { track } from "@/lib/track";
import { Brand } from "./AppShell";
import { AuthVisual } from "./auth/AuthVisual";
import { VerifyCodeForm } from "./auth/VerifyCodeForm";
import { Icon } from "./Icon";
import { Footer, MarketingNav } from "./marketing";
import { ThemeToggle } from "./theme";
import { useToast } from "./toast";

type Mode = "login" | "signup";

function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/studio";
}

export function AuthForm({ mode, promo }: { mode: Mode; promo: { slug: string; label: string } | null }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"));
  const toast = useToast();
  const [step, setStep] = useState<"credentials" | "verify">("credentials");
  const [email, setEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const fail = (text: string, action?: { label: string; href: string }) => {
    toast(text, "error", action);
    setShake((s) => s + 1);
  };

  const done = () => {
    track(mode === "signup" ? "sign_up" : "sign_in", { method: "email" });
    router.push(next);
    router.refresh();
  };

  const post = async (url: string, body: unknown) => {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  };

  const showVerify = (address: string, message: string) => {
    setPendingEmail(address);
    setCode("");
    setCooldown(0);
    setStep("verify");
    toast(message, "info");
  };

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return fail("Enter an email like name@example.com.");
    if (mode === "signup" && password.length < 8) return fail("Use at least 8 characters for your password.");
    if (!password) return fail("Enter your password.");
    setBusy(true);
    const r = await post(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", mode === "signup" ? { email, password, name } : { email, password });
    setBusy(false);

    if (r.data.verification_required || r.data.verify_required) {
      const address = String(r.data.email ?? email.trim().toLowerCase());
      return showVerify(address, r.data.message ?? r.data.error ?? `We sent a 6-digit verification code to ${address}.`);
    }
    if (!r.ok) {
      return fail(r.data.error ?? "Something went wrong. Try again.", r.data.action === "login" ? { label: "Log in", href: "/login" } : undefined);
    }
    done();
  };

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim();
    if (!/^\d{6}$/.test(clean)) return fail("Enter the 6-digit code from the email.");
    setBusy(true);
    const v = await post("/api/auth/verify", { email: pendingEmail, code: clean });
    if (!v.ok) {
      setBusy(false);
      return fail(v.data.error ?? "That code didn't work. Check the email or send a new code.");
    }
    const login = await post("/api/auth/login", { email: pendingEmail, password });
    setBusy(false);
    if (!login.ok) {
      toast(login.data.error ?? "Email verified. Please log in.", "error", { label: "Log in", href: "/login" });
      return;
    }
    done();
  };

  const resend = async () => {
    if (busy || cooldown > 0) return;
    setBusy(true);
    const r = await post("/api/auth/resend", { email: pendingEmail });
    setBusy(false);
    if (!r.ok) return toast(r.data.error ?? "We couldn't resend the code. Try again.", "error");
    setCooldown(30);
    toast(`A new code is on its way to ${pendingEmail}.`, "ok");
  };

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : /[A-Z]/.test(password) && /\d/.test(password) && password.length >= 10 ? 3 : 2;
  const verifying = step === "verify";

  return (
    <>
      <MarketingNav signedIn={false} />
      <div className="auth">
        <section className="auth-form">
          <div className="flex items-center justify-between">
            <Brand />
            <ThemeToggle />
          </div>
          <div className="rise mt-3 flex flex-col gap-2">
            <h1 className="display text-[34px]">
              {verifying ? "Check your email" : mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-muted">
              {verifying ? (
                <>
                  We sent a 6-digit code to <b className="text-ink">{pendingEmail}</b>. Enter it below to verify your email and sign in.
                </>
              ) : mode === "signup" ? (
                "Start free. Anything you typed in the studio is kept."
              ) : (
                "Log in to pick up where you left off."
              )}
            </p>
          </div>

          <div key={shake} className={shake ? "shake" : undefined}>
            {verifying ? (
              <VerifyCodeForm
                code={code}
                setCode={setCode}
                busy={busy}
                cooldown={cooldown}
                onSubmit={submitCode}
                onResend={resend}
                onChangeEmail={() => {
                  setStep("credentials");
                  setCode("");
                }}
              />
            ) : (
              <form onSubmit={submitEmail} noValidate className="rise flex flex-col gap-4">
                {mode === "signup" && (
                  <div className="field">
                    <label className="label" htmlFor="name">
                      Your name
                    </label>
                    <input id="name" className="input" autoComplete="name" placeholder="Ada Okafor" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
                  </div>
                )}
                <div className="field">
                  <label className="label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    className="input"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <div className="flex justify-between">
                    <label className="label" htmlFor="password">
                      Password
                    </label>
                    {mode === "login" && (
                      <Link href="/reset" className="link text-[13px]">
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      className="input pr-[52px]"
                      type={showPw ? "text" : "password"}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-btn absolute right-[5px] top-[5px]"
                      aria-label={showPw ? "Hide password" : "Show password"}
                      onClick={() => setShowPw(!showPw)}
                    >
                      <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
                    </button>
                  </div>
                  {mode === "signup" && password && (
                    <div className="flex items-center gap-1.5" aria-live="polite">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`h-1 flex-1 rounded transition-colors ${
                            strength >= n ? (strength === 1 ? "bg-danger" : strength === 2 ? "bg-accent" : "bg-ok") : "bg-line"
                          }`}
                        />
                      ))}
                      <span className="dim min-w-[54px] text-right text-xs">{["", "Too short", "Good", "Strong"][strength]}</span>
                    </div>
                  )}
                </div>
                <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
                  {busy ? <Spinner /> : mode === "signup" ? "Create free account" : "Log in"}
                </button>
              </form>
            )}
          </div>

          {!verifying && (
            <>
              <div className="or">or</div>
              <p className="text-center text-sm text-muted">
                {mode === "signup" ? "Already have an account? " : "New to ContentVoice? "}
                <Link className="link" href={`/${mode === "signup" ? "login" : "signup"}${next !== "/studio" ? `?next=${encodeURIComponent(next)}` : ""}`}>
                  {mode === "signup" ? "Log in" : "Create a free account"}
                </Link>
              </p>
              <p className="dim text-center text-xs">
                By continuing you agree to the{" "}
                <Link className="link text-xs" href="/licence">
                  licence and terms
                </Link>
                .
              </p>
            </>
          )}
        </section>
        <AuthVisual promo={promo} />
      </div>
      <Footer />
    </>
  );
}
