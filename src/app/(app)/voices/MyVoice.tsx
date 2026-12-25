"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useToast } from "@/components/toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { VoiceProfile, VoiceProfileState } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { VOICE_KEY } from "@/lib/storage-keys";

const SCRIPT =
  "Good morning. My name is on this recording because I want ContentVoice to learn how I speak. I read clearly, at my normal pace, in a quiet room.";
const MAX_SECS = 30;

const STATUS: Record<string, { label: string; tone: string; text: string }> = {
  ready: {
    label: "Ready",
    tone: "badge-accent",
    text: "Your voice is ready. Pick it in the studio or from the library.",
  },
  processing: {
    label: "Preparing",
    tone: "",
    text: "We're preparing your voice. This usually takes a minute.",
  },
  failed: {
    label: "Try again",
    tone: "",
    text: "That recording didn't work. Record again in a quiet room.",
  },
  missing: {
    label: "Upgrade account",
    tone: "",
    text: "Record about 20 seconds of yourself reading the line below, or upload a recording.",
  },
  unknown: {
    label: "Unknown",
    tone: "",
    text: "We couldn't check your voice right now. You can still upload a recording.",
  },
};

/** Records (or uploads) a short sample so the backend can build the user's own voice profile. */
export function MyVoice({
  state: initial,
  enabled,
}: {
  state: VoiceProfileState;
  enabled: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState(initial);
  const [name, setName] = useState("");
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [take, setTake] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<VoiceProfile | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const previewUrl = useRef<string>("");

  useEffect(() => {
    setState(initial);
  }, [initial]);

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  useEffect(() => {
    if (recording && secs >= MAX_SECS) rec.current?.stop();
  }, [recording, secs]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const parts: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && parts.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const blob = new Blob(parts, { type: r.mimeType || "audio/webm" });
        if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = URL.createObjectURL(blob);
        setTake(blob);
      };
      rec.current = r;
      setTake(null);
      setSecs(0);
      r.start();
      setRecording(true);
    } catch {
      toast(
        "We couldn't use your microphone. Allow access in the browser, or upload a recording instead.",
        "error",
      );
    }
  };

  const upload = async (blob: Blob, filename: string) => {
    setBusy(true);
    try {
      const form = new FormData();
      form.append("voice_sample", blob, filename);
      const q = name.trim()
        ? `?${new URLSearchParams({ name: name.trim() })}`
        : "";
      const res = await fetch(`/api/voice-profile${q}`, {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        return toast(data.error ?? "Upload failed. Please try again.", "error");
      setState((prev) => ({
        status: data.status ?? prev.status,
        engine: data.engine ?? prev.engine,
        profiles: Array.isArray(data.profiles) ? data.profiles : prev.profiles,
      }));
      setTake(null);
      setName("");
      toast("Got it — your voice sample was uploaded.", "ok");
      router.refresh();
    } catch {
      toast(
        "You seem to be offline. Check your connection and try again.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = async (p: VoiceProfile) => {
    setDeleting(p.id);
    try {
      const res = await fetch(`/api/voice-profile?id=${p.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        return toast(
          data.error ?? "Couldn't delete that voice sample. Please try again.",
          "error",
        );
      setState((prev) => ({
        status: data.status ?? prev.status,
        engine: data.engine ?? prev.engine,
        profiles: Array.isArray(data.profiles)
          ? data.profiles
          : prev.profiles.filter((x) => x.id !== p.id),
      }));
      toast("Voice sample deleted.", "ok");
      router.refresh();
    } catch {
      toast(
        "You seem to be offline. Check your connection and try again.",
        "error",
      );
    } finally {
      setDeleting(null);
      setPendingDelete(null);
    }
  };

  const s = STATUS[state.status] ?? STATUS.unknown;
  const ext = take?.type.includes("ogg")
    ? "ogg"
    : take?.type.includes("mp4")
      ? "m4a"
      : "webm";

  return (
    <section
      id="my-voice"
      className="card rise flex scroll-mt-[90px] flex-col gap-3.5 p-[22px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="gen-circle m-0 h-11 w-11 basis-11">
            <Icon name="mic" size={20} />
          </span>
          <div>
            <h2 className="text-[17px] font-bold">My voice</h2>
            <p className="text-sm text-muted">
              {enabled
                ? s.text
                : "Using your own recorded voice is available on paid plans."}
            </p>
          </div>
        </div>
        <span className={`badge ${s.tone}`}>{s.label}</span>
      </div>

      {enabled && (
        <>
          <blockquote className="notice m-0 text-[15px] leading-relaxed">
            “{SCRIPT}”
          </blockquote>
          <label className="field max-w-[360px]">
            <span className="label">Name this voice (optional)</span>
            <input
              className="input"
              maxLength={80}
              placeholder="e.g. My narration voice"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {recording ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => rec.current?.stop()}
              >
                <Icon name="pause" size={16} /> Stop · {secs}s / {MAX_SECS}s
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={start}
                disabled={busy}
              >
                <Icon name="mic" size={16} />{" "}
                {take
                  ? "Record again"
                  : state.status === "ready"
                    ? "Record a new sample"
                    : "Start recording"}
              </button>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => fileRef.current?.click()}
              disabled={busy || recording}
            >
              <Icon name="download" size={16} className="rotate-180" /> Upload a
              file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) upload(f, f.name);
              }}
            />
          </div>
          {take && !recording && (
            <div className="flex flex-wrap items-center gap-2.5">
              <audio
                controls
                src={previewUrl.current}
                className="h-9 max-w-full"
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => upload(take, `my-voice.${ext}`)}
                disabled={busy || secs < 5}
              >
                {busy ? "Uploading…" : "Use this recording"}
              </button>
              {secs < 5 && (
                <span className="dim text-[13px]">
                  Record at least 5 seconds.
                </span>
              )}
            </div>
          )}
        </>
      )}

      {state.profiles.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Your voice samples</h3>
          {state.profiles.map((p) => {
            const ps = STATUS[p.status] ?? STATUS.unknown;
            return (
              <div
                key={p.id}
                className="notice m-0 flex flex-wrap items-center gap-2.5"
              >
                <Icon name="mic" size={16} />
                <span className="min-w-[140px] flex-1">
                  {p.name}
                  <span className="dim text-xs">
                    {" "}
                    · {ps.label}
                    {p.createdAt ? ` · ${formatDate(p.createdAt)}` : ""}
                  </span>
                </span>
                {p.status === "ready" && (
                  <Link
                    className="btn btn-ghost btn-sm"
                    href={`/studio?voice=profile-${p.id}`}
                    onClick={() =>
                      localStorage.setItem(VOICE_KEY, `profile-${p.id}`)
                    }
                  >
                    Use in studio
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => setPendingDelete(p)}
                  disabled={deleting !== null}
                >
                  {deleting === p.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <p className="dim text-xs">
        Only record your own voice, or a voice you have written permission to
        use.
      </p>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete ? `Delete "${pendingDelete.name}"?` : ""}
        description="Clips you already made will keep their audio, but you won't be able to generate new clips with this voice."
        confirmLabel="Delete sample"
        danger
        busy={deleting !== null}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && remove(pendingDelete)}
      />
    </section>
  );
}
