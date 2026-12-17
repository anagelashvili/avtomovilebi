import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import { TextPage } from "@/components/text-page";

export const generateMetadata = pageMeta("/dealers", ["დილერებისთვის", "For dealers"]);

export default async function DealersPage() {
  const { t } = await getI18n();
  return (
    <TextPage title={t("დილერებისთვის", "For dealers")}>
      <p>{t("განათავსეთ თქვენი ავტომობილები და მყიდველები ნახავენ ლიზინგის შეთავაზებებს სხვადასხვა კომპანიიდან.", "List your cars and buyers will see leasing offers from different companies.")}</p>
      <ol className="flex list-decimal flex-col gap-2 pl-5">
        <li>{t("ყოველ დილით მიიღებთ მეილს Excel-ის შაბლონით.", "Every morning you get an email with an Excel template.")}</li>
        <li>{t("ატვირთეთ შევსებული Excel. სისტემა შეამოწმებს ფაილს და გაჩვენებთ შეცდომებს სტრიქონების მიხედვით.", "Upload the completed Excel file. The system checks it and shows any errors row by row.")}</li>
        <li>{t("დაამატეთ ფოტოები თითოეულ ავტომობილს. პირველი ფოტო მთავარია.", "Add photos to each car. The first one is the main photo.")}</li>
        <li>{t("ფოტოიანი ავტომობილები გამოჩნდება საიტზე.", "Cars with photos appear on the site.")}</li>
      </ol>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/partner" className="inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-bold text-white hover:bg-brand-dark">{t("გახდით პარტნიორი", "Become a partner")}</Link>
        <Link href="/login" className="inline-flex min-h-11 items-center rounded-md border-[1.5px] border-brand px-5 font-semibold text-brand">{t("უკვე პარტნიორი ხართ? შესვლა", "Already a partner? Log in")}</Link>
      </div>
    </TextPage>
  );
}
