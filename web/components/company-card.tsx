import Image from "next/image";
import Link from "next/link";
import type { Company } from "@/lib/api";
import { gel } from "@/lib/format";

function initial(name: string) {
  const first = name.replace(/^შპს\s+/, "").trim().charAt(0);
  // Only Latin letters get capitalised; Georgian capitals (Mtavruli) look odd here.
  return /[a-z]/.test(first) ? first.toUpperCase() : first;
}

/** The company's logo, or its initial when it has none. */
export function CompanyAvatar({ company, size = 52 }: { company: Company; size?: number }) {
  return (
    <span
      className="relative inline-flex flex-none items-center justify-center overflow-hidden rounded-[10px] border border-line bg-white font-bold text-[#14243b]"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden={company.logo ? undefined : true}
    >
      {company.logo ? (
        <Image src={company.logo} alt="" fill sizes={`${size * 2}px`} className="object-contain p-1.5" />
      ) : (
        initial(company.name)
      )}
    </span>
  );
}

export function cars(n: number) {
  return `${n} ავტომობილი`;
}

/** Logo, name, lowest price, number of cars and a link to the company. */
export function CompanyCard({ company }: { company: Company }) {
  return (
    <article className="relative flex h-full flex-col gap-3 rounded-[14px] border border-line bg-card p-[18px] transition-shadow hover:shadow-[0_10px_28px_rgba(20,36,59,.10)]">
      <CompanyAvatar company={company} />
      <div className="min-w-0">
        <h3 className="truncate font-semibold">{company.name}</h3>
        <p className="text-[13.5px] text-muted">{company.cars_count ? cars(company.cars_count) : "ლიზინგის შეთავაზებები"}</p>
        {company.price_min != null && <p className="whitespace-nowrap text-[13.5px] text-muted">ფასი {gel(company.price_min)}-დან</p>}
      </div>
      <Link href={`/companies/${company.code}`} className="mt-auto whitespace-nowrap text-[14.5px] font-semibold after:absolute after:inset-0">
        შეთავაზებების ნახვა →
      </Link>
    </article>
  );
}
