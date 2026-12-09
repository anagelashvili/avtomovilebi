"use client";

import { useSyncExternalStore } from "react";

// The choice is kept in localStorage; app/layout.tsx applies it before paint.
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const isDark = () => document.documentElement.dataset.theme === "dark";

function setDark(dark: boolean) {
  if (dark) document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
  listeners.forEach((fn) => fn());
}

function Icon({ dark }: { dark: boolean }) {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {dark ? (
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
    </svg>
  );
}

/** Light / dark switch. `row` is the full-width version for the ☰ menu. */
export function ThemeToggle({ row = false, className = "" }: { row?: boolean; className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? "ღია ფონი" : "მუქი ფონი";
  if (row) {
    return (
      <button
        type="button"
        onClick={() => setDark(!dark)}
        className={`flex min-h-14 w-full items-center justify-between border-b border-line text-base font-medium text-ink hover:text-brand ${className}`}
      >
        {label}
        <Icon dark={!dark} />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setDark(!dark)}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 flex-none items-center justify-center rounded-[10px] border border-line bg-card text-ink hover:border-brand over:border-white/35 over:bg-white/10 over:text-white over:hover:border-white ${className}`}
    >
      <Icon dark={!dark} />
    </button>
  );
}
