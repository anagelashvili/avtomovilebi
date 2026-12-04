import Link from "next/link";
import { CONTACT, MENU } from "@/lib/site";
import { Logo } from "./logo";

const link = "text-footer-text hover:text-white";

/** Compact footer: the ☰ pages and our contacts. */
export function SiteFooter() {
  return (
    <footer className="bg-footer text-[14px] text-footer-text">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-7 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
        <Link href="/" aria-label="მთავარი გვერდი" className="inline-flex min-h-11 items-center">
          <Logo size={19} dark />
        </Link>
        <nav aria-label="ინფორმაცია" className="flex flex-wrap gap-x-5 gap-y-2">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className={link}>{m.label}</Link>
          ))}
        </nav>
        <div className="lg:ml-auto lg:text-right">
          <div>{CONTACT.phone} · {CONTACT.email} · {CONTACT.address}</div>
          <div className="text-[#8fa0b6]">© 2026 avtomobilebi.ge</div>
        </div>
      </div>
    </footer>
  );
}
