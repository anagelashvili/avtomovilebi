import type { Metadata } from "next";
import Link from "next/link";
import { CompanyCard } from "@/components/company-card";
import { getCompanies } from "@/lib/api";
import { CONTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "ლიზინგ კომპანიები" };

export default async function CompaniesPage() {
  const companies = await getCompanies();
  return (
    <div className={`${CONTAINER} pb-16 pt-6 sm:pt-8`}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">მთავარი</Link> / ლიზინგ კომპანიები
      </nav>
      <h1 className="text-[28px] font-bold sm:text-[32px]">ლიზინგ კომპანიები</h1>
      <p className="mb-6 mt-1 text-muted">აირჩიეთ კომპანია და ნახეთ მისი ავტომობილები და შეთავაზებები.</p>
      {companies.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {companies.map((c) => <CompanyCard key={c.code} company={c} />)}
        </div>
      ) : (
        <p className="text-muted">კომპანიები მალე დაემატება.</p>
      )}
    </div>
  );
}
