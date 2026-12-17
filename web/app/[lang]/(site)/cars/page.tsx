import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import { Suspense } from "react";
import { CarGrid } from "@/components/car-cards";
import { Select } from "@/components/select";
import { SortSelect } from "@/components/sort-select";
import { getCars, getFilters, type Filters } from "@/lib/api";
import { CONTAINER } from "@/lib/site";

export const generateMetadata = pageMeta("/cars", ["ავტომობილები ლიზინგით", "Cars on lease"]);

const PAGE_SIZE = 12;
const KEYS = ["make", "body", "fuel", "price_min", "price_max", "year_min", "year_max", "monthly_max", "company", "seller", "sort", "page"];

type Params = Record<string, string | string[] | undefined>;

/** Keeps only known filters, in a stable order, so equal filters share a cache entry. */
function toQuery(sp: Params, overrides: Record<string, string | null> = {}) {
  const q = new URLSearchParams();
  for (const key of KEYS) {
    if (key in overrides) {
      if (overrides[key]) q.append(key, overrides[key]!);
      continue;
    }
    for (const v of [sp[key] ?? []].flat().sort()) if (v) q.append(key, v);
  }
  return q.toString();
}

export default async function CarsPage({ searchParams }: PageProps<"/[lang]/cars">) {
  const { t } = await getI18n();
  return (
    <div className={`${CONTAINER} pb-16 pt-6 sm:pt-8`}>
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">{t("მთავარი", "Home")}</Link> / {t("ავტომობილები", "Cars")}
      </nav>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalog({ searchParams }: { searchParams: Promise<Params> }) {
  const { t, cars } = await getI18n();
  const sp = await searchParams;
  const [data, filters] = await Promise.all([getCars(toQuery(sp)), getFilters()]);
  const page = Number(sp.page) || 1;
  const pages = Math.max(1, Math.ceil(data.count / PAGE_SIZE));
  const filtered = KEYS.some((k) => k !== "sort" && k !== "page" && sp[k]);

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold sm:text-[32px]">{t("ავტომობილები ლიზინგით", "Cars on lease")}</h1>
          <p className="mt-1 text-muted">{t(`ნაპოვნია ${cars(data.count)}`, `${cars(data.count)} found`)}</p>
        </div>
        <SortSelect value={String(sp.sort ?? "new")} />
      </div>
      <FilterBar sp={sp} filters={filters} filtered={filtered} />
      {data.count === 0 ? (
        <div className="rounded-lg border border-line bg-card p-8 text-center">
          <b>{t("ამ ფილტრით ავტომობილი ვერ მოიძებნა.", "No cars match these filters.")}</b>
          <div className="mt-2"><Link href="/cars" className="font-semibold">{t("ფილტრის გასუფთავება", "Clear filters")}</Link></div>
        </div>
      ) : (
        <CarGrid cars={data.results} />
      )}
      {pages > 1 && (
        <nav aria-label={t("გვერდები", "Pages")} className="flex flex-wrap justify-center gap-2 pt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/cars?${toQuery(sp, { page: p === 1 ? null : String(p) })}`}
              aria-current={p === page ? "page" : undefined}
              className={`flex size-11 items-center justify-center rounded-md font-semibold ${
                p === page ? "bg-brand text-white hover:text-white" : "border border-line bg-card text-ink"
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

const field = "mt-1.5 min-h-12 w-full rounded-md border border-field bg-card px-3.5 font-normal placeholder:text-[#8a97a8]";

/** Short and optional: price, monthly payment and make. */
async function FilterBar({ sp, filters, filtered }: { sp: Params; filters: Filters; filtered: boolean }) {
  const { t, to } = await getI18n();
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  return (
    <form
      action={to("/cars")}
      role="search"
      className="my-6 grid gap-3 rounded-lg border border-line bg-block p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
    >
      {sp.sort && <input type="hidden" name="sort" value={str("sort")} />}
      <label className="text-[13.5px] font-semibold">
        {t("ფასი, მდე (₾)", "Price, up to (₾)")}
        <input name="price_max" defaultValue={str("price_max")} inputMode="numeric" placeholder={t("ნებისმიერი", "Any")} className={field} />
      </label>
      <label className="text-[13.5px] font-semibold">
        {t("თვიური გადასახადი, მდე (₾)", "Monthly payment, up to (₾)")}
        <input name="monthly_max" defaultValue={str("monthly_max")} inputMode="numeric" placeholder={t("ნებისმიერი", "Any")} className={field} />
      </label>
      <Select
        key={`make-${str("make")}`}
        label={t("მარკა", "Make")}
        labelClassName="text-[13.5px] font-semibold"
        name="make"
        defaultValue={str("make")}
        options={[{ value: "", label: t("ყველა", "All") }, ...filters.makes.map((m) => ({ value: m, label: m }))]}
      />
      <div className="flex items-center gap-3">
        <button className="min-h-12 flex-1 rounded-md bg-brand px-8 font-semibold text-white hover:bg-brand-dark">{t("ნახვა", "Show")}</button>
        {filtered && <Link href="/cars" className="whitespace-nowrap text-sm font-semibold">{t("გასუფთავება", "Clear")}</Link>}
      </div>
    </form>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-busy="true" className="mt-4 flex flex-col gap-5">
      <div className="h-10 w-80 animate-pulse rounded bg-block" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-[360px] animate-pulse rounded-lg bg-block" />
        ))}
      </div>
    </div>
  );
}
