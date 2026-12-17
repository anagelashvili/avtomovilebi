import Link from "next/link";
import { CONTACT, CONTAINER, MENU } from "@/lib/site";
import { Logo } from "./logo";

/** The ☰ pages in one column, and our contacts. Below 1024px it leaves room
 * for the fixed "apply" button (StickyApply). */
export function SiteFooter() {
  return (
    <footer className="bg-footer text-[14px] text-footer-text">
      <div className={`${CONTAINER} grid gap-8 pb-28 pt-10 md:grid-cols-3 lg:pb-10`}>
        <Link href="/" aria-label="მთავარი გვერდი" className="inline-flex items-start justify-self-start">
          <Logo size={19} dark />
        </Link>
        <nav aria-label="ინფორმაცია">
          <ul className="flex flex-col">
            {MENU.map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="inline-flex min-h-9 items-center text-footer-text hover:text-white">{m.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2 md:text-right">
          <span>{CONTACT.phone}</span>
          <span>{CONTACT.email}</span>
          <span>{CONTACT.address}</span>
          <span className="text-[#8fa0b6]">© 2026 avtomobilebi.ge</span>
        </div>
      </div>
    </footer>
  );
}
