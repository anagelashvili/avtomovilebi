"use client";

import { localPath, type Lang } from "@/lib/i18n";
import { useI18n } from "./lang-provider";

/** The same page in the other language, with its filters. */
function go(e: React.MouseEvent, lang: Lang) {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const { pathname, search, hash } = window.location;
  const path = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  window.location.assign(localPath(lang, path + search + hash));
}

/** One button with the language it changes to: EN on Georgian pages, KA on English ones.
 * In the header, or with `row` a full-width row in the ☰ menu. */
export function LangSwitch({ row = false }: { row?: boolean }) {
  const { lang, t } = useI18n();
  const other: Lang = lang === "ka" ? "en" : "ka";
  return (
    <a
      href={localPath(other, "/")}
      hrefLang={other}
      aria-label={t("EN, ინგლისურზე გადართვა", "KA, switch to Georgian")}
      onClick={(e) => go(e, other)}
      className={`${
        row
          ? "flex min-h-14 items-center justify-between border-b border-line text-base font-medium"
          : "inline-flex size-11 flex-none items-center justify-center rounded-md border border-line hover:border-brand"
      } text-ink hover:text-brand`}
    >
      {row && t("ენა", "Language")}
      <b className="text-[15px]">{other.toUpperCase()}</b>
    </a>
  );
}
