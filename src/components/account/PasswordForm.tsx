"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { requestJson } from "@/lib/http";

export function PasswordForm() {
  const toast = useToast();
  const [pw, setPw] = useState({ current: "", next: "" });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast("Use at least 8 characters for your new password.", "error");
    setBusy(true);
    const r = await requestJson("/api/account/password", { method: "POST", body: pw });
    setBusy(false);
    if (!r.ok) return toast(r.error, "error");
    setPw({ current: "", next: "" });
    toast("Password changed.", "ok");
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mt-1.5 flex max-w-[420px] flex-col gap-3">
      <h3 className="text-sm font-semibold">Change password</h3>
      <input
        className="input"
        type="password"
        autoComplete="current-password"
        placeholder="Current password"
        aria-label="Current password"
        value={pw.current}
        onChange={(e) => setPw((prev) => ({ ...prev, current: e.target.value }))}
      />
      <input
        className="input"
        type="password"
        autoComplete="new-password"
        placeholder="New password (8+ characters)"
        aria-label="New password"
        value={pw.next}
        onChange={(e) => setPw((prev) => ({ ...prev, next: e.target.value }))}
      />
      <button type="submit" className="btn btn-ghost self-start" disabled={busy || !pw.current || !pw.next}>
        {busy ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
