"use client";

import { LANGS, localPath, type Lang } from "@/lib/i18n";
import { useI18n } from "./lang-provider";

/** The same page in the other language, with its filters. */
function go(e: React.MouseEvent, lang: Lang) {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const { pathname, search, hash } = window.location;
  const path = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  window.location.assign(localPath(lang, path + search + hash));
}

/** KA / EN: in the header, or with `row` a full-width row in the ☰ menu. */
export function LangSwitch({ row = false, className = "" }: { row?: boolean; className?: string }) {
  const { lang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("ენა", "Language")}
      className={`${row ? "flex min-h-14 items-center justify-between border-b border-line text-base font-medium" : "flex flex-none"} ${className}`}
    >
      {row && <span>{t("ენა", "Language")}</span>}
      <span className="flex overflow-hidden rounded-md border border-line">
        {LANGS.map((l) => (
          <a
            key={l}
            href={localPath(l, "/")}
            hrefLang={l}
            lang={l}
            aria-label={l === "ka" ? "ქართული" : "English"}
            aria-current={l === lang ? "true" : undefined}
            onClick={(e) => go(e, l)}
            className={`inline-flex h-[42px] w-11 items-center justify-center text-[15px] font-bold ${
              l === lang ? "bg-block text-brand hover:text-brand" : "text-muted hover:text-brand"
            }`}
          >
            {l.toUpperCase()}
          </a>
        ))}
      </span>
    </div>
  );
}
