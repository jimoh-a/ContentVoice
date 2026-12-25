"use client";

import { fmtTime } from "@/components/audio";
import { Icon } from "@/components/Icon";
import { Waveform } from "@/components/Waveform";
import type { ClipDTO } from "@/lib/clips";
import { track } from "@/lib/track";

export function StudioPlayer({
  clip,
  clipId,
  clipPlaying,
  clipProgress,
  currentTime,
  editableEngine,
  onToggle,
  onSeek,
}: {
  clip: ClipDTO | null;
  clipId: string;
  clipPlaying: boolean;
  clipProgress: number;
  currentTime: number;
  editableEngine: "gtts" | "clone" | null;
  onToggle: () => void;
  onSeek: (fraction: number) => void;
}) {
  return (
    <>
      <div className="player-bar">
        {clip ? (
          <>
            <button type="button" className={`play ${clipPlaying ? "is-on" : ""}`} aria-label={clipPlaying ? "Pause result" : "Play result"} onClick={onToggle}>
              <Icon name={clipPlaying ? "pause" : "play"} size={16} />
            </button>
            <Waveform
              peaks={clip.peaks}
              progress={clipProgress}
              playing={clipPlaying}
              drawKey={clip.id}
              height={36}
              bars={72}
              gradient
              onSeek={onSeek}
              label="Seek in your audio"
            />
            <span className="player-time num">
              {fmtTime(currentTime)} / {fmtTime(clip.durationMs / 1000)}
            </span>
            {clip.downloads.map((d, i) =>
              i === 0 ? (
                <a
                  key={d.format}
                  className="icon-btn"
                  href={d.url}
                  download={d.url.startsWith("blob:") ? `contentvoice-${clip.id.slice(0, 8)}.${d.format}` : undefined}
                  title={`Download ${d.format.toUpperCase()}`}
                  aria-label={`Download ${d.format.toUpperCase()}`}
                  onClick={() => track("download_completed", { format: d.format })}
                >
                  <Icon name="download" size={19} />
                </a>
              ) : (
                <a
                  key={d.format}
                  className="btn btn-quiet btn-sm"
                  href={d.url}
                  download={d.url.startsWith("blob:") ? `contentvoice-${clip.id.slice(0, 8)}.${d.format}` : undefined}
                  onClick={() => track("download_completed", { format: d.format })}
                >
                  {d.format.toUpperCase()}
                </a>
              ),
            )}
            {editableEngine && (
              <a
                className="btn btn-quiet btn-sm"
                href={`/studio/edit?engine=${editableEngine}`}
                target="_blank"
                rel="noopener"
                title="Trim and shape this clip in the audio editor"
                onClick={() => track("editor_opened", { engine: editableEngine })}
              >
                <Icon name="wand" size={15} /> Edit
              </a>
            )}
          </>
        ) : (
          <>
            <span className="play opacity-50" aria-hidden="true">
              <Icon name="play" size={16} />
            </span>
            <span className="player-empty">Your audio will appear here — pick a voice and press the citron button.</span>
          </>
        )}
      </div>
      {clip && (
        <div className="player-meta">
          <span>
            {clip.voice.name} · {clip.text.slice(0, 60)}
            {clip.text.length > 60 ? "…" : ""}
          </span>
          <span className="badge">{clip.downloads[0]?.format.toUpperCase()}</span>
        </div>
      )}
    </>
  );
}
