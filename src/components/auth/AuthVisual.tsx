"use client";

import { useAudio } from "@/components/audio";
import { gradAt, Ribbons } from "@/components/brand";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { Spinner } from "@/components/ui/Spinner";
import { track } from "@/lib/track";

export function AuthVisual({ promo }: { promo: { slug: string; label: string } | null }) {
  return (
    <aside className="auth-visual">
      <Ribbons className="auth-ribbons" />
      <div className="relative z-[1]">
        <div className="flex flex-col items-start gap-[18px]">
          <Logo size={40} intro reactive />
          <span className="tagline-pill">A Maekandex product</span>
        </div>
      </div>
      <div className="relative z-[1] flex flex-col gap-3.5">
        <h2 className="display text-[clamp(40px,4.4vw,64px)] leading-none">
          Your voice.
          <br />
          <span className="grad-text">Our technology.</span>
        </h2>
        <p className="max-w-[420px] text-[17px] text-muted">Natural-sounding speech from the ContentVoice API. Every voice deserves to be heard.</p>
      </div>
      <AuthSample promo={promo} />
    </aside>
  );
}

function AuthSample({ promo }: { promo: { slug: string; label: string } | null }) {
  const a = useAudio();
  if (!promo) return null;
  const id = `sample:${promo.slug}`;
  const mine = a.id === id;
  const playing = mine && a.playing;
  const failed = mine && !!a.error;

  return (
    <div className="relative z-[1] flex flex-col gap-2">
      <div className="card flex items-center gap-3.5 bg-surface/80 p-[18px] backdrop-blur-md">
        <button
          type="button"
          className={`gen-circle m-0 h-12 w-12 basis-12 ${playing ? "" : "is-ready"}`}
          aria-label={playing ? `Pause the ${promo.label} voice sample` : `Play the ${promo.label} voice sample`}
          aria-pressed={playing}
          onClick={() => {
            if (!playing) track("preview_played", { voice: promo.slug, from: "auth" });
            a.toggle(id, `/api/voices/${promo.slug}/sample`);
          }}
        >
          {mine && a.loading ? <Spinner label="Loading" /> : <Icon name={playing ? "pause" : "play"} size={20} />}
        </button>
        <div className={`eq h-[34px] flex-1 ${playing ? "is-live" : "is-idle"}`} aria-hidden="true">
          {Array.from({ length: 30 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  height: `${Math.round(30 + Math.abs(Math.sin(i * 0.6)) * 70)}%`,
                  background: gradAt(i / 29),
                  ["--i" as string]: String(i),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
      <span className="text-[13px] text-muted" aria-live="polite">
        {failed ? "Voice previews aren't switched on yet — sign in to try the studio." : playing ? promo.label : `Hear the API default voice: ${promo.label}`}
      </span>
    </div>
  );
}
