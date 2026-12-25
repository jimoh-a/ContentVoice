"use client";

import { useEffect } from "react";
import { Icon } from "@/components/Icon";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Accessible confirmation modal replacing blocking browser window.confirm() calls. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="scrim" onClick={() => !busy && onCancel()} aria-hidden="true" />
      <div className="relative z-[71] w-full max-w-[420px] rounded-[22px] border border-line bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 id="confirm-title" className="text-[17px] font-bold text-ink">
            {title}
          </h3>
          <button type="button" className="icon-btn -mr-2 -mt-2 h-8 w-8" aria-label="Close" onClick={onCancel} disabled={busy}>
            <Icon name="close" size={16} />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${danger ? "bg-danger text-on-accent hover:opacity-90" : "btn-primary"}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
