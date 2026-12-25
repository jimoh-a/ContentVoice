"use client";

import { Spinner } from "@/components/ui/Spinner";

export function VerifyCodeForm({
  code,
  setCode,
  busy,
  cooldown,
  onSubmit,
  onResend,
  onChangeEmail,
}: {
  code: string;
  setCode: (v: string) => void;
  busy: boolean;
  cooldown: number;
  onSubmit: (e: React.FormEvent) => void;
  onResend: () => void;
  onChangeEmail: () => void;
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="rise flex flex-col gap-4">
      <div className="field">
        <label className="label" htmlFor="verification-code">
          Verification code
        </label>
        <input
          id="verification-code"
          className="input text-center text-2xl font-semibold tracking-[0.35em] tabular-nums"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={6}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        />
      </div>
      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy || code.length !== 6}>
        {busy ? <Spinner /> : "Verify email"}
      </button>
      <p className="text-center text-sm text-muted">
        No code? Check spam, or{" "}
        <button type="button" className="link" onClick={onResend} disabled={busy || cooldown > 0}>
          {cooldown > 0 ? `send a new code in ${cooldown}s` : "send a new code"}
        </button>
        .
      </p>
      <button type="button" className="link self-center text-sm" onClick={onChangeEmail}>
        Use a different email
      </button>
    </form>
  );
}
