"use client";

import { Icon } from "@/components/Icon";
import { PillSelect } from "@/components/ui/PillSelect";
import { STYLES, type StyleId } from "@/lib/plans";

type Language = { code: string; name: string; accents: { name: string; tld: string }[] };
type SpeedOption = { v: number; label: string };

export function StudioControls({
  isClone,
  languages,
  selectedLanguage,
  selectedAccentTld,
  speeds,
  shownSpeed,
  style,
  voiceName,
  busy,
  elapsed,
  chars,
  canGenerate,
  justDone,
  fill,
  genTitle,
  onChangeLanguage,
  onChangeAccent,
  onChangeSpeed,
  onChangeStyle,
  onOpenSheet,
  onGenerate,
}: {
  isClone: boolean;
  languages: Language[];
  selectedLanguage?: Language;
  selectedAccentTld: string;
  speeds: SpeedOption[];
  shownSpeed: number;
  style: StyleId;
  voiceName: string;
  busy: boolean;
  elapsed: number;
  chars: number;
  canGenerate: boolean;
  justDone: boolean;
  fill: number;
  genTitle: string;
  onChangeLanguage: (code: string) => void;
  onChangeAccent: (tld: string) => void;
  onChangeSpeed: (speed: number) => void;
  onChangeStyle: (style: StyleId) => void;
  onOpenSheet: () => void;
  onGenerate: () => void;
}) {
  return (
    <div className="ctl-row">
      {!isClone && selectedLanguage && (
        <>
          <PillSelect
            icon="globe"
            label="Language"
            value={selectedLanguage.code}
            options={languages.map((l) => ({ value: l.code, label: l.name }))}
            onChange={onChangeLanguage}
          />
          <PillSelect
            icon="people"
            label="Accent"
            value={selectedAccentTld}
            options={selectedLanguage.accents.map((a) => ({ value: a.tld, label: a.name }))}
            onChange={onChangeAccent}
          />
        </>
      )}
      <PillSelect
        icon="bolt"
        label="Speed"
        value={String(shownSpeed)}
        options={speeds.map((s) => ({ value: String(s.v), label: s.v === 1 ? s.label : `${s.label} · ${s.v}×` }))}
        onChange={(v) => onChangeSpeed(Number(v))}
      />
      {isClone && (
        <PillSelect
          icon="sparkle"
          label="Style"
          value={style}
          options={STYLES.map((s) => ({ value: s.id, label: s.label }))}
          onChange={(v) => onChangeStyle(v as StyleId)}
        />
      )}
      <button type="button" className="pill-select" onClick={onOpenSheet} aria-label={`Voice: ${voiceName}. Change voice`}>
        <span className="pill-ico">
          <Icon name="voices" size={17} />
        </span>
        {voiceName}
        <Icon name="chevronDown" size={15} className="chev" />
      </button>

      <button
        type="button"
        className={`gen-circle ${!busy && chars > 0 && canGenerate ? "is-ready" : ""}`}
        onClick={onGenerate}
        disabled={!busy && !canGenerate}
        aria-label={genTitle}
        title={genTitle}
        aria-busy={busy}
      >
        {busy && (
          <svg className="gen-ring" width="74" height="74" viewBox="0 0 74 74" aria-hidden="true">
            <circle cx="37" cy="37" r="34" stroke="var(--line-2)" />
            <circle
              cx="37"
              cy="37"
              r="34"
              stroke="var(--accent)"
              strokeDasharray={213.6}
              strokeDashoffset={213.6 * (1 - fill)}
              style={{ transition: "stroke-dashoffset 300ms linear" }}
            />
          </svg>
        )}
        {busy ? (
          <span className="num text-[13px] font-bold">{elapsed.toFixed(0)}s</span>
        ) : justDone ? (
          <svg className="success-tick" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        ) : (
          <Icon name="play" size={26} />
        )}
      </button>
    </div>
  );
}
