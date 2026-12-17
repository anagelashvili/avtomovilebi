import { getI18n, pageMeta } from "@/lib/i18n-server";
import { TextPage } from "@/components/text-page";
import { CONTACT } from "@/lib/site";

export const generateMetadata = pageMeta("/contact", ["კონტაქტი", "Contact"]);

export default async function ContactPage() {
  const { t, label } = await getI18n();
  return (
    <TextPage title={t("კონტაქტი", "Contact")}>
      <dl className="grid gap-3 sm:grid-cols-[180px_1fr]">
        <dt className="text-muted">{t("ტელეფონი", "Phone")}</dt><dd className="font-semibold">{label(CONTACT.phone)}</dd>
        <dt className="text-muted">{t("ელ-ფოსტა", "Email")}</dt><dd className="font-semibold">{label(CONTACT.email)}</dd>
        <dt className="text-muted">{t("მისამართი", "Address")}</dt><dd className="font-semibold">{label(CONTACT.address)}</dd>
        <dt className="text-muted">{t("სამუშაო საათები", "Opening hours")}</dt><dd className="font-semibold">{label(CONTACT.hours)}</dd>
      </dl>
      <p>{t("განაცხადთან დაკავშირებით მოგვმართეთ განაცხადის კოდით (მაგ. GL-48213).", "When asking about an application, please give its code (e.g. GL-48213).")}</p>
    </TextPage>
  );
}
