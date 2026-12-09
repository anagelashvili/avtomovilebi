import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BudgetChips, Chips } from "@/components/budget-chips";
import { CarGrid } from "@/components/car-cards";
import { cars as carsLabel } from "@/components/company-card";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { ShareLink } from "@/components/share-link";
import { BUDGETS } from "@/lib/site";
import { getCars, getCompany, type Company } from "@/lib/api";
import { gel, n } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/companies/[code]">): Promise<Metadata> {
  const company = await getCompany((await params).code);
  return company
    ? { title: company.name, description: `${company.name} — ავტომობილები და ლიზინგის შეთავაზებები.` }
    : { title: "კომპანია ვერ მოიძებნა" };
}

const wrap = "mx-auto max-w-[1240px] px-4 sm:px-8";

export default function CompanyPage({ params, searchParams }: PageProps<"/companies/[code]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-[640px] animate-pulse bg-block" />}>
      <CompanyView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

/** Placeholders like "[ტელეფონი]" are for us to fill in, not for visitors. */
const real = (v: string) => (v && !v.startsWith("[") ? v : "");

/** The company's "digital showroom": its logo and name on a photo, its
 * prices, its own words and terms, its cars with its own offers, and a
 * request that goes straight to it. Its address is a permanent link. */
async function CompanyView({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const company = await getCompany(code);
  if (!company) notFound();
  const path = `/companies/${company.code}`;

  const facts: [string, string][] = [
    [company.cars_count ? String(company.cars_count) : "—", "აქტიური ავტომობილი"],
    [
      company.price_min != null
        ? company.price_min === company.price_max
          ? gel(company.price_min)
          : `${n(company.price_min)} – ${gel(company.price_max ?? company.price_min)}`
        : "—",
      "ფასები",
    ],
    [company.monthly_min != null ? `${gel(company.monthly_min)}-დან` : "—", "თვიური გადასახადი"],
  ];
  const contacts = [real(company.phone), real(company.email), real(company.address)].filter(Boolean);

  return (
    <>
      <section data-hero className="relative isolate overflow-hidden bg-[#0b1220]">
        <Image src="/hero.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[55%_50%]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,14,26,.75)_0%,rgba(8,14,26,.5)_45%,rgba(8,14,26,.92)_100%)] lg:bg-[linear-gradient(90deg,rgba(8,14,26,.92)_0%,rgba(8,14,26,.7)_45%,rgba(8,14,26,.25)_100%)]"
        />
        <div className={`${wrap} flex flex-col gap-6 pb-7 pt-[170px] text-white lg:min-h-[440px] lg:flex-row lg:items-end lg:gap-7 lg:pb-11 lg:pt-[140px]`}>
          <div className="flex items-end gap-4 lg:flex-1 lg:gap-7">
            <span className="relative size-[76px] flex-none overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_rgba(0,0,0,.25)] lg:size-32 lg:rounded-[18px]">
              {company.logo ? (
                <Image src={company.logo} alt="" fill sizes="128px" className="object-contain p-2.5 lg:p-4" />
              ) : (
                <span className="flex size-full items-center justify-center text-3xl font-black text-[#14243b]">{company.name[0]}</span>
              )}
            </span>
            <div className="min-w-0">
              <span className="text-[13px] text-[#c9d8f5] lg:text-sm">პარტნიორი კომპანია · avtomobilebi.ge</span>
              <h1 className="mt-0.5 text-[27px] font-black leading-tight lg:text-[52px]">{company.name}</h1>
            </div>
          </div>
          <div className="grid gap-2.5 sm:flex sm:gap-3">
            <ShareLink path={path} title={company.name} onPhoto />
            <a
              href="#apply"
              className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-[10px] bg-brand px-6 font-semibold text-white hover:bg-brand-dark hover:text-white"
            >
              დაფინანსების მოთხოვნა
            </a>
          </div>
        </div>
        <span className="absolute bottom-2 right-3 text-[11px] text-white/55">ფოტო: Yahya S. · CC BY 2.0</span>
      </section>

      <section className="border-b border-line">
        <dl className={`${wrap} grid grid-cols-2 gap-2.5 py-5 sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:py-6`}>
          {facts.map(([v, k], i) => (
            <div key={k} className={`max-sm:rounded-xl max-sm:border max-sm:border-line max-sm:px-3.5 max-sm:py-3 sm:px-7 ${i ? "sm:border-l sm:border-line" : "sm:pl-0"}`}>
              <dd className="text-base font-extrabold sm:text-2xl">{v}</dd>
              <dt className="text-[13px] text-muted sm:text-sm">{k}</dt>
            </div>
          ))}
          <p className="col-span-2 flex items-center gap-2 text-sm text-muted sm:ml-auto">avtomobilebi.ge{path}</p>
        </dl>
      </section>

      {(company.description || company.financing_terms) && (
        <section className={`${wrap} grid gap-8 pt-10 lg:grid-cols-[1.3fr_1fr]`}>
          {company.description && (
            <div>
              <h2 className="mb-2.5 text-xl font-extrabold sm:text-2xl">კომპანიის შესახებ</h2>
              <p className="whitespace-pre-line">{company.description}</p>
            </div>
          )}
          {company.financing_terms && (
            <div>
              <h2 className="mb-2.5 text-xl font-extrabold sm:text-2xl">დაფინანსების პირობები</h2>
              <p className="whitespace-pre-line">{company.financing_terms}</p>
            </div>
          )}
        </section>
      )}

      <section id="cars" aria-labelledby="cars-title" className="scroll-mt-4 py-10 lg:py-14">
        <div className={wrap}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <h2 id="cars-title" className="text-[23px] font-extrabold sm:text-[28px]">
              ავტომობილები {company.cars_count > 0 && <span className="font-semibold text-muted">· {company.cars_count}</span>}
            </h2>
            {company.cars_count > 0 && (
              <Suspense fallback={<Chips path={path} anchor="cars" tone="light" />}>
                <BudgetChips path={path} anchor="cars" tone="light" />
              </Suspense>
            )}
          </div>
          <Suspense fallback={<div aria-busy="true" className="h-[480px] animate-pulse rounded-2xl bg-block" />}>
            <ShowroomCars company={company} searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <section className="bg-block py-12 pb-28 lg:py-16">
        <div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1fr_430px] lg:gap-[72px]`}>
          <div>
            <h2 className="text-[23px] font-extrabold sm:text-[30px]">განაცხადი კომპანიას {company.name}</h2>
            <p className="mb-5 mt-3 max-w-[520px] text-[17px] text-muted">
              განაცხადი პირდაპირ კომპანიას {company.name} გაეგზავნება. საბოლოო დაფინანსებას კომპანია ამტკიცებს.
            </p>
            {contacts.length > 0 && (
              <ul className="flex flex-col gap-1.5">{contacts.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
          </div>
          <LeadForm target={{ kind: "company", company: company.code }} intro={`განაცხადი გაეგზავნება კომპანიას ${company.name}.`} />
        </div>
      </section>
      <StickyApply text="დაფინანსების მოთხოვნა" />
    </>
  );
}

/** The company's own cars for the chosen monthly budget, with its offers. */
async function ShowroomCars({
  company,
  searchParams,
}: {
  company: Company;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = (await searchParams).monthly;
  const monthly = typeof raw === "string" && BUDGETS.includes(Number(raw)) ? Number(raw) : null;
  const query = new URLSearchParams({ seller: company.code, sort: "monthly" });
  if (monthly) query.set("monthly_max", String(monthly));
  const { results, count } = await getCars(query.toString());
  if (!results.length) {
    return (
      <p className="rounded-2xl border border-line bg-card p-6 text-muted">
        {monthly
          ? `${n(monthly)} ₾-მდე თვეში ამ კომპანიას ავტომობილი ჯერ არ აქვს.`
          : `კომპანიას ${company.name} ჯერ ავტომობილები არ აქვს განთავსებული.`}
      </p>
    );
  }
  return (
    <>
      <CarGrid cars={results} company={company.name} />
      {count > results.length && (
        <p className="mt-6 text-center">
          <Link href={`/cars?seller=${company.code}`} className="font-semibold">ყველა {carsLabel(count)} →</Link>
        </p>
      )}
    </>
  );
}
