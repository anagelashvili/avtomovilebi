"use client";

import { useI18n } from "@/components/lang-provider";
import { useState } from "react";

/** Copies the page's permanent link (falls back to the share sheet on phones). */
export function ShareLink({ path, title, onPhoto = false }: { path: string; title: string; onPhoto?: boolean }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Cancelled or not allowed: nothing to do.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md border px-5 font-semibold ${
        onPhoto ? "border-white/40 bg-white/10 text-white hover:border-white" : "border-brand bg-card text-brand hover:bg-brand-soft"
      }`}
    >
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
        <path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
      </svg>
      <span aria-live="polite">{copied ? t("ბმული დაკოპირდა", "Link copied") : t("ბმულის გაზიარება", "Share link")}</span>
    </button>
  );
}
