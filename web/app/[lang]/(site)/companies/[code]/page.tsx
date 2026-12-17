import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BudgetChips, Chips } from "@/components/budget-chips";
import { CarGrid } from "@/components/car-cards";
import { CompanyBar } from "@/components/company-bar";
import { HeroPhotos } from "@/components/hero-photos";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { ShareLink } from "@/components/share-link";
import { BUDGETS, CONTAINER } from "@/lib/site";
import { getCars, getCompany, type Company } from "@/lib/api";
import { gel, n } from "@/lib/format";
import { alternates, getI18n } from "@/lib/i18n-server";

export async function generateMetadata({ params }: PageProps<"/[lang]/companies/[code]">): Promise<Metadata> {
  const { lang, t, name } = await getI18n();
  const company = await getCompany((await params).code);
  return company
    ? {
        title: name(company.name),
        description: t(`${company.name} — ავტომობილები და ლიზინგის შეთავაზებები.`, `${name(company.name)}: cars and leasing offers.`),
        alternates: alternates(lang, `/companies/${company.code}`),
      }
    : { title: t("კომპანია ვერ მოიძებნა", "Company not found") };
}

export default function CompanyPage({ params, searchParams }: PageProps<"/[lang]/companies/[code]">) {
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
  const { t, to, name: tr } = await getI18n();
  const { code } = await params;
  const company = await getCompany(code);
  if (!company) notFound();
  const name = tr(company.name);
  const path = `/companies/${company.code}`;

  const facts: [string, string][] = [
    [company.cars_count ? String(company.cars_count) : "—", t("აქტიური ავტომობილი", company.cars_count === 1 ? "car available" : "cars available")],
    [
      company.price_min != null
        ? company.price_min === company.price_max
          ? gel(company.price_min)
          : `${n(company.price_min)} – ${gel(company.price_max ?? company.price_min)}`
        : "—",
      t("ფასები", "Prices"),
    ],
    [company.monthly_min != null ? t(`${gel(company.monthly_min)}-დან`, `from ${gel(company.monthly_min)}`) : "—", t("თვიური გადასახადი", "Monthly payment")],
  ];
  const contacts = [real(company.phone), real(company.email), tr(real(company.address))].filter(Boolean);

  // Behind the name: the company's own best cars (its three dearest with a
  // photo), never a car it doesn't sell.
  const own = await getCars(new URLSearchParams({ seller: company.code, sort: "price_desc" }).toString());
  const photos = own.results.flatMap((c) => c.photo ?? []).slice(0, 3);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#0b1220]">
        {photos.length > 0 && <HeroPhotos photos={photos} />}
        <div className={`${CONTAINER} flex flex-col gap-6 pb-7 pt-24 text-white lg:min-h-[368px] lg:flex-row lg:items-end lg:gap-7 lg:pb-11 lg:pt-16`}>
          <div className="flex items-end gap-4 lg:flex-1 lg:gap-7">
            <span className="relative size-[76px] flex-none overflow-hidden rounded-lg bg-white lg:size-32">
              {company.logo ? (
                <Image src={company.logo} alt="" fill sizes="128px" className="object-contain p-2.5 lg:p-4" />
              ) : (
                <span className="flex size-full items-center justify-center text-3xl font-black text-[#14243b]">{name[0]}</span>
              )}
            </span>
            <div className="min-w-0">
              <span className="text-[13px] text-[#c9d8f5] lg:text-sm">{t("პარტნიორი კომპანია", "Partner company")} · avtomobilebi.ge</span>
              <h1 className="mt-0.5 text-[27px] font-black leading-tight lg:text-[52px]">{name}</h1>
            </div>
          </div>
          <div className="grid gap-2.5 sm:flex sm:gap-3">
            <ShareLink path={to(path)} title={name} onPhoto />
            <a
              href="#apply"
              className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-dark hover:text-white"
            >
              {t("დაფინანსების მოთხოვნა", "Request financing")}
            </a>
          </div>
        </div>
      </section>
      <CompanyBar name={name} logo={company.logo} />

      <section className="border-b border-line">
        <dl className={`${CONTAINER} grid grid-cols-2 gap-2.5 py-5 sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:py-6`}>
          {facts.map(([v, k], i) => (
            <div key={k} className={`max-sm:rounded-lg max-sm:border max-sm:border-line max-sm:px-3.5 max-sm:py-3 sm:px-7 ${i ? "sm:border-l sm:border-line" : "sm:pl-0"}`}>
              <dd className="text-base font-extrabold sm:text-2xl">{v}</dd>
              <dt className="text-[13px] text-muted sm:text-sm">{k}</dt>
            </div>
          ))}
          <p className="col-span-2 flex items-center gap-2 text-sm text-muted sm:ml-auto">avtomobilebi.ge{to(path)}</p>
        </dl>
      </section>

      {(company.description || company.financing_terms) && (
        <section className={`${CONTAINER} grid gap-8 pt-10 lg:grid-cols-[1.3fr_1fr]`}>
          {company.description && (
            <div>
              <h2 className="mb-2.5 text-xl font-extrabold sm:text-2xl">{t("კომპანიის შესახებ", "About the company")}</h2>
              <p className="whitespace-pre-line">{company.description}</p>
            </div>
          )}
          {company.financing_terms && (
            <div>
              <h2 className="mb-2.5 text-xl font-extrabold sm:text-2xl">{t("დაფინანსების პირობები", "Financing terms")}</h2>
              <p className="whitespace-pre-line">{company.financing_terms}</p>
            </div>
          )}
        </section>
      )}

      <section id="cars" aria-labelledby="cars-title" className="scroll-mt-16 py-10 lg:py-14">
        <div className={CONTAINER}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
            <h2 id="cars-title" className="text-[23px] font-extrabold sm:text-[28px]">
              {t("ავტომობილები", "Cars")} {company.cars_count > 0 && <span className="font-semibold text-muted">· {company.cars_count}</span>}
            </h2>
            {company.cars_count > 0 && (
              <Suspense fallback={<Chips path={path} anchor="cars" tone="light" />}>
                <BudgetChips path={path} anchor="cars" tone="light" />
              </Suspense>
            )}
          </div>
          <Suspense fallback={<div aria-busy="true" className="h-[480px] animate-pulse rounded-lg bg-block" />}>
            <ShowroomCars company={company} searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <section className="bg-block py-12 lg:py-16">
        <div className={`${CONTAINER} grid items-center gap-8 lg:grid-cols-[1fr_430px] lg:gap-[72px]`}>
          <div>
            <h2 className="text-[23px] font-extrabold sm:text-[30px]">{t("განაცხადი კომპანიას", "Apply to")} {name}</h2>
            <p className="mb-5 mt-3 max-w-[520px] text-[17px] text-muted">
              {t(
                `განაცხადი პირდაპირ კომპანიას ${name} გაეგზავნება. საბოლოო დაფინანსებას კომპანია ამტკიცებს.`,
                `Your application goes straight to ${name}. The company makes the final financing decision.`,
              )}
            </p>
            {contacts.length > 0 && (
              <ul className="flex flex-col gap-1.5">{contacts.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
          </div>
          <LeadForm target={{ kind: "company", company: company.code }} intro={t(`განაცხადი გაეგზავნება კომპანიას ${name}.`, `Your application goes to ${name}.`)} />
        </div>
      </section>
      <StickyApply text={t("დაფინანსების მოთხოვნა", "Request financing")} />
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
  const { t, name, cars } = await getI18n();
  const raw = (await searchParams).monthly;
  const monthly = typeof raw === "string" && BUDGETS.includes(Number(raw)) ? Number(raw) : null;
  const query = new URLSearchParams({ seller: company.code, sort: "monthly" });
  if (monthly) query.set("monthly_max", String(monthly));
  const { results, count } = await getCars(query.toString());
  if (!results.length) {
    return (
      <p className="rounded-lg border border-line bg-card p-6 text-muted">
        {monthly
          ? t(`${gel(monthly)}-მდე თვეში ამ კომპანიას ავტომობილი ჯერ არ აქვს.`, `This company has no cars up to ${gel(monthly)} per month yet.`)
          : t(`კომპანიას ${company.name} ჯერ ავტომობილები არ აქვს განთავსებული.`, `${name(company.name)} has not listed any cars yet.`)}
      </p>
    );
  }
  return (
    <>
      <CarGrid cars={results} company={company.name} />
      {count > results.length && (
        <p className="mt-6 text-center">
          <Link href={`/cars?seller=${company.code}`} className="font-semibold">{t("ყველა", "All")} {cars(count)} →</Link>
        </p>
      )}
    </>
  );
}
