import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import { CompanyCard } from "@/components/company-card";
import { getCompanies } from "@/lib/api";
import { CONTAINER } from "@/lib/site";

export const generateMetadata = pageMeta("/companies", ["ლიზინგ კომპანიები", "Leasing companies"]);

export default async function CompaniesPage() {
  const { t } = await getI18n();
  const companies = await getCompanies();
  return (
    <div className={`${CONTAINER} pb-16 pt-6 sm:pt-8`}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">{t("მთავარი", "Home")}</Link> / {t("ლიზინგ კომპანიები", "Leasing companies")}
      </nav>
      <h1 className="text-[28px] font-bold sm:text-[32px]">{t("ლიზინგ კომპანიები", "Leasing companies")}</h1>
      <p className="mb-6 mt-1 text-muted">{t("აირჩიეთ კომპანია და ნახეთ მისი ავტომობილები და შეთავაზებები.", "Choose a company to see its cars and offers.")}</p>
      {companies.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {companies.map((c) => <CompanyCard key={c.code} company={c} />)}
        </div>
      ) : (
        <p className="text-muted">{t("კომპანიები მალე დაემატება.", "Companies will be added soon.")}</p>
      )}
    </div>
  );
}
