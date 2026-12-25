"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { requestJson } from "@/lib/http";

export function ApiKeySection() {
  const toast = useToast();
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmMode, setConfirmMode] = useState<"POST" | "DELETE" | null>(null);

  const runAction = async (method: "POST" | "DELETE") => {
    setBusy(true);
    const r = await requestJson<{ key?: string }>("/api/account/api-key", { method });
    setBusy(false);
    setConfirmMode(null);
    if (!r.ok) return toast(r.error, "error");
    if (method === "POST" && r.data.key) {
      setApiKey(r.data.key);
      toast("New API key created. Copy it somewhere safe.", "ok");
    } else if (method === "DELETE") {
      setApiKey(null);
      toast("API key turned off.", "ok");
    }
  };

  return (
    <section className="card rise flex flex-col gap-3 p-6" style={{ ["--d" as string]: 4 } as React.CSSProperties}>
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Icon name="code" size={18} /> Developer API
      </h2>
      <p className="text-sm text-muted">
        Use an API key to generate speech from your own apps. It uses the same tokens as the studio. We only show a key once, so copy it somewhere safe.
      </p>
      {apiKey && (
        <div className="notice notice-ok flex-wrap items-center gap-2.5">
          <code className="flex-1 break-all text-[13px]">{apiKey}</code>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => navigator.clipboard.writeText(apiKey).then(() => toast("Key copied.", "ok"))}
          >
            <Icon name="copy" size={15} /> Copy
          </button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setConfirmMode("POST")}>
          Make a new key
        </button>
        <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => setConfirmMode("DELETE")}>
          Turn off my key
        </button>
      </div>

      <ConfirmDialog
        open={confirmMode !== null}
        title={confirmMode === "POST" ? "Make a new API key?" : "Turn off your API key?"}
        description={
          confirmMode === "POST"
            ? "Your previous key will stop working immediately. You'll only see the new key once."
            : "Any apps or scripts currently using this key will stop working."
        }
        confirmLabel={confirmMode === "POST" ? "Create new key" : "Turn off key"}
        danger={confirmMode === "DELETE"}
        busy={busy}
        onCancel={() => setConfirmMode(null)}
        onConfirm={() => confirmMode && runAction(confirmMode)}
      />
    </section>
  );
}
