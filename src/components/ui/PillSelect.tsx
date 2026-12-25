"use client";

import { Icon, type IconName } from "@/components/Icon";

type Option = { value: string; label: string };

/** Pill-shaped dropdown backed by a native <select> for full keyboard and screen-reader support. */
export function PillSelect({
  icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: IconName;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  const shown = options.find((o) => o.value === value)?.label ?? value;
  return (
    <label className="pill-select">
      <span className="pill-ico">
        <Icon name={icon} size={17} />
      </span>
      <span className="sr">{label}: </span>
      {shown}
      <Icon name="chevronDown" size={15} className="chev" />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
