import { getI18n } from "@/lib/i18n-server";
import { LangSwitch } from "./lang-switch";
import Link from "./link";
import { LoginMenu } from "./login-menu";
import { Logo } from "./logo";
import { MenuDrawer } from "./menu-drawer";
import { ThemeToggle } from "./theme-toggle";
import { CONTAINER, NAV } from "@/lib/site";

/** Logo | sections, language, theme, login. Always solid and above the page,
 * so nothing shows through it. Below 1024px the sections, the language and the
 * theme live in ☰. */
export async function SiteHeader() {
  const { t, label } = await getI18n();
  return (
    <header className="relative z-40 border-b border-line bg-card">
      <div className={`${CONTAINER} flex h-16 items-center gap-3 lg:h-[72px] lg:gap-5 xl:gap-8`}>
        <Link href="/" className="mr-auto flex min-h-11 items-center" aria-label={t("მთავარი გვერდი", "Home page")}>
          <Logo size={22} />
        </Link>
        <nav aria-label={t("მთავარი მენიუ", "Main menu")} className="max-lg:hidden">
          <ul className="flex gap-5 text-base xl:gap-8 font-bold">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center whitespace-nowrap text-ink hover:text-brand">
                  {label(item.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex gap-2 max-lg:hidden">
          <LangSwitch />
          <ThemeToggle />
        </div>
        <LoginMenu />
        <MenuDrawer />
      </div>
    </header>
  );
}
