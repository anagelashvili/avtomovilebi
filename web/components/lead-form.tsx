"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { submitApplication, type ApplyState } from "@/lib/apply";
import { keepValues } from "@/lib/forms";

const input = "mt-1.5 min-h-12 w-full rounded-[10px] border border-field bg-white px-3.5 placeholder:text-[#8a97a8]";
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
  title = "დაფინანსების მოთხოვნა",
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
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, { status: "idle" });
  const box = `scroll-mt-6 rounded-[14px] border border-line bg-white p-6 shadow-[0_10px_30px_rgba(20,36,59,.06)] sm:p-8 ${className}`;

  if (state.status === "sent") {
    return (
      <div id={id} role="status" className={box}>
        <p className="flex items-center gap-2 text-lg font-bold text-ok">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
          განაცხადი გაგზავნილია
        </p>
        <p className="mt-3">
          {state.companies.length === 1
            ? `განაცხადი მიიღო კომპანიამ ${state.companies[0]}.`
            : `განაცხადი მიიღო ${state.companies.length} პარტნიორმა კომპანიამ.`}{" "}
          კომპანიაში მისვლისას დაასახელეთ კოდი — მხოლოდ მაშინ ხედავს კომპანია თქვენს მონაცემებს.
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {state.codes.map((code, i) => (
            <li key={code} className="flex justify-between gap-3 rounded-[10px] bg-block px-3.5 py-2">
              <span>{state.companies[i]}</span>
              <b className="tracking-wider">{code}</b>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">{state.codes.length === 1 ? "კოდს" : "კოდებს"} SMS-ითაც მიიღებთ.</p>
        <Link href="/my" className="mt-4 inline-block font-semibold">განაცხადის სტატუსის ნახვა →</Link>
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
      <h2 className="text-[21px] font-bold">{title}</h2>
      {intro && <p className="mt-1 text-sm text-muted">{intro}</p>}
      <input type="hidden" name="kind" value={target.kind} />
      {target.kind === "car" && <input type="hidden" name="car" value={target.car} />}
      {target.kind === "company" && <input type="hidden" name="company" value={target.company} />}
      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      <div className="mt-5 flex flex-col gap-4">
        <Field name="full_name" text="სახელი და გვარი" error={err.full_name} required autoComplete="name" />
        <Field name="phone" text="მობილური" error={err.phone} required type="tel" autoComplete="tel" placeholder="5XX XX XX XX" />
        <Field name="budget" text="სასურველი ბიუჯეტი, ₾ თვეში" error={err.budget} required inputMode="numeric" placeholder="მაგ. 600" />
        <label className="flex items-start gap-2.5 text-[13.5px] leading-normal">
          <input type="checkbox" name="consent" required className="mt-0.5 size-[18px] flex-none accent-brand" />
          <span>
            ვეთანხმები ჩემი მონაცემების დამუშავებას და შესაბამის პარტნიორ კომპანიებთან გაზიარებას.{" "}
            <Link href="/privacy">კონფიდენციალურობა</Link>
          </span>
        </label>
        {err.consent && <span className={errorText}>{err.consent}</span>}
        {message && (
          <p role="alert" className="rounded-[10px] bg-[#fdecea] px-3.5 py-2.5 text-sm text-[#b42318]">{message}</p>
        )}
        <button
          disabled={pending}
          className="min-h-12 rounded-[10px] bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "იგზავნება…" : "განაცხადის გაგზავნა"}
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
export function StickyApply({ href = "#apply", text = "განაცხადი" }: { href?: string; text?: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-4 pb-4 pt-3 shadow-[0_-6px_20px_rgba(20,36,59,.08)] lg:hidden">
      <a href={href} className="flex min-h-12 items-center justify-center rounded-[10px] bg-brand font-semibold text-white hover:text-white">
        {text}
      </a>
    </div>
  );
}
