"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { card, ErrorNote, Pill, STATUS_COLOR, td, th } from "@/components/ui";
import { api } from "@/lib/client";
import { shortDate } from "@/lib/dealer";
import { n } from "@/lib/format";
import type { Overview } from "@/lib/leasing";

const PERIODS = [
  { days: 7, label: "7 დღე" },
  { days: 30, label: "30 დღე" },
  { days: 90, label: "90 დღე" },
];

const MONTHS = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];
const dayLabel = (iso: string) => {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};

/** "+18%" against the period before; nothing when there is nothing to compare. */
function change(now: number, before: number) {
  if (!before) return null;
  const p = Math.round(((now - before) / before) * 100);
  return { text: `${p > 0 ? "+" : ""}${p}%`, up: p >= 0 };
}

/** The company's overview: views, applications, arrivals, sales; by day, by
 * car and by budget. */
export default function LeasingOverview() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Overview>(`leasing/overview/?days=${days}`).then(setData, (e) => setError(e.message));
  }, [days]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">მიმოხილვა</h1>
          {data && <p className="mt-1 text-muted">{dayLabel(data.from)} – {dayLabel(data.to)}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="პერიოდი" className="flex rounded-[10px] border border-line bg-white p-1">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                type="button"
                aria-pressed={days === p.days}
                onClick={() => setDays(p.days)}
                className={`min-h-9 rounded-md px-3.5 text-sm font-semibold ${days === p.days ? "bg-brand text-white" : "text-ink hover:text-brand"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <a
            href={`/api/leasing/overview/report/?days=${days}`}
            className="inline-flex min-h-11 items-center rounded-[10px] border border-line bg-white px-4 font-semibold text-ink hover:border-brand hover:text-brand"
          >
            ანგარიშის ჩამოტვირთვა
          </a>
        </div>
      </div>

      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <p className="text-muted">იტვირთება…</p>}
      {data && <OverviewBody data={data} />}
    </div>
  );
}

function OverviewBody({ data }: { data: Overview }) {
  const t = data.totals;
  const kpis = [
    { label: "ნახვები", value: t.views, prev: data.previous.views, note: "ავტომობილების გვერდები" },
    { label: "განაცხადები", value: t.applications, prev: data.previous.applications, note: "ახალი განაცხადი" },
    { label: "მოსული კლიენტები", value: t.arrived, prev: data.previous.arrived, note: "კოდი შეყვანილია" },
    { label: "გაყიდული", value: t.sold, prev: data.previous.sold, note: "ავტომობილი მოიხსნა საიტიდან" },
  ];
  const perHundred = t.applications ? Math.round((t.arrived / t.applications) * 100) : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const c = change(k.value, k.prev);
          return (
            <div key={k.label} className={`${card} p-5`}>
              <span className="text-sm font-semibold text-muted">{k.label}</span>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <b className="text-[32px] font-extrabold leading-tight">{n(k.value)}</b>
                {c && (
                  <span className={`rounded-full px-2 py-0.5 text-[13px] font-bold ${c.up ? "bg-ok-soft text-ok" : "bg-[#fde0e0] text-[#9a1c1c]"}`}>
                    {c.text}
                  </span>
                )}
              </div>
              <span className="text-[13px] text-muted">{k.note}</span>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className={`${card} p-5`} aria-labelledby="by-day">
          <div className="mb-3 flex flex-wrap justify-between gap-2">
            <h2 id="by-day" className="font-bold">განაცხადები დღეების მიხედვით</h2>
            <span className="text-[13px] text-muted">მუქი — ბოლო 7 დღე</span>
          </div>
          <DailyBars daily={data.daily} />
        </section>
        <section className={`${card} p-5`} aria-labelledby="funnel">
          <h2 id="funnel" className="mb-4 font-bold">ნახვიდან კლიენტამდე</h2>
          <Funnel steps={[["ნახვა", t.views], ["განაცხადი", t.applications], ["მოსვლა კოდით", t.arrived]]} />
          {t.applications > 0 && (
            <p className="mt-3 text-[13.5px] text-muted">ყოველი 100 განაცხადიდან {perHundred} კლიენტი მოვიდა კომპანიაში.</p>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className={`${card} overflow-x-auto`} aria-labelledby="cars">
          <div className="flex justify-between gap-3 px-5 pb-1 pt-4">
            <h2 id="cars" className="font-bold">ავტომობილები</h2>
          </div>
          {data.cars.length === 0 ? (
            <p className="px-5 pb-5 pt-2 text-muted">საიტზე აქტიური ავტომობილი არ გაქვთ.</p>
          ) : (
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr>
                  <th className={th}>ავტომობილი</th>
                  <th className={`${th} text-right`}>ნახვები</th>
                  <th className={`${th} text-right`}>განაცხადები</th>
                  <th className={`${th} text-right`}>მოვიდა</th>
                  <th className={`${th} text-right`}>საიტზე</th>
                </tr>
              </thead>
              <tbody>
                {data.cars.map((c) => (
                  <tr key={c.id} className="border-t border-line">
                    <td className={td}>
                      <span className="flex items-center gap-3">
                        {c.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element -- small thumbnail from the API
                          <img src={c.photo} alt="" className="h-10 w-14 flex-none rounded-md bg-photo object-cover" />
                        ) : (
                          <span className="h-10 w-14 flex-none rounded-md bg-photo" />
                        )}
                        <span>
                          <Link href={`/cars/${c.id}`} className="font-semibold text-ink hover:text-brand">{c.name}</Link>
                          {!c.own && <span className="block text-[13px] text-muted">თქვენი შეთავაზებით</span>}
                        </span>
                      </span>
                    </td>
                    <td className={`${td} text-right`}>{n(c.views)}</td>
                    <td className={`${td} text-right`}>{c.applications}</td>
                    <td className={`${td} text-right`}>{c.arrived}</td>
                    <td className={`${td} whitespace-nowrap text-right`}>{c.days_listed} დღე</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className={`${card} p-5`} aria-labelledby="budgets">
          <h2 id="budgets" className="font-bold">რა ბიუჯეტს ეძებენ</h2>
          <p className="mb-4 text-[13.5px] text-muted">თვიური ბიუჯეტი განაცხადებში</p>
          <Funnel steps={data.budgets.map((b) => [b.label, b.count] as [string, number])} relative />
        </section>
      </div>

      <section className={`${card} overflow-x-auto`} aria-labelledby="recent">
        <div className="flex justify-between gap-3 px-5 pb-1 pt-4">
          <h2 id="recent" className="font-bold">ბოლო განაცხადები</h2>
          <Link href="/leasing" className="text-sm font-semibold">ყველა განაცხადი →</Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="px-5 pb-5 pt-2 text-muted">განაცხადები ჯერ არ არის.</p>
        ) : (
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr>
                <th className={th}>კოდი</th>
                <th className={th}>ავტომობილი</th>
                <th className={`${th} text-right`}>ბიუჯეტი / თვე</th>
                <th className={th}>თარიღი</th>
                <th className={th}>სტატუსი</th>
              </tr>
            </thead>
            <tbody>
              {data.recent.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className={td}>
                    {r.opened ? (
                      <Link href={`/leasing/applications/${r.code}`} className="font-bold">{r.code}</Link>
                    ) : (
                      <b className="text-muted" aria-label="კოდი დაფარულია">{r.code}</b>
                    )}
                  </td>
                  <td className={td}>{r.car}</td>
                  <td className={`${td} text-right`}>{r.budget_gel ? `${n(r.budget_gel)} ₾` : "—"}</td>
                  <td className={td}>{shortDate(r.created_at)}</td>
                  <td className={td}><Pill color={STATUS_COLOR[r.status]}>{r.status_label}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

/** One bar per day; the last seven darker. Numbers are in each bar's title
 * and in a visually hidden list for screen readers. */
function DailyBars({ daily }: { daily: Overview["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.count));
  const ticks = [0, Math.floor((daily.length - 1) / 2), daily.length - 1];
  return (
    <figure>
      <div className="flex h-[180px] items-end gap-[3px] border-b border-line" aria-hidden="true">
        {daily.map((d, i) => (
          <div
            key={d.date}
            title={`${dayLabel(d.date)}: ${d.count}`}
            className={`flex-1 rounded-t-[3px] ${i >= daily.length - 7 ? "bg-brand" : "bg-brand-tint"}`}
            style={{ height: `${Math.max(2, (d.count / max) * 100)}%` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted" aria-hidden="true">
        {ticks.map((i) => <span key={i}>{dayLabel(daily[i].date)}</span>)}
      </div>
      <figcaption className="sr-only">
        {daily.map((d) => `${dayLabel(d.date)}: ${d.count}`).join(", ")}
      </figcaption>
    </figure>
  );
}

/** Labelled horizontal bars. `relative`: against the largest value; else
 * against the first (a funnel). */
function Funnel({ steps, relative = false }: { steps: [string, number][]; relative?: boolean }) {
  const base = Math.max(1, relative ? Math.max(...steps.map((s) => s[1])) : steps[0]?.[1] ?? 1);
  return (
    <ul className="flex flex-col gap-3.5">
      {steps.map(([label, value], i) => {
        // A funnel's later steps are tiny next to views; give them a visible minimum.
        const pct = value ? Math.max(relative ? 4 : 6, (value / base) * 100) : 0;
        return (
          <li key={label}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>{label}</span>
              <b>{n(value)}</b>
            </div>
            <div className="h-2.5 rounded-full bg-block">
              <div
                className={`h-2.5 rounded-full ${relative ? "bg-brand" : ["bg-brand-tint", "bg-[#6e9ef5]", "bg-brand"][i] ?? "bg-brand"}`}
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
