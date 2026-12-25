"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/components/audio";
import { Ribbons } from "@/components/brand";
import { Icon } from "@/components/Icon";
import { Sheet } from "@/components/Sheet";
import { StudioComposer } from "@/components/studio/StudioComposer";
import { StudioControls } from "@/components/studio/StudioControls";
import { StudioPlayer } from "@/components/studio/StudioPlayer";
import { useObjectUrls } from "@/components/studio/useStudioAudio";
import { useToast } from "@/components/toast";
import type { UsageView } from "@/components/UsageMeter";
import { VoiceCard } from "@/components/voice";
import { ViewAllVoices, useVoiceFilter, VoiceFilters } from "@/components/VoiceFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { Notice } from "@/components/ui/Notice";
import type { ClipDTO } from "@/lib/clips";
import { countWords } from "@/lib/format";
import { type StyleId } from "@/lib/plans";
import { randomSampleText } from "@/lib/script";
import { DRAFT_KEY, VOICE_KEY } from "@/lib/storage-keys";
import { track } from "@/lib/track";
import type { VoiceDTO } from "@/lib/voices";

type PlanView = {
  name: string;
  free: boolean;
  gttsWords: number;
  cloneWords: number;
  gttsCharsPerToken: number;
  cloneCharsPerToken: number;
  commercial: boolean;
  previews: boolean;
  previewWords: number;
};

type Language = { code: string; name: string; accents: { name: string; tld: string }[] };

/** The backend keeps the latest clip editable for 20 minutes. */
const EDIT_WINDOW_MS = 19 * 60_000;

const SPEEDS = {
  gtts: [
    { v: 1, label: "Normal" },
    { v: 0.75, label: "Slow" },
    { v: 1.25, label: "Fast" },
    { v: 1.5, label: "Faster" },
  ],
  preset: [
    { v: 1, label: "Normal" },
    { v: 0.95, label: "Relaxed" },
    { v: 0.75, label: "Slow" },
  ],
};

const voiceLabel = (v?: VoiceDTO) =>
  !v ? "voice" : v.kind === "gtts" ? (v.accent === "Default" ? `${v.language} (${v.accent})` : v.accent) : v.name;

export function StudioClient({
  voices: initialVoices,
  initialUsage,
  initialClip,
  initialVoice,
  plan,
  languages,
  defaultLanguage,
  defaultTld,
}: {
  languages: Language[];
  defaultLanguage: string;
  defaultTld: string;
  voices: VoiceDTO[];
  initialUsage: UsageView;
  initialClip: ClipDTO | null;
  initialVoice: string | null;
  plan: PlanView;
}) {
  const router = useRouter();
  const toast = useToast();
  const audio = useAudio();
  const { setClipBlob, setPreviewBlob } = useObjectUrls();
  const [voices, setVoices] = useState(initialVoices);
  const [text, setText] = useState("");
  const firstVoice =
    initialVoices.find((v) => v.slug === initialVoice && v.available) ??
    initialVoices.find((v) => v.kind === "gtts" && v.languageCode === defaultLanguage && v.tld === defaultTld) ??
    initialVoices.find((v) => v.available && v.kind === "gtts") ??
    initialVoices[0];
  const [voiceSlug, setVoiceSlug] = useState<string>(firstVoice?.slug ?? "");
  const [langCode, setLangCode] = useState<string>(firstVoice?.kind === "gtts" ? firstVoice.languageCode ?? defaultLanguage : defaultLanguage);
  const [accentTld, setAccentTld] = useState<string>(firstVoice?.kind === "gtts" ? firstVoice.tld ?? defaultTld : defaultTld);
  const [speed, setSpeed] = useState(1);
  const [style, setStyle] = useState<StyleId>("natural");
  const [usage, setUsage] = useState(initialUsage);
  const [clip, setClip] = useState<ClipDTO | null>(initialClip);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [notices, setNotices] = useState<string[]>([]);
  const [error, setError] = useState<{ text: string; upgrade?: boolean } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [justDone, setJustDone] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [editable, setEditable] = useState<{ engine: "gtts" | "clone"; until: number } | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const filter = useVoiceFilter(voices);

  // Restore saved draft and last voice.
  useEffect(() => {
    const d = localStorage.getItem(DRAFT_KEY);
    if (d) setText(d);
    const v = localStorage.getItem(VOICE_KEY);
    if (!initialVoice && v && initialVoices.some((x) => x.slug === v)) setVoiceSlug(v);
  }, [initialVoice, initialVoices]);

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(DRAFT_KEY, text), 250);
    return () => clearTimeout(t);
  }, [text]);

  // Clear Edit button cleanly when the backend's 20-minute edit window expires.
  useEffect(() => {
    if (!editable) return;
    const msLeft = editable.until - Date.now();
    if (msLeft <= 0) {
      setEditable(null);
      return;
    }
    const timer = setTimeout(() => setEditable(null), msLeft);
    return () => clearTimeout(timer);
  }, [editable]);

  const voice = voices.find((v) => v.slug === voiceSlug) ?? voices[0];
  const isClone = voice?.kind === "preset" || voice?.kind === "profile";

  // Keep the language and accent dropdowns in step with the selected standard voice.
  useEffect(() => {
    const v = voices.find((x) => x.slug === voiceSlug);
    if (v?.kind === "gtts") {
      setLangCode(v.languageCode ?? defaultLanguage);
      setAccentTld(v.tld ?? defaultTld);
    }
  }, [voiceSlug, voices, defaultLanguage, defaultTld]);

  const chars = text.trim().length;
  const words = countWords(text);
  const maxWords = isClone ? plan.cloneWords : plan.gttsWords;
  const unit = usage.unit ?? "tokens";
  const cost = chars ? Math.ceil(chars / (isClone ? plan.cloneCharsPerToken : plan.gttsCharsPerToken)) : 0;
  const over = cost > usage.left;
  const tooLong = words > maxWords;
  const speeds = SPEEDS[isClone ? "preset" : "gtts"];
  const selectedLanguage = languages.find((l) => l.code === langCode) ?? languages[0];
  const selectedAccent = selectedLanguage?.accents.find((a) => a.tld === accentTld) ?? selectedLanguage?.accents[0];
  const shownSpeed = speeds.some((s) => s.v === speed) ? speed : 1;

  const matching = useMemo(() => {
    if (!selectedLanguage) return voices;
    return voices.filter((v) => v.kind === "gtts" && v.languageCode === selectedLanguage.code);
  }, [voices, selectedLanguage]);

  const pickGttsVoice = (code: string, tld: string) => {
    const target =
      voices.find((v) => v.kind === "gtts" && v.languageCode === code && v.tld === tld) ??
      voices.find((v) => v.kind === "gtts" && v.languageCode === code) ??
      voices.find((v) => v.kind === "gtts");
    if (!target) return;
    setVoiceSlug(target.slug);
    localStorage.setItem(VOICE_KEY, target.slug);
    track("voice_selected", { voice: target.slug });
  };

  const changeLanguage = (code: string) => {
    const l = languages.find((x) => x.code === code);
    if (!l) return;
    const tld = l.accents.some((a) => a.tld === defaultTld) && l.code === defaultLanguage ? defaultTld : l.accents[0].tld;
    setLangCode(l.code);
    setAccentTld(tld);
    pickGttsVoice(l.code, tld);
  };

  const changeAccent = (tld: string) => {
    if (!selectedLanguage) return;
    setAccentTld(tld);
    pickGttsVoice(selectedLanguage.code, tld);
  };

  const selectVoice = (v: VoiceDTO) => {
    if (!v.available) {
      toast("That voice isn't available right now.", "info");
      return false;
    }
    setVoiceSlug(v.slug);
    localStorage.setItem(VOICE_KEY, v.slug);
    track("voice_selected", { voice: v.slug });
    return true;
  };

  const toggleFav = async (v: VoiceDTO) => {
    const next = !v.favourite;
    setVoices((list) => list.map((x) => (x.slug === v.slug ? { ...x, favourite: next } : x)));
    const res = await fetch(`/api/voices/${v.slug}/favourite`, { method: next ? "POST" : "DELETE" });
    if (!res.ok) {
      setVoices((list) => list.map((x) => (x.slug === v.slug ? { ...x, favourite: !next } : x)));
      toast("Couldn't update favourites. Try again.", "error");
    }
  };

  const trySample = () => {
    const s = randomSampleText(voice?.languageCode ?? defaultLanguage, text).replace(/\s*\[(long\s+)?pause\]\s*/gi, " ");
    setText(s);
    ta.current?.focus();
  };

  const generate = useCallback(async () => {
    if (busy || !voice) return;
    setError(null);
    setNotices([]);
    if (!chars) {
      setError({ text: "Type or paste a script first, or tap “Try sample text”." });
      ta.current?.focus();
      return;
    }
    track("generate_clicked", { voice: voice.slug, chars, speed: shownSpeed, style });
    audio.pause();
    setBusy(true);
    setElapsed(0);
    const started = performance.now();
    const timer = setInterval(() => setElapsed((performance.now() - started) / 1000), 100);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice: voice.slug, text, speed: shownSpeed, style: isClone ? style : "natural" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({ text: data.error ?? "Something went wrong. Please try again.", upgrade: !!data.upgrade });
        track("error_shown", { where: "generate", status: res.status });
        return;
      }
      if (data.clip.inline) {
        const bytes = Uint8Array.from(atob(data.clip.inline.data), (c) => c.charCodeAt(0));
        const url = setClipBlob(new Blob([bytes], { type: data.clip.inline.type }));
        data.clip = {
          ...data.clip,
          inline: undefined,
          streamUrl: url,
          downloads: data.clip.downloads.map((d: ClipDTO["downloads"][number]) => ({ ...d, url })),
        };
      }
      setClip(data.clip);
      setEditable({ engine: isClone ? "clone" : "gtts", until: Date.now() + EDIT_WINDOW_MS });
      setUsage(data.usage);
      setNotices(data.notices ?? []);
      setJustDone(true);
      setTimeout(() => setJustDone(false), 2200);
      audio.play(`clip:${data.clip.id}`, data.clip.streamUrl);
      router.refresh();
    } catch {
      setError({ text: "You seem to be offline. Check your connection and try again." });
      track("error_shown", { where: "generate", status: 0 });
    } finally {
      clearInterval(timer);
      setBusy(false);
    }
  }, [busy, voice, chars, text, shownSpeed, style, isClone, audio, router, setClipBlob]);

  const preview = async () => {
    if (previewing || !voice || isClone) return;
    if (words < plan.previewWords) {
      toast(`Previews need at least ${plan.previewWords} words. Add a little more to your script.`, "info");
      return;
    }
    setError(null);
    setPreviewing(true);
    audio.pause();
    try {
      const res = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voice: voice.slug, text }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError({ text: data.error ?? "The preview didn't work. Please try again." });
        return;
      }
      const secs = res.headers.get("x-preview-seconds");
      const url = setPreviewBlob(await res.blob());
      audio.play(`preview:${url}`, url);
      toast(`Playing a free preview${secs ? ` (first ${secs} seconds)` : ""}. Generate to get the full clip.`, "info");
      track("preview_played", { voice: voice.slug });
    } catch {
      setError({ text: "You seem to be offline. Check your connection and try again." });
    } finally {
      setPreviewing(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        generate();
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === " " && clip && !["TEXTAREA", "INPUT", "BUTTON", "SELECT"].includes(tag) && !(e.target as HTMLElement).isContentEditable) {
        e.preventDefault();
        audio.toggle(`clip:${clip.id}`, clip.streamUrl);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [generate, clip, audio]);

  const clipId = clip ? `clip:${clip.id}` : "";
  const clipPlaying = !!clip && audio.id === clipId && audio.playing;
  const clipProgress = clip && audio.id === clipId && audio.duration ? audio.time / audio.duration : 0;
  const expectSecs = 1.2 + chars / 450;
  const fill = busy ? Math.min(0.94, 1 - Math.exp(-elapsed / expectSecs)) : 0;
  const canGenerate = !!voice?.available && !tooLong && usage.left > 0;
  const genTitle = busy
    ? `Generating… ${elapsed.toFixed(1)}s`
    : usage.left <= 0
      ? `No ${unit} left`
      : tooLong
        ? `Up to ${maxWords} words at a time`
        : "Generate audio (Ctrl + Enter)";
  const rail = matching.slice(0, 4);

  return (
    <div className="studio2">
      <section className="studio2-head rise">
        <Ribbons />
        <h1 className="display h1">Create lifelike speech</h1>
        <p className="muted mt-1.5 max-w-[460px]">Paste your script, choose a voice and generate audio.</p>
      </section>

      <section className="card composer rise" style={{ ["--d" as string]: 1 } as React.CSSProperties}>
        <StudioComposer
          text={text}
          setText={setText}
          textareaRef={ta}
          chars={chars}
          words={words}
          maxWords={maxWords}
          cost={cost}
          over={over}
          tooLong={tooLong}
          unit={unit}
          speed={shownSpeed}
          isClone={isClone}
          previews={plan.previews}
          previewWords={plan.previewWords}
          previewing={previewing}
          onTrySample={trySample}
          onPreview={preview}
        />

        <StudioControls
          isClone={isClone}
          languages={languages}
          selectedLanguage={selectedLanguage}
          selectedAccentTld={selectedAccent?.tld ?? ""}
          speeds={speeds}
          shownSpeed={shownSpeed}
          style={style}
          voiceName={voiceLabel(voice)}
          busy={busy}
          elapsed={elapsed}
          chars={chars}
          canGenerate={canGenerate}
          justDone={justDone}
          fill={fill}
          genTitle={genTitle}
          onChangeLanguage={changeLanguage}
          onChangeAccent={changeAccent}
          onChangeSpeed={setSpeed}
          onChangeStyle={setStyle}
          onOpenSheet={() => setSheet(true)}
          onGenerate={generate}
        />

        <StudioPlayer
          clip={clip}
          clipId={clipId}
          clipPlaying={clipPlaying}
          clipProgress={clipProgress}
          currentTime={audio.id === clipId ? audio.time : 0}
          editableEngine={editable?.engine ?? null}
          onToggle={() => clip && audio.toggle(clipId, clip.streamUrl)}
          onSeek={(f) => clip && audio.seek(clipId, clip.streamUrl, f)}
        />

        {notices.map((n) => (
          <Notice key={n} tone="info">
            {n}
          </Notice>
        ))}
        {error && (
          <Notice tone="danger">
            {error.text}{" "}
            {error.upgrade && (
              <Link href="/plans" className="link" onClick={() => track("upgrade_click", { from: "limit" })}>
                Upgrade
              </Link>
            )}
          </Notice>
        )}
      </section>

      <div className="gen-dock2">
        <button
          type="button"
          className={`btn btn-primary btn-block gen-btn ${busy ? "is-busy" : ""}`}
          onClick={generate}
          disabled={(!busy && !canGenerate) || undefined}
          aria-busy={busy}
        >
          {busy && <span className="gen-fill" style={{ transform: `scaleX(${fill})` }} />}
          <span>{busy ? `Generating… ${elapsed.toFixed(1)}s` : usage.left <= 0 ? `No ${unit} left` : tooLong ? `Up to ${maxWords} words at a time` : `Generate with ${voiceLabel(voice)}`}</span>
        </button>
      </div>

      <section className="rise flex flex-col gap-3.5" style={{ ["--d" as string]: 2 } as React.CSSProperties}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">
            {selectedLanguage ? `${selectedLanguage.name} voices` : "Voices"}
            <span className="dim font-normal"> · {matching.length}</span>
          </h2>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setSheet(true)}>
            <Icon name="filter" size={16} /> Browse all {voices.length}
          </button>
        </div>
        <div className="voice-grid voice-rail" role="listbox" aria-label="Voices">
          {rail.map((v) => (
            <VoiceCard key={v.slug} v={v} selected={v.slug === voiceSlug} onSelect={() => selectVoice(v)} onFavourite={() => toggleFav(v)} />
          ))}
          {rail.length === 0 && (
            <EmptyState
              className="col-span-full p-6"
              title="No voices returned by the API right now"
              description="Please check back shortly."
            />
          )}
        </div>
        {matching.length > rail.length && (
          <div className="flex justify-center">
            <button type="button" className="btn btn-ghost" onClick={() => setSheet(true)}>
              View all voices ({matching.length})
            </button>
          </div>
        )}
      </section>

      <p className="dim text-xs leading-relaxed">
        {usage.left.toLocaleString()} {unit} left{over && chars ? " — this script may need more" : ""} · You confirm you may use this script.{" "}
        {plan.commercial ? "Commercial use included." : "Free-plan audio is for non-commercial use."}{" "}
        <Link href="/licence" className="link text-xs">
          Licence
        </Link>
        <span className="hidden lg:inline">
          {" "}
          · <span className="kbd">Ctrl</span> <span className="kbd">Enter</span> generates
        </span>
      </p>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Choose a voice">
        <div className="flex flex-col gap-3.5">
          <VoiceFilters f={filter} />
          <div className="voice-grid">
            {filter.visible.map((v) => (
              <VoiceCard
                key={v.slug}
                v={v}
                selected={v.slug === voiceSlug}
                onSelect={() => {
                  if (selectVoice(v)) setSheet(false);
                }}
                onFavourite={() => toggleFav(v)}
              />
            ))}
            {filter.list.length === 0 && (
              <EmptyState
                className="col-span-full p-6"
                title="No voices match your search"
                action={
                  <button type="button" className="link" onClick={filter.reset}>
                    Clear search and favourites
                  </button>
                }
              />
            )}
          </div>
          <ViewAllVoices f={filter} />
        </div>
      </Sheet>
    </div>
  );
}
