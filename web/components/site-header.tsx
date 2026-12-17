import Link from "next/link";
import { LoginMenu } from "./login-menu";
import { Logo } from "./logo";
import { MenuDrawer } from "./menu-drawer";
import { ThemeToggle } from "./theme-toggle";
import { CONTAINER, NAV } from "@/lib/site";

/** Logo | sections, login, theme. Always solid and above the page, so nothing
 * shows through it. Below 1024px the sections and the theme live in ☰. */
export function SiteHeader() {
  return (
    <header className="relative z-40 border-b border-line bg-card">
      <div className={`${CONTAINER} flex h-16 items-center gap-3 lg:h-[72px] lg:gap-8`}>
        <Link href="/" className="mr-auto flex min-h-11 items-center" aria-label="მთავარი გვერდი">
          <Logo size={22} />
        </Link>
        <nav aria-label="მთავარი მენიუ" className="max-lg:hidden">
          <ul className="flex gap-8 text-base font-bold">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center whitespace-nowrap text-ink hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LoginMenu />
        <ThemeToggle className="max-lg:hidden" />
        <MenuDrawer />
      </div>
    </header>
  );
}
