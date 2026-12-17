"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MENU, NAV } from "@/lib/site";
import { useI18n } from "./lang-provider";
import { LangSwitch } from "./lang-switch";
import Link from "./link";
import { ThemeToggle } from "./theme-toggle";

/** Below 1024px: the ☰ button and the panel it opens from the right. */
export function MenuDrawer() {
  const { t, label } = useI18n();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = button.current;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={t("მენიუ", "Menu")}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(true)}
        className="inline-flex size-11 flex-none flex-col items-center justify-center gap-1 rounded-md border border-line bg-card hover:border-brand lg:hidden"
      >
        <i className="block h-0.5 w-[18px] rounded bg-ink" />
        <i className="block h-0.5 w-[18px] rounded bg-ink" />
        <i className="block h-0.5 w-[18px] rounded bg-ink" />
      </button>
      {/* In <body>, so no header layer can put the bottom bar above it. */}
      {open && createPortal(
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-[#0b1220]/55" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("მენიუ", "Menu")}
            className="absolute inset-y-0 right-0 flex w-[86%] max-w-[380px] flex-col bg-card border-l border-line motion-safe:animate-[slide-in_.2s_ease-out]"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-4 sm:h-[72px] sm:px-6">
              <b className="text-[17px]">{t("მენიუ", "Menu")}</b>
              <button
                ref={close}
                type="button"
                aria-label={t("დახურვა", "Close")}
                onClick={() => setOpen(false)}
                className="inline-flex size-11 items-center justify-center rounded-md border border-line hover:border-brand"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <nav className="overflow-y-auto px-4 py-2 sm:px-6">
              {[...NAV.map((m) => ({ ...m, main: true })), ...MENU.map((m) => ({ ...m, main: false }))].map((m) => (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-14 items-center justify-between border-b border-line text-ink hover:text-brand ${m.main ? "text-[17px] font-bold" : "text-base font-medium"}`}
                >
                  {label(m.label)}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8a97a8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </Link>
              ))}
              <LangSwitch row />
              <ThemeToggle row />
            </nav>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
