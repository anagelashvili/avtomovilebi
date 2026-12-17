import { getI18n } from "@/lib/i18n-server";
import Link from "@/components/link";
import { CONTAINER } from "@/lib/site";

/** Simple content page with the site's breadcrumb and card look. */
export async function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = await getI18n();
  return (
    <div className={`${CONTAINER} pb-16 pt-8`}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">{t("მთავარი", "Home")}</Link> / {title}
      </nav>
      <h1 className="mb-5 text-[28px] font-bold">{title}</h1>
      <div className="flex max-w-3xl flex-col gap-4 rounded-lg border border-line bg-card p-6 leading-relaxed sm:p-8">{children}</div>
    </div>
  );
}

/** Marks text that the business still has to supply. */
export function Pending({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-dashed border-field bg-block px-4 py-3 text-muted">{children}</p>;
}
