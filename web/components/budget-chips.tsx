"use client";

import { useI18n } from "@/components/lang-provider";
import Link from "@/components/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { gel } from "@/lib/format";
import { BUDGETS } from "@/lib/site";


/** Monthly budget buttons. Each is a link (`?monthly=600`), so it works
 * without JavaScript and can be shared; `path` is the page they filter and
 * `anchor` the section to jump to. With `fillForm` the amount also goes into
 * the financing form of the same section, and the page stays there. */
export function BudgetChips({ path, anchor, tone = "dark", fillForm = false }: { path: string; anchor: string; tone?: "dark" | "light"; fillForm?: boolean }) {
  const active = useSearchParams().get("monthly") ?? "";
  const root = useRef<HTMLDivElement>(null);

  // Opened with an amount already in the address: the form starts with it.
  useEffect(() => {
    if (fillForm && root.current) startWith(root.current, active);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page opens; later picks go through onPick
  }, []);

  return (
    <div ref={root} className="min-w-0 max-w-full">
      <Chips path={path} anchor={anchor} tone={tone} active={active} onPick={fillForm ? fillBudget : undefined} />
    </div>
  );
}

function startWith(el: HTMLElement, value: string) {
  const input = budgetInput(el);
  if (input && !input.value && BUDGETS.includes(Number(value))) input.value = value;
}

function budgetInput(el: HTMLElement) {
  return el.closest("section")?.querySelector<HTMLInputElement>('input[name="budget"]');
}

/** Puts the picked amount into the form and shows where it went. */
function fillBudget(chip: HTMLElement, value: string) {
  const input = budgetInput(chip);
  if (!input) return;
  // "ნებისმიერი" takes back a picked amount, not one the visitor typed.
  if (!value && !BUDGETS.includes(Number(input.value))) return;
  input.value = value;
  if (!value) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { top, bottom } = input.getBoundingClientRect();
  if (top < 0 || bottom > innerHeight - 90) input.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  input.animate([{ outline: "3px solid #2563eb" }, { outline: "3px solid transparent" }], { duration: 1600, easing: "ease-in" });
}

/** The same buttons before the address is known (no JavaScript yet). */
export function Chips({ path, anchor, tone = "dark", active = "", onPick }: {
  path: string;
  anchor: string;
  tone?: "dark" | "light";
  active?: string;
  onPick?: (chip: HTMLElement, value: string) => void;
}) {
  const { t } = useI18n();
  const items = [
    ...BUDGETS.map((v) => ({ value: String(v), text: t(`${gel(v)}-მდე`, `Up to ${gel(v)}`) })),
    { value: "", text: t("ნებისმიერი", "Any") },
  ];
  const on = tone === "dark" ? "border-white bg-white text-[#14243b] hover:text-[#14243b]" : "border-ink bg-ink text-page hover:text-page";
  const off =
    tone === "dark"
      ? "border-white/35 bg-white/10 text-white hover:border-white hover:text-white"
      : "border-line bg-card text-ink hover:border-brand hover:text-brand";
  return (
    <ul className="-mr-4 flex gap-2 overflow-x-auto pr-4 [scrollbar-width:none] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pr-0" aria-label={t("თვიური გადასახადი", "Monthly payment")}>
      {items.map((it) => {
        const current = active === it.value;
        return (
          <li key={it.text}>
            <Link
              href={`${path}${it.value ? `?monthly=${it.value}` : ""}${onPick ? "" : `#${anchor}`}`}
              scroll={!onPick}
              onClick={onPick && ((e) => onPick(e.currentTarget, it.value))}
              aria-current={current ? "true" : undefined}
              className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-md border px-4 text-[15px] font-bold sm:min-h-12 sm:px-[18px] ${current ? on : off}`}
            >
              {it.text}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
