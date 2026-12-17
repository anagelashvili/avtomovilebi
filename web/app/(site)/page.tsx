import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { BudgetChips, Chips } from "@/components/budget-chips";
import { CarGrid } from "@/components/car-cards";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { BUDGETS, CONTAINER } from "@/lib/site";
import { getCars, getCompanies } from "@/lib/api";
import { n } from "@/lib/format";

const STEPS = [
  { title: "აირჩიეთ ავტომობილი", text: "შეადარეთ ფასი, თვიური გადასახადი და ლიზინგის პირობები." },
  { title: "გააგზავნეთ განაცხადი", text: "საკმარისია სახელი, მობილური და სასურველი ბიუჯეტი." },
  { title: "მიიღეთ კოდი", text: "კომპანიაში მისვლისას დაასახელეთ კოდი — მხოლოდ მაშინ ხედავს კომპანია თქვენს მონაცემებს." },
];

/** Height of each logo file in the partner row, px. The files differ in
 * shape and empty margins, so one height would make some logos look twice as
 * big as others; these give them all about the same visual weight. */
const LOGO_HEIGHT: Record<string, number> = {
  "demo-premium-leasing": 36,
  "demo-liberty": 73,
  "demo-mogo": 41,
  "demo-tera": 58,
  "demo-tbc-leasing": 64,
  "demo-silk": 38,
  "demo-skapi": 128,
  "demo-centrali": 47,
  "demo-dizi": 48,
};

const h2 = "text-[23px] font-extrabold sm:text-[28px]";
const arrow = (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Short and simple: photo, headline, monthly budget buttons and the
 * financing form; the cars for that budget; partners; how it works. */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#0b1220]">
        <Image src="/hero.jpg" alt="" fill priority quality={90} sizes="100vw" className="-z-20 object-cover object-[58%_50%]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,14,26,.78)_0%,rgba(8,14,26,.45)_35%,rgba(8,14,26,.92)_75%)] lg:bg-[linear-gradient(90deg,rgba(8,14,26,.9)_0%,rgba(8,14,26,.62)_45%,rgba(8,14,26,.18)_78%,rgba(8,14,26,.4)_100%)]"
        />
        <div className={`${CONTAINER} grid gap-8 pb-10 pt-12 lg:min-h-[648px] lg:grid-cols-[1.15fr_430px] lg:items-center lg:gap-16 lg:py-16`}>
          <div className="min-w-0 text-white">
            <h1 className="text-[35px] font-black leading-[1.12] sm:text-[52px] lg:text-[64px]">
              შენი ავტომობილი,
              <br />
              შენი ბიუჯეტი
            </h1>
            <p className="mb-7 mt-4 text-[17px] text-[#dce4f0] sm:mb-9 sm:text-xl">ხელმისაწვდომი ავტომობილები და ლიზინგი</p>
            <b className="mb-3 block text-sm font-semibold text-[#c9d8f5]">თვიური გადასახადი</b>
            <Suspense fallback={<Chips path="/" anchor="cars" />}>
              <BudgetChips path="/" anchor="cars" fillForm />
            </Suspense>
          </div>
          <LeadForm target={{ kind: "general" }} intro="შეავსეთ სამი ველი — განაცხადი შესაბამის პარტნიორ კომპანიებს გადაეცემა." />
        </div>
      </section>

      <section id="cars" aria-labelledby="cars-title" className="scroll-mt-4 bg-block py-10 lg:py-16">
        <div className={CONTAINER}>
          <Suspense fallback={<div aria-busy="true" className="h-[520px] animate-pulse rounded-lg bg-card" />}>
            <BudgetCars searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <Partners />

      <section aria-labelledby="how-title" className="py-12 lg:py-16">
        <div className={CONTAINER}>
          <h2 id="how-title" className={`${h2} mb-6 sm:mb-7`}>როგორ მუშაობს</h2>
          <ol className="grid md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`py-4 md:px-7 md:py-0 ${i ? "border-t border-line md:border-l md:border-t-0" : "md:pl-0"}`}>
                <span className="block text-[30px] font-black leading-none text-brand sm:text-[44px]">0{i + 1}</span>
                <b className="mb-1 mt-3 block text-lg">{s.title}</b>
                <span className="text-muted">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <StickyApply />
    </>
  );
}

/** The cars for the chosen monthly budget (cheapest first). */
async function BudgetCars({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).monthly;
  const monthly = typeof raw === "string" && BUDGETS.includes(Number(raw)) ? Number(raw) : null;
  const { results } = await getCars(`sort=monthly${monthly ? `&monthly_max=${monthly}` : ""}`);
  const all = monthly ? `/cars?monthly_max=${monthly}` : "/cars";
  return (
    <>
      <div className="mb-5 flex items-baseline justify-between gap-3 sm:mb-6">
        <h2 id="cars-title" className={h2}>{monthly ? `${n(monthly)} ₾-მდე თვეში` : "ხელმისაწვდომი ავტომობილები"}</h2>
        <Link href={all} className="hidden items-center gap-2 whitespace-nowrap font-semibold sm:inline-flex">ყველა ავტომობილი {arrow}</Link>
      </div>
      {results.length ? (
        <CarGrid cars={results.slice(0, 3)} row />
      ) : (
        <p className="rounded-lg border border-line bg-card p-6 text-muted">ამ ბიუჯეტით ავტომობილი ჯერ არ არის. სცადეთ სხვა თანხა ან გამოგვიგზავნეთ განაცხადი.</p>
      )}
      <Link
        href={all}
        className="mt-5 flex min-h-12 items-center justify-center rounded-md border border-line bg-card font-semibold text-ink sm:hidden"
      >
        ყველა ავტომობილი
      </Link>
    </>
  );
}

/** Partner logos in one row; each opens the company's showroom. */
async function Partners() {
  const partners = (await getCompanies()).filter((c) => c.is_leasing).slice(0, 5);
  if (!partners.length) return null;
  return (
    <section aria-labelledby="partners" className="pt-12 lg:pt-16">
      <div className={CONTAINER}>
        <div className="mb-5 flex items-baseline justify-between gap-3 sm:mb-6">
          <h2 id="partners" className={h2}>ლიზინგ კომპანიები</h2>
          <Link href="/companies" className="inline-flex items-center gap-2 whitespace-nowrap font-semibold">ყველა კომპანია {arrow}</Link>
        </div>
        <ul className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-5">
          {partners.map((c) => (
            <li key={c.code}>
              <Link
                href={`/companies/${c.code}`}
                aria-label={c.name}
                title={c.name}
                className="flex h-14 items-center justify-center overflow-hidden rounded-lg border border-line bg-white px-3 font-bold text-[#14243b] hover:border-brand sm:h-20"
              >
                {c.logo ? (
                  <span className="relative w-[180px] flex-none max-sm:scale-[.7]" style={{ height: LOGO_HEIGHT[c.code] ?? 44 }}>
                    <Image src={c.logo} alt="" fill sizes="360px" className="object-contain" />
                  </span>
                ) : (
                  c.name
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
