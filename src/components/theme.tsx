"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

export type ThemePref = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
const KEY = "cv-theme";

/** Runs in <head> before paint so there's never a flash of the wrong theme. */
export const themeScript = `(function(){try{var p=localStorage.getItem('${KEY}')||'dark';var d=p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;document.documentElement.dataset.theme=d;document.documentElement.style.colorScheme=d;}catch(e){document.documentElement.dataset.theme='dark';document.documentElement.style.colorScheme='dark';}})();`;

function resolve(p: ThemePref): ResolvedTheme {
  if (p !== "system") return p;
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function readStoredPref(): ThemePref {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    /* ignore storage errors */
  }
  return "dark";
}

const listeners = new Set<() => void>();
function emitThemeChange() {
  for (const listener of listeners) listener();
}

/** Switches theme cleanly and keeps every ThemeToggle / ThemePicker in sync. */
export function applyTheme(pref: ThemePref, origin?: HTMLElement | null) {
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    /* ignore storage errors */
  }
  const next = resolve(pref);
  const root = document.documentElement;
  const commit = () => {
    root.dataset.theme = next;
    root.style.colorScheme = next;
    emitThemeChange();
  };

  if (root.dataset.theme === next) {
    emitThemeChange();
    return;
  }

  type VT = { startViewTransition?: (cb: () => void) => unknown };
  const doc = document as unknown as VT;
  if (!doc.startViewTransition || !origin) {
    commit();
    return;
  }
  const r = origin.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  root.style.setProperty("--vt-r", `${radius}px`);
  try {
    doc.startViewTransition(() => {
      root.dataset.theme = next;
      root.style.colorScheme = next;
    });
    // Notify React listeners immediately so button icons never revert during the transition.
    emitThemeChange();
  } catch {
    commit();
  }
}

export function useTheme() {
  const [state, setState] = useState<{ pref: ThemePref; resolved: ResolvedTheme }>({
    pref: "dark",
    resolved: "dark",
  });

  useEffect(() => {
    const sync = () => {
      const pref = readStoredPref();
      const resolved = resolve(pref);
      setState({ pref, resolved });
    };
    sync();
    listeners.add(sync);

    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onMediaChange = () => {
      if (readStoredPref() === "system") {
        const next = resolve("system");
        document.documentElement.dataset.theme = next;
        document.documentElement.style.colorScheme = next;
        sync();
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        const next = resolve(readStoredPref());
        document.documentElement.dataset.theme = next;
        document.documentElement.style.colorScheme = next;
        sync();
      }
    };
    mq.addEventListener("change", onMediaChange);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(sync);
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return state;
}

/** Compact toggle for nav bars: tap to flip light/dark. */
export function ThemeToggle() {
  const { resolved } = useTheme();
  const ref = useRef<HTMLButtonElement>(null);
  const dark = resolved === "dark";

  return (
    <button
      ref={ref}
      type="button"
      className="icon-btn"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      onClick={() => applyTheme(dark ? "light" : "dark", ref.current)}
    >
      <span key={dark ? "d" : "l"} className="rise grid">
        <Icon name={dark ? "sun" : "moon"} />
      </span>
    </button>
  );
}

/** Three-way picker for the account page. */
export function ThemePicker() {
  const { pref } = useTheme();
  const opts: { id: ThemePref; label: string; icon: "sun" | "moon" | "auto" }[] = [
    { id: "light", label: "Light", icon: "sun" },
    { id: "dark", label: "Dark", icon: "moon" },
    { id: "system", label: "Auto", icon: "auto" },
  ];
  const idx = Math.max(0, opts.findIndex((o) => o.id === pref));

  return (
    <div className="seg" role="group" aria-label="Theme">
      <span className="seg-thumb" style={{ width: "calc((100% - 8px) / 3)", transform: `translateX(${idx * 100}%)` }} />
      {opts.map((o) => (
        <button key={o.id} type="button" aria-pressed={pref === o.id} onClick={(e) => applyTheme(o.id, e.currentTarget)}>
          <Icon name={o.icon} size={16} />
          {o.label}
        </button>
      ))}
    </div>
  );
}
