import Link from "next/link";
import { Logo } from "./logo";
import { MenuDrawer } from "./menu-drawer";

const NAV = [
  { href: "/cars", label: "ავტომობილები" },
  { href: "/companies", label: "ლიზინგ კომპანიები" },
  { href: "/#how", label: "როგორ მუშაობს" },
  { href: "/dealers", label: "დილერებისთვის" },
];

function LockIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Logo | menu | my applications | partner login | ☰. On phones the menu
 * wraps onto its own lines under the logo row, so nothing is cut off. */
export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white over:absolute over:inset-x-0 over:top-0 over:z-20 over:border-white/15 over:bg-transparent over:bg-[linear-gradient(180deg,rgba(8,14,26,.55),rgba(8,14,26,0))]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 px-4 py-2 sm:px-8 lg:h-[72px] lg:flex-nowrap lg:py-0">
        <Link href="/" className="flex min-h-11 items-center" aria-label="მთავარი გვერდი">
          <Logo size={22} />
        </Link>
        <nav aria-label="მთავარი მენიუ" className="order-last w-full pb-1 lg:order-none lg:w-auto lg:pb-0">
          <ul className="flex flex-wrap gap-x-5 font-medium max-lg:text-[14.5px] lg:flex-nowrap lg:gap-x-7">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-10 items-center whitespace-nowrap text-ink hover:text-brand lg:min-h-11 over:text-white over:hover:text-white/80">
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
            className="inline-flex min-h-11 items-center gap-2 font-medium text-ink hover:text-brand max-sm:size-11 max-sm:justify-center max-sm:rounded-[10px] max-sm:border max-sm:border-line over:text-white over:hover:text-white/80 over:max-sm:border-white/35"
          >
            <LockIcon />
            <span className="max-sm:hidden">ჩემი განაცხადები</span>
          </Link>
          <Link href="/login" className="inline-flex min-h-11 items-center px-1 font-medium text-muted hover:text-brand over:text-white/85 over:hover:text-white">
            <span className="max-sm:hidden">პარტნიორის შესვლა</span>
            <span className="sm:hidden">შესვლა</span>
          </Link>
          <MenuDrawer />
        </div>
      </div>
    </header>
  );
}
