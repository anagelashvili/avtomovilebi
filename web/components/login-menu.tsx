"use client";

import { useEffect, useRef, useState } from "react";
import type { Text } from "@/lib/i18n";
import { useI18n } from "./lang-provider";
import Link from "./link";

const ITEMS: { href: string; title: Text; text: Text }[] = [
  { href: "/my", title: ["განაცხადის სტატუსი", "Application status"], text: ["განაცხადის გადამოწმება", "Check your application"] },
  { href: "/login", title: ["პარტნიორებისთვის", "For partners"], text: ["დილერებისა და ლიზინგ კომპანიების კაბინეტი", "Account for dealers and leasing companies"] },
];

/** "შესვლა": opens on hover with a mouse, on tap on a touch screen, and with
 * Enter/Space from the keyboard. */
export function LoginMenu() {
  const { t, label } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  // While a mouse is over the menu it is already open, so a click must not
  // close it again.
  const hovering = useRef(false);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function hover(e: React.PointerEvent, on: boolean) {
    if (e.pointerType !== "mouse") return;
    hovering.current = on;
    setOpen(on);
  }

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(e) => hover(e, true)}
      onPointerLeave={(e) => hover(e, false)}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="login-menu"
        onClick={() => setOpen((o) => hovering.current || !o)}
        className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md bg-brand px-4 text-base font-bold text-white hover:bg-brand-dark"
      >
        {t("შესვლა", "Log in")}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {/* The padding joins the button to the box, so the mouse can cross. */}
      <div id="login-menu" hidden={!open} className="absolute right-0 top-full w-[min(332px,calc(100vw-2rem))] pt-1 max-lg:-right-[56px]">
        <ul className="rounded-md border border-line bg-card p-1">
          {ITEMS.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                onClick={() => setOpen(false)}
                className="block rounded px-3 py-2.5 text-ink hover:bg-block hover:text-ink"
              >
                <span className="block font-semibold">{label(it.title)}</span>
                <span className="block text-[13px] text-muted">{label(it.text)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
