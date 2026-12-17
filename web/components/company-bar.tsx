"use client";

import { useI18n } from "@/components/lang-provider";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CONTAINER } from "@/lib/site";

/** The company's logo, name and request button, pinned to the top once the
 * big photo block has scrolled away, so a visitor looking through the cars
 * always sees whose showroom it is. */
export function CompanyBar({ name, logo }: { name: string; logo: string | null }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // The marker sits right after the photo block: once it has passed the
    // top of the screen, the block is out of view.
    const el = mark.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <span ref={mark} aria-hidden="true" className="block h-px" />
      <div
        aria-hidden={!shown}
        inert={!shown}
        className={`fixed inset-x-0 top-0 z-30 border-b border-line bg-card transition-transform duration-200 ${shown ? "translate-y-0" : "-translate-y-full"}`}
      >
        <div className={`${CONTAINER} flex h-16 items-center gap-3`}>
          <span className="relative size-11 flex-none overflow-hidden rounded-md border border-line bg-white">
            {logo ? (
              <Image src={logo} alt="" fill sizes="44px" className="object-contain p-1" />
            ) : (
              <span className="flex size-full items-center justify-center text-lg font-black text-[#14243b]">{name[0]}</span>
            )}
          </span>
          <b className="min-w-0 truncate text-[17px] font-extrabold">{name}</b>
          <nav aria-label={t("კომპანიის გვერდი", "Company page")} className="ml-auto flex items-center gap-1 sm:gap-2">
            <a href="#cars" className="inline-flex min-h-11 items-center px-2 font-medium text-ink hover:text-brand max-sm:hidden">
              {t("ავტომობილები", "Cars")}
            </a>
            <a
              href="#apply"
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md bg-brand px-5 font-semibold text-white hover:bg-brand-dark hover:text-white max-lg:hidden"
            >
              {t("დაფინანსების მოთხოვნა", "Request financing")}
            </a>
          </nav>
        </div>
      </div>
    </>
  );
}
