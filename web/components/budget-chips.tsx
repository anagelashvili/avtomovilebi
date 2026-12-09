"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BUDGETS } from "@/lib/site";


const label = (v: number) => `${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₾-მდე`;

/** Monthly budget buttons. Each is a link (`?monthly=600`), so it works
 * without JavaScript and can be shared; `path` is the page they filter and
 * `anchor` the section to jump to. */
export function BudgetChips({ path, anchor, tone = "dark" }: { path: string; anchor: string; tone?: "dark" | "light" }) {
  const active = useSearchParams().get("monthly") ?? "";
  return <Chips path={path} anchor={anchor} tone={tone} active={active} />;
}

/** The same buttons before the address is known (no JavaScript yet). */
export function Chips({ path, anchor, tone = "dark", active = "" }: { path: string; anchor: string; tone?: "dark" | "light"; active?: string }) {
  const items = [...BUDGETS.map((v) => ({ value: String(v), text: label(v) })), { value: "", text: "ნებისმიერი" }];
  const on = tone === "dark" ? "border-white bg-white text-[#14243b] hover:text-[#14243b]" : "border-ink bg-ink text-page hover:text-page";
  const off =
    tone === "dark"
      ? "border-white/35 bg-white/10 text-white hover:border-white hover:text-white"
      : "border-line bg-card text-ink hover:border-brand hover:text-brand";
  return (
    <ul className="-mr-4 flex gap-2 overflow-x-auto pr-4 [scrollbar-width:none] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pr-0" aria-label="თვიური გადასახადი">
      {items.map((it) => {
        const current = active === it.value;
        return (
          <li key={it.text}>
            <Link
              href={`${path}${it.value ? `?monthly=${it.value}` : ""}#${anchor}`}
              aria-current={current ? "true" : undefined}
              className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-4 text-[15px] font-bold sm:min-h-12 sm:px-[18px] ${current ? on : off}`}
            >
              {it.text}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
