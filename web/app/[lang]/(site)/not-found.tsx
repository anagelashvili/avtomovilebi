import { getI18n } from "@/lib/i18n-server";
import Link from "@/components/link";

/** "Not found" inside the site: its layout already has the header and footer. */
export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <div className="text-6xl font-extrabold text-brand">404</div>
        <h1 className="mt-3 text-2xl font-bold">{t("გვერდი ვერ მოიძებნა", "Page not found")}</h1>
        <p className="mt-2 text-muted">{t("შესაძლოა ავტომობილი უკვე გაიყიდა ან ბმული შეცდომითაა აკრეფილი.", "The car may already be sold, or the link may be mistyped.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link href="/cars" className="inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-semibold text-white hover:bg-brand-dark hover:text-white">
            {t("ავტომობილების ნახვა", "See cars")}
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md border border-brand px-5 font-semibold hover:bg-brand-soft">
            {t("მთავარი გვერდი", "Home page")}
          </Link>
        </div>
      </div>
    </div>
  );
}
