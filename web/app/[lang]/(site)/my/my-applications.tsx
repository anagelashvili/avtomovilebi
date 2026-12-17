"use client";

import { useI18n } from "@/components/lang-provider";
import Link from "@/components/link";
import { useEffect, useState } from "react";
import { ErrorNote } from "@/components/ui";
import { api, ApiError } from "@/lib/client";
import { gel } from "@/lib/format";
import type { Text } from "@/lib/i18n";
import { keepValues } from "@/lib/forms";
import { dateTime } from "@/lib/leasing";

type MyApp = {
  code: string;
  /** Empty for a general or company request (no car). */
  car: string;
  car_id: number | null;
  kind: "general" | "company" | "car";
  budget_gel: number | null;
  company: string;
  company_address: string;
  company_phone: string;
  monthly_gel: number | null;
  term_months: number | null;
  status: "new" | "arrived" | "signed" | "rejected";
  status_label: string;
  created_at: string;
  opened_at: string | null;
  signed_at: string | null;
};

const field = "min-h-11 w-full rounded-md border border-field bg-card px-3";
const btn = "min-h-11 rounded-md bg-brand px-5 font-bold text-white hover:bg-brand-dark disabled:opacity-60";

/** Phone → SMS code → list of the buyer's applications. */
export function MyApplications() {
  const { t, msg } = useI18n();
  const [apps, setApps] = useState<MyApp[] | null>(null);
  const [checking, setChecking] = useState(true);
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [info, setInfo] = useState("");
  const [devCode, setDevCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function load() {
    return api<MyApp[]>("my/applications/")
      .then(setApps, (e) => {
        // 403 = phone not confirmed yet: show the phone form.
        if (!(e instanceof ApiError && e.status === 403)) setError(msg(e.message));
        setApps(null);
      })
      .finally(() => setChecking(false));
  }
  // On opening the page: show the list if the phone is already confirmed,
  // else the phone form. Nothing was submitted yet, so no error either way.
  useEffect(() => {
    api<MyApp[]>("my/applications/")
      .then(setApps, () => {})
      .finally(() => setChecking(false));
  }, []);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(msg((e as Error).message));
    } finally {
      setBusy(false);
    }
  }

  const requestCode = (form: FormData) =>
    run(async () => {
      const p = String(form.get("phone") ?? "");
      const r = await api<{ detail: string; debug_code?: string }>("my/code/", { json: { phone: p } });
      setPhone(p);
      setInfo(msg(r.detail));
      setDevCode(r.debug_code ?? "");
      setStep("code");
    });

  const verify = (form: FormData) =>
    run(async () => {
      await api("my/verify/", { json: { phone, code: form.get("code") } });
      setStep("phone");
      setInfo("");
      setDevCode("");
      await load();
    });

  const leave = () =>
    run(async () => {
      await api("my/applications/", { method: "DELETE" });
      setApps(null);
    });

  if (checking) return <p className="text-muted">{t("იტვირთება…", "Loading…")}</p>;

  if (apps) {
    return (
      <div className="flex flex-col gap-4">
        {apps.length === 0 && <p className="rounded-lg border border-line bg-card p-6 text-muted">{t("ამ ნომრით განაცხადები არ მოიძებნა.", "No applications were found for this number.")}</p>}
        {apps.map((a) => <ApplicationCard key={a.code} app={a} />)}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/cars" className="font-semibold text-brand">← {t("ავტომობილების ნახვა", "See cars")}</Link>
          <button type="button" onClick={leave} disabled={busy} className="min-h-11 rounded-md px-3 font-semibold text-brand hover:bg-brand-soft">
            {t("გასვლა", "Log out")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md rounded-lg border border-line bg-card p-6">
      {step === "phone" ? (
        <form onSubmit={keepValues(requestCode)} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 font-semibold">
            {t("ტელეფონი, რომლითაც განაცხადი გააგზავნეთ", "The phone number you applied with")}
            <input name="phone" type="tel" required autoComplete="tel" placeholder="5XX XX XX XX" defaultValue={phone} className={`${field} font-normal`} />
          </label>
          <ErrorNote>{error}</ErrorNote>
          <button disabled={busy} className={btn}>{busy ? t("იგზავნება…", "Sending…") : t("კოდის მიღება", "Get a code")}</button>
        </form>
      ) : (
        <form onSubmit={keepValues(verify)} className="flex flex-col gap-3">
          <p role="status" className="text-sm text-muted">{info}</p>
          {devCode && (
            <p className="rounded-md bg-sun-soft px-3 py-2 text-sm text-sun-ink">
              {t("ტესტის რეჟიმი (SMS ჯერ არ არის ჩართული): კოდი", "Test mode (SMS is not on yet): code")} <b>{devCode}</b>
            </p>
          )}
          <label className="flex flex-col gap-1.5 font-semibold">
            {t("SMS კოდი", "SMS code")}
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={`${field} font-normal tracking-[0.3em]`} />
          </label>
          <ErrorNote>{error}</ErrorNote>
          <button disabled={busy} className={btn}>{busy ? t("მოწმდება…", "Checking…") : t("დადასტურება", "Confirm")}</button>
          <button type="button" onClick={() => { setStep("phone"); setError(""); }} className="text-sm font-semibold text-brand">
            ← {t("სხვა ნომერი", "Another number")}
          </button>
        </form>
      )}
    </div>
  );
}

const STEPS: { key: string; label: Text }[] = [
  { key: "new", label: ["გაიგზავნა", "Sent"] },
  { key: "arrived", label: ["კომპანიაში მიხვედით", "Visited the company"] },
  { key: "signed", label: ["გაფორმდა", "Signed"] },
];

function ApplicationCard({ app }: { app: MyApp }) {
  const { t, label, name } = useI18n();
  const reached = { new: 0, arrived: 1, signed: 2, rejected: 1 }[app.status];
  const dates = [app.created_at, app.opened_at, app.signed_at];
  return (
    <article className="rounded-lg border border-line bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {app.car_id ? (
            <Link href={`/cars/${app.car_id}`} className="text-lg font-bold text-ink hover:text-brand">{app.car}</Link>
          ) : (
            <b className="text-lg">{t("დაფინანსების მოთხოვნა", "Financing request")}</b>
          )}
          <div className="text-muted">
            {[
              name(app.company),
              app.monthly_gel != null ? t(`${gel(app.monthly_gel)}/თვე · ${app.term_months} თვე`, `${gel(app.monthly_gel)}/month · ${app.term_months} months`) : "",
              app.budget_gel != null && app.monthly_gel == null ? t(`ბიუჯეტი ${gel(app.budget_gel)}/თვე`, `Budget ${gel(app.budget_gel)}/month`) : "",
            ].filter(Boolean).join(" · ")}
          </div>
        </div>
        <div className="rounded-md border border-line bg-block px-3 py-1.5 text-lg font-bold tracking-[2px]">{app.code}</div>
      </div>

      <ol className="mt-5 grid grid-cols-3 gap-2" aria-label={t("განაცხადის ეტაპები", "Application steps")}>
        {STEPS.map((s, i) => {
          const done = i <= reached && !(app.status === "rejected" && i === 2);
          return (
            <li key={s.key} className="flex flex-col gap-1.5">
              <span className={`h-1.5 rounded-full ${done ? "bg-brand" : "bg-line"}`} />
              <span className={`text-sm ${done ? "font-semibold" : "text-muted"}`}>{label(s.label)}</span>
              {done && dates[i] && <span className="text-xs text-muted">{dateTime(dates[i]).split(",")[0]}</span>}
            </li>
          );
        })}
      </ol>

      {app.status === "new" && (
        <p className="mt-4 rounded-md bg-sun-soft px-3 py-2 text-sm text-sun-ink">
          {t(
            `შემდეგი ნაბიჯი: მიდით ${app.company}-ში${app.company_address ? ` (${app.company_address})` : ""} და დაასახელეთ კოდი`,
            `Next step: visit ${name(app.company)}${app.company_address ? ` (${name(app.company_address)})` : ""} and give the code`,
          )}{" "}
          <b>{app.code}</b>.
        </p>
      )}
      {app.status === "rejected" && (
        <p className="mt-4 rounded-md bg-[#fde0e0] px-3 py-2 text-sm text-[#9a1c1c]">
          {t("კომპანიამ განაცხადზე უარი თქვა. შეგიძლიათ სხვა შეთავაზება აირჩიოთ.", "The company declined the application. You can choose another offer.")}
        </p>
      )}
    </article>
  );
}
