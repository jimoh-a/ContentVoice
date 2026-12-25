"use client";

import type { RefObject } from "react";
import { fmtTime } from "@/components/audio";
import { Icon } from "@/components/Icon";
import { estimateSeconds } from "@/lib/plans";

export function StudioComposer({
  text,
  setText,
  textareaRef,
  chars,
  words,
  maxWords,
  cost,
  over,
  tooLong,
  unit,
  speed,
  isClone,
  previews,
  previewWords,
  previewing,
  onTrySample,
  onPreview,
}: {
  text: string;
  setText: (v: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  chars: number;
  words: number;
  maxWords: number;
  cost: number;
  over: boolean;
  tooLong: boolean;
  unit: string;
  speed: number;
  isClone: boolean;
  previews: boolean;
  previewWords: number;
  previewing: boolean;
  onTrySample: () => void;
  onPreview: () => void;
}) {
  const ringPct = Math.min(1, words / Math.max(1, maxWords));

  return (
    <div className="script">
      <label htmlFor="script" className="sr">
        Your script
      </label>
      <textarea
        id="script"
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Every voice deserves to be heard. Paste your script here — an advert, an announcement, a lesson…"
        spellCheck
      />
      <div className="script-bar">
        <div className="flex flex-wrap gap-1">
          <button type="button" className="btn btn-quiet btn-sm" onClick={onTrySample}>
            <Icon name="wand" size={16} /> Try sample text
          </button>
          {text && (
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setText("")}>
              Clear
            </button>
          )}
          {!isClone && previews && (
            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={onPreview}
              disabled={previewing || !chars}
              title={words < previewWords ? `Free previews need at least ${previewWords} words` : "Hear the first few seconds free"}
            >
              <Icon name="play" size={15} /> {previewing ? "Getting preview…" : "Free preview"}
            </button>
          )}
        </div>
        <div className="num flex items-center gap-2.5">
          <svg className="count-ring" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <circle cx="11" cy="11" r="8" stroke="var(--line-2)" />
            <circle
              cx="11"
              cy="11"
              r="8"
              stroke={over || tooLong ? "var(--danger)" : "var(--accent)"}
              strokeDasharray={50.27}
              strokeDashoffset={50.27 * (1 - ringPct)}
              strokeLinecap="round"
              style={{ transition: "stroke-dashoffset 300ms var(--ease-out), stroke 200ms" }}
            />
          </svg>
          <span className={`text-[13px] ${over || tooLong ? "text-danger" : "text-muted"}`}>
            {words.toLocaleString()} / {maxWords.toLocaleString()} words
            {chars > 0 && (
              <span className="hidden md:inline">
                {" "}
                · ≈{cost.toLocaleString()} {unit} · about {fmtTime(estimateSeconds(chars, speed))}
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
