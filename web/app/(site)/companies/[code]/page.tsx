import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarGrid } from "@/components/car-cards";
import { CompanyAvatar, cars as carsLabel } from "@/components/company-card";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { SearchBar } from "@/components/search-bar";
import { ShareLink } from "@/components/share-link";
import { getCars, getCompany } from "@/lib/api";
import { gel } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/companies/[code]">): Promise<Metadata> {
  const company = await getCompany((await params).code);
  return company
    ? { title: company.name, description: `${company.name} — ავტომობილები და ლიზინგის შეთავაზებები.` }
    : { title: "კომპანია ვერ მოიძებნა" };
}

export default function CompanyPage({ params, searchParams }: PageProps<"/companies/[code]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-28 pt-6 sm:px-8 sm:pt-8 lg:pb-16">
      <Suspense fallback={<div aria-busy="true" className="h-[400px] animate-pulse rounded-[14px] bg-block" />}>
        <CompanyView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const num = (v: unknown) => (typeof v === "string" && /^\d+$/.test(v) ? v : "");

/** The company's "digital showroom": who they are, their prices and terms,
 * a financing request, then their cars. Its address is a permanent link. */
async function CompanyView({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const company = await getCompany(code);
  if (!company) notFound();
  const price = num(sp.price_max);
  const monthly = num(sp.monthly_max);
  const query = new URLSearchParams({ seller: code, sort: "monthly" });
  if (price) query.set("price_max", price);
  if (monthly) query.set("monthly_max", monthly);
  const { results, count } = await getCars(query.toString());

  const facts: [string, string][] = [
    ["აქტიური ავტომობილები", company.cars_count ? carsLabel(company.cars_count) : "—"],
    [
      "ფასები",
      company.price_min != null
        ? company.price_min === company.price_max
          ? gel(company.price_min)
          : `${gel(company.price_min)} – ${gel(company.price_max ?? company.price_min)}`
        : "—",
    ],
    ["თვიური გადასახადი", company.monthly_min != null ? `${gel(company.monthly_min)}-დან` : "—"],
  ];

  return (
    <>
      <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">მთავარი</Link> /{" "}
        <Link href="/companies" className="text-muted hover:text-brand">ლიზინგ კომპანიები</Link> / {company.name}
      </nav>

      <section className="rounded-[14px] border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <CompanyAvatar company={company} size={76} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] font-bold leading-tight">{company.name}</h1>
            {company.description && <p className="mt-1.5 max-w-[680px] text-muted">{company.description}</p>}
          </div>
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded-[10px] bg-block px-4 py-3">
              <dt className="text-[13.5px] text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        {company.financing_terms && (
          <div className="mt-6">
            <h2 className="mb-1.5 font-bold">დაფინანსების ძირითადი პირობები</h2>
            <p className="whitespace-pre-line">{company.financing_terms}</p>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#apply" className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-brand px-6 font-semibold text-white hover:bg-brand-dark hover:text-white max-sm:w-full">
            დაფინანსების მოთხოვნა
          </a>
          <ShareLink path={`/companies/${company.code}`} title={company.name} />
        </div>
      </section>

      <section aria-labelledby="cars" className="pt-10">
        <h2 id="cars" className="mb-5 text-[22px] font-bold sm:text-[26px]">{company.name}-ის ავტომობილები</h2>
        <SearchBar action={`/companies/${company.code}`} price={price} monthly={monthly} className="mb-6 max-w-[760px]" />
        {results.length ? (
          <>
            <CarGrid cars={results} more />
            {count > results.length && (
              <p className="mt-6 text-center">
                <Link href={`/cars?seller=${company.code}`} className="font-semibold">ყველა {count} ავტომობილის ნახვა →</Link>
              </p>
            )}
          </>
        ) : (
          <p className="rounded-[14px] border border-line bg-white p-6 text-muted">
            {price || monthly ? "ამ ფილტრით ავტომობილი ვერ მოიძებნა." : "ამ კომპანიას ჯერ ავტომობილები არ აქვს განთავსებული."}
          </p>
        )}
      </section>

      <section aria-label="განაცხადი" className="mx-auto max-w-[560px] pt-12">
        <LeadForm target={{ kind: "company", company: company.code }} intro={`განაცხადი გაეგზავნება კომპანიას ${company.name}.`} />
      </section>
      <StickyApply />
    </>
  );
}
