"use client";

import { createContext, useContext } from "react";
import { i18n, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("ka");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

/** The page's language, for client components. */
export function useI18n() {
  return i18n(useContext(LangContext));
}
