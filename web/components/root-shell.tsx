import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { i18n, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { LangProvider } from "./lang-provider";
import "@/app/globals.css";

const georgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian", "latin"],
  weight: ["400", "600", "700", "800"],
});

/** The site's default title and share preview. */
export function siteMetadata(lang: Lang): Metadata {
  const { t } = i18n(lang);
  const description = t(
    "ავტომობილები ლიზინგით — შეადარე ლიზინგ კომპანიების შეთავაზებები ერთ ადგილას.",
    "Cars on lease: compare leasing companies' offers in one place.",
  );
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("avtomobilebi.ge · ავტომობილები ლიზინგით", "avtomobilebi.ge · Cars on lease"),
      template: "%s · avtomobilebi.ge",
    },
    description,
    openGraph: {
      type: "website",
      siteName: "avtomobilebi.ge",
      locale: t("ka_GE", "en_US"),
      description,
    },
  };
}

// Runs before the page paints, so a visitor who chose the dark theme (see
// ThemeToggle) never sees a white flash.
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

/** <html> and <body> of both root layouts: app/[lang] (public site) and
 * app/(ka) (partner panel, Georgian only). */
export function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} className={`${georgian.variable} h-full antialiased`} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- the root layouts render this */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans text-[15px]">
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
