import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const georgian = Noto_Sans_Georgian({
  variable: "--font-georgian",
  subsets: ["georgian", "latin"],
  weight: ["400", "600", "700", "800"],
});

const description = "ავტომობილები ლიზინგით — შეადარე ლიზინგ კომპანიების შეთავაზებები ერთ ადგილას.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "avtomobilebi.ge · ავტომობილები ლიზინგით",
    template: "%s · avtomobilebi.ge",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "avtomobilebi.ge",
    locale: "ka_GE",
    description,
  },
};

// Runs before the page paints, so a visitor who chose the dark theme (see
// ThemeToggle) never sees a white flash.
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ka" className={`${georgian.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans text-[15px]">{children}</body>
    </html>
  );
}
