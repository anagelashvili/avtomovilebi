"use client";

import { useI18n } from "@/components/lang-provider";
import Link from "@/components/link";
import { startTransition, useActionState } from "react";
import { submitApplication, type ApplyState } from "@/lib/apply";
import { keepValues } from "@/lib/forms";

const input = "mt-1.5 min-h-12 w-full rounded-md border border-field bg-card px-3.5 placeholder:text-[#8a97a8]";
const label = "block text-[13.5px] font-semibold";
const errorText = "mt-1 block text-sm font-normal text-[#b42318]";

type Target =
  | { kind: "general" }
  | { kind: "company"; company: string }
  | { kind: "car"; car: number };

/** The financing request: full name, mobile, monthly budget and consent.
 * Where it goes depends on `target` (general: matching partners, company:
 * that company, car: the company whose car it is). */
export function LeadForm({
  target,
  title,
  intro,
  id = "apply",
  className = "",
}: {
  target: Target;
  title?: string;
  intro?: string;
  id?: string;
  className?: string;
}) {
  const { lang, t, name } = useI18n();
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, { status: "idle" });
  const box = `scroll-mt-24 rounded-lg border border-line bg-card p-6 sm:p-8 ${className}`;

  if (state.status === "sent") {
    return (
      <div id={id} role="status" className={box}>
        <p className="flex items-center gap-2 text-lg font-bold text-ok">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
          {t("განაცხადი გაგზავნილია", "Application sent")}
        </p>
        <p className="mt-3">
          {state.companies.length === 1
            ? t(`განაცხადი მიიღო კომპანიამ ${state.companies[0]}.`, `${name(state.companies[0])} has received your application.`)
            : t(`განაცხადი მიიღო ${state.companies.length} პარტნიორმა კომპანიამ.`, `${state.companies.length} partner companies have received your application.`)}{" "}
          {t("კომპანიაში მისვლისას დაასახელეთ კოდი — მხოლოდ მაშინ ხედავს კომპანია თქვენს მონაცემებს.", "Give the code when you visit the company. Only then can it see your details.")}
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {state.codes.map((code, i) => (
            <li key={code} className="flex justify-between gap-3 rounded-md bg-block px-3.5 py-2">
              <span>{name(state.companies[i])}</span>
              <b className="tracking-wider">{code}</b>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">{state.codes.length === 1 ? t("კოდს SMS-ითაც მიიღებთ.", "You will also get the code by SMS.") : t("კოდებს SMS-ითაც მიიღებთ.", "You will also get the codes by SMS.")}</p>
        <Link href="/my" className="mt-4 inline-block font-semibold">{t("განაცხადის სტატუსის ნახვა", "See application status")} →</Link>
      </div>
    );
  }

  const err = state.status === "error" ? state.fields : {};
  const message = state.status === "error" ? state.message : undefined;

  return (
    <form
      id={id}
      action={action} // still works before JavaScript loads
      onSubmit={keepValues((data) => startTransition(() => action(data)))}
      className={box}
    >
      <h2 className="text-[21px] font-bold">{title ?? t("დაფინანსების მოთხოვნა", "Request financing")}</h2>
      {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="kind" value={target.kind} />
      {target.kind === "car" && <input type="hidden" name="car" value={target.car} />}
      {target.kind === "company" && <input type="hidden" name="company" value={target.company} />}
      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      <div className="mt-5 flex flex-col gap-4">
        <Field name="full_name" text={t("სახელი და გვარი", "First and last name")} error={err.full_name} required autoComplete="name" />
        <Field name="phone" text={t("მობილური", "Mobile")} error={err.phone} required type="tel" autoComplete="tel" placeholder="5XX XX XX XX" />
        <Field name="budget" text={t("სასურველი ბიუჯეტი, ₾ თვეში", "Budget, ₾ per month")} error={err.budget} required inputMode="numeric" placeholder={t("მაგ. 600", "e.g. 600")} />
        <label className="flex items-start gap-2.5 text-[13.5px] leading-normal">
          <input type="checkbox" name="consent" required className="mt-0.5 size-[18px] flex-none accent-brand" />
          <span>
            {t("ვეთანხმები ჩემი მონაცემების დამუშავებას და შესაბამის პარტნიორ კომპანიებთან გაზიარებას.", "I agree to my data being processed and shared with the relevant partner companies.")}{" "}
            <Link href="/privacy">{t("კონფიდენციალურობა", "Privacy")}</Link>
          </span>
        </label>
        {err.consent && <span className={errorText}>{err.consent}</span>}
        {message && (
          <p role="alert" className="rounded-md bg-[#fdecea] px-3.5 py-2.5 text-sm text-[#b42318]">{message}</p>
        )}
        <button
          disabled={pending}
          className="min-h-12 rounded-md bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? t("იგზავნება…", "Sending…") : t("განაცხადის გაგზავნა", "Send application")}
        </button>
      </div>
    </form>
  );
}

function Field({
  name, text, error, ...props
}: { name: string; text: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={label}>
      {text}
      <input
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-err` : undefined}
        className={input}
        {...props}
      />
      {error && <span id={`${name}-err`} className={errorText}>{error}</span>}
    </label>
  );
}

/** Phones: keeps an "apply" button on screen that jumps to the form. */
export function StickyApply({ href = "#apply", text }: { href?: string; text?: string }) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card px-4 pb-4 pt-3 lg:hidden">
      <a href={href} className="flex min-h-12 items-center justify-center rounded-md bg-brand font-semibold text-white hover:text-white">
        {text ?? t("განაცხადი", "Apply")}
      </a>
    </div>
  );
}
