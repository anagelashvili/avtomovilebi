import type { Metadata } from "next";
import { lang } from "next/root-params";
import { i18n, localPath, type Lang, type Text } from "./i18n";

/** The page's language, for server components. */
export async function getI18n() {
  return i18n((await lang()) === "en" ? "en" : "ka");
}

/** Tells search engines the page exists in both languages. */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return { canonical: localPath(lang, path), languages: { ka: path, en: localPath("en", path) } };
}

/** `generateMetadata` of a page with a fixed title. */
export function pageMeta(path: string, title: Text, extra: { description?: Text; robots?: Metadata["robots"] } = {}) {
  return async (): Promise<Metadata> => {
    const { lang, label } = await getI18n();
    return {
      title: label(title),
      ...(extra.description && { description: label(extra.description) }),
      ...(extra.robots && { robots: extra.robots }),
      alternates: alternates(lang, path),
    };
  };
}
