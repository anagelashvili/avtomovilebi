import Link from "next/link";
import { Logo } from "./logo";
import { MenuDrawer } from "./menu-drawer";
import { ThemeToggle } from "./theme-toggle";
import { NAV } from "@/lib/site";

function LockIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Logo | menu | my applications | partner login | ☰. On phones, tablets
 * and small laptops the menu lives in ☰, so the header is one short row. */
export function SiteHeader() {
  return (
    <header className="border-b border-line bg-card over:absolute over:inset-x-0 over:top-0 over:z-20 over:border-white/15 over:bg-transparent over:bg-[linear-gradient(180deg,rgba(8,14,26,.55),rgba(8,14,26,0))]">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-x-8 px-4 sm:px-8 lg:h-[72px]">
        <Link href="/" className="flex min-h-11 items-center" aria-label="მთავარი გვერდი">
          <Logo size={22} />
        </Link>
        <nav aria-label="მთავარი მენიუ" className="max-xl:hidden">
          <ul className="flex gap-x-7 font-medium">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center whitespace-nowrap text-ink hover:text-brand over:text-white over:hover:text-white/80">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 whitespace-nowrap sm:gap-5">
          <Link
            href="/my"
            aria-label="ჩემი განაცხადები"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-ink hover:text-brand max-2xl:size-11 max-2xl:justify-center max-2xl:rounded-[10px] max-2xl:border max-2xl:border-line over:text-white over:hover:text-white/80 over:max-2xl:border-white/35"
          >
            <LockIcon />
            <span className="max-2xl:hidden">ჩემი განაცხადები</span>
          </Link>
          <Link href="/login" className="inline-flex min-h-11 items-center px-1 font-medium text-muted hover:text-brand over:text-white/85 over:hover:text-white">
            <span className="max-2xl:hidden">პარტნიორის შესვლა</span>
            <span className="2xl:hidden">შესვლა</span>
          </Link>
          <ThemeToggle className="max-sm:hidden" />
          <MenuDrawer />
        </div>
      </div>
    </header>
  );
}
