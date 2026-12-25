"use client";

import { useMemo, useState } from "react";
import { useAudio } from "@/components/audio";
import { PlayButton, voiceSubtitle, voiceTitle } from "@/components/voice";
import { Waveform } from "@/components/Waveform";
import { track } from "@/lib/track";
import type { VoiceDTO } from "@/lib/voices";

function demoPeaks(seed: string) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return Array.from({ length: 72 }, (_, k) => {
    const v = Math.abs(Math.sin(k * 0.37 + h) * Math.cos(k * 0.11 + h / 7));
    return 0.2 + v * 0.8;
  });
}

export function HeroDemo({ voices }: { voices: VoiceDTO[] }) {
  const featured = useMemo(() => voices.filter((v) => v.available).slice(0, 4), [voices]);
  const [i, setI] = useState(0);
  const v = featured[i];
  const a = useAudio();
  if (!v) return null;
  const id = `demo:${v.slug}`;
  const mine = a.id === id;
  const progress = mine && a.duration ? a.time / a.duration : 0;
  const words = v.sampleLine.split(/\s+/);
  const now = Math.min(words.length - 1, Math.floor(progress * words.length));
  const peaks = demoPeaks(v.slug);

  return (
    <div className="card demo rise" style={{ ["--d" as string]: 3 } as React.CSSProperties}>
      <div className="flex items-center justify-between gap-2.5">
        <div className="chips" role="group" aria-label="Choose a sample voice">
          {featured.map((f, k) => (
            <button
              key={f.slug}
              type="button"
              className={`chip chip-sm ${k === i ? "is-on" : ""}`}
              aria-pressed={k === i}
              onClick={() => {
                setI(k);
                a.play(`demo:${f.slug}`, f.sampleUrl);
                track("hero_demo_played", { voice: f.slug });
              }}
            >
              {voiceTitle(f)}
            </button>
          ))}
        </div>
      </div>
      <p className="demo-line" aria-live="off">
        “
        {words.map((w, k) => (
          <span key={`${v.slug}-${k}`} className={mine && k < now ? "is-said" : mine && k === now && a.playing ? "is-now" : undefined}>
            {w}{" "}
          </span>
        ))}
        ”
      </p>
      <div className="flex items-center gap-3.5">
        <PlayButton id={id} src={v.sampleUrl} label={`${voiceTitle(v)} demo`} size="lg" onPlay={() => track("hero_demo_played", { voice: v.slug })} />
        <div className="min-w-0 flex-1">
          <Waveform
            peaks={peaks}
            progress={progress}
            playing={mine && a.playing}
            height={48}
            bars={56}
            gradient
            drawKey={v.slug}
            onSeek={(f) => a.seek(id, v.sampleUrl, f)}
            label="Seek in demo"
          />
        </div>
      </div>
      <div className="flex justify-between text-[13px] text-muted">
        <span>
          {voiceTitle(v)} · {voiceSubtitle(v) || v.language}
        </span>
        {v.demo && <span className="badge">Demo engine</span>}
      </div>
    </div>
  );
}
