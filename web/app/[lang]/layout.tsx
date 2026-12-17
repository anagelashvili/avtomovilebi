import type { Metadata } from "next";
import { RootShell, siteMetadata } from "@/components/root-shell";
import { LANGS } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  return siteMetadata((await getI18n()).lang);
}

/** Public pages. Georgian ones have no prefix in the address: next.config.ts
 * rewrites /cars to /ka/cars. */
export default async function LangLayout({ children }: LayoutProps<"/[lang]">) {
  return <RootShell lang={(await getI18n()).lang}>{children}</RootShell>;
}
