import Link from "next/link";
import { CarGrid } from "@/components/car-cards";
import { CompanyCard } from "@/components/company-card";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { SearchBar } from "@/components/search-bar";
import { getCars, getCompanies } from "@/lib/api";

const STEPS = [
  { title: "აირჩიეთ ავტომობილი", text: "შეადარეთ ფასი, თვიური გადასახადი და ლიზინგის პირობები." },
  { title: "გააგზავნეთ განაცხადი", text: "საკმარისია სახელი, მობილური და სასურველი ბიუჯეტი." },
  { title: "მიიღეთ კოდი", text: "კომპანიაში მისვლისას დაასახელეთ კოდი — მხოლოდ მაშინ ხედავს კომპანია თქვენს მონაცემებს." },
];

const h2 = "text-[22px] font-bold sm:text-[26px]";

export default async function Home() {
  const [{ results: cars }, companies] = await Promise.all([getCars("sort=monthly"), getCompanies()]);
  const partners = companies.filter((c) => c.is_leasing).slice(0, 5);

  return (
    <>
      <section className="bg-block">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-[72px]">
          <div>
            <h1 className="text-[31px] font-bold leading-tight sm:text-[46px]">
              შენი ავტომობილი,
              <br />
              შენი ბიუჯეტი
            </h1>
            <p className="mb-6 mt-3 text-[17px] text-muted sm:mb-8 sm:mt-4 sm:text-xl">ხელმისაწვდომი ავტომობილები და ლიზინგი</p>
            <Link
              href="/cars"
              className="inline-flex min-h-12 items-center justify-center rounded-[10px] bg-brand px-7 font-semibold text-white hover:bg-brand-dark hover:text-white max-sm:w-full max-sm:border max-sm:border-brand max-sm:bg-white max-sm:text-brand"
            >
              ავტომობილების ნახვა
            </Link>
          </div>
          <LeadForm target={{ kind: "general" }} intro="შეავსეთ სამი ველი — განაცხადი შესაბამის პარტნიორ კომპანიებს გადაეცემა." />
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 pb-24 sm:px-8 lg:pb-16">
        {partners.length > 0 && (
          <section aria-labelledby="partners" className="pt-10 lg:pt-16">
            <div className="mb-5 flex items-baseline justify-between gap-3">
              <h2 id="partners" className={h2}>პარტნიორი კომპანიები</h2>
              <Link href="/companies" className="whitespace-nowrap font-semibold">ყველა კომპანია</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
              {partners.map((c, i) => (
                // Phones: three; the rest are one tap away.
                <div key={c.code} className={i >= 3 ? "max-sm:hidden" : undefined}>
                  <CompanyCard company={c} />
                </div>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="available" className="pt-10 lg:pt-16">
          <h2 id="available" className={`${h2} mb-5`}>ხელმისაწვდომი ავტომობილები</h2>
          <SearchBar className="mx-auto mb-6 max-w-[760px] lg:mb-7" />
          <CarGrid cars={cars.slice(0, 3)} />
          <div className="mt-6 text-center lg:mt-7">
            <Link
              href="/cars"
              className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-brand bg-white px-6 font-semibold max-sm:w-full"
            >
              ყველა ავტომობილი
            </Link>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className="scroll-mt-4 pt-10 lg:pt-16">
          <div className="rounded-2xl bg-block p-5 sm:p-10">
            <h2 id="how-title" className={`${h2} mb-5 sm:mb-6`}>როგორ მუშაობს</h2>
            <ol className="grid gap-5 md:grid-cols-3 md:gap-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3.5">
                  <span className="inline-flex size-9 flex-none items-center justify-center rounded-full border border-line bg-white font-bold text-brand">
                    {i + 1}
                  </span>
                  <div>
                    <b className="block">{s.title}</b>
                    <span className="text-[14.5px] text-muted">{s.text}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
      <StickyApply />
    </>
  );
}
