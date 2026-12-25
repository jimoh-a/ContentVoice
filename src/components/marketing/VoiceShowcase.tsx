"use client";

import { useState } from "react";
import { useAudio } from "@/components/audio";
import { Icon } from "@/components/Icon";
import { Eq, PlayButton, voiceSubtitle, voiceTitle } from "@/components/voice";
import { track } from "@/lib/track";
import type { VoiceDTO } from "@/lib/voices";

export function VoiceShowcase({ voices }: { voices: VoiceDTO[] }) {
  const a = useAudio();
  const [expanded, setExpanded] = useState(false);
  const list = expanded ? voices : voices.slice(0, 4);

  return (
    <>
      <div className="grid-3">
        {list.map((v, k) => {
          const live = a.id === `sample:${v.slug}` && a.playing;
          return (
            <div key={v.slug} className="voice rise cursor-default" style={{ ["--d" as string]: Math.min(k, 8) } as React.CSSProperties}>
              <div className="voice-head">
                <div>
                  <div className="voice-name">
                    {voiceTitle(v)}
                    {v.premium && (
                      <span className="badge badge-accent">
                        <Icon name="sparkle" size={11} />
                        Pro
                      </span>
                    )}
                  </div>
                  <div className="voice-meta">{voiceSubtitle(v) || v.language || "Voice preset"}</div>
                </div>
                <PlayButton
                  id={`sample:${v.slug}`}
                  src={v.sampleUrl}
                  label={`${voiceTitle(v)} sample`}
                  onPlay={() => track("preview_played", { voice: v.slug, from: "landing" })}
                />
              </div>
              <Eq live={live} />
              <div className="voice-tags">
                {v.tags.slice(0, 3).map((t) => (
                  <span key={t} className="badge">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {voices.length > 4 && (
        <div className="mt-[22px] flex justify-center">
          <button type="button" className="btn btn-ghost" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Show fewer voices" : `View all voices (${voices.length})`}
          </button>
        </div>
      )}
    </>
  );
}
