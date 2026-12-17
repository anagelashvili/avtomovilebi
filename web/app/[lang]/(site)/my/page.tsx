import { getI18n, pageMeta } from "@/lib/i18n-server";
import { CONTAINER } from "@/lib/site";
import { MyApplications } from "./my-applications";

export const generateMetadata = pageMeta("/my", ["ჩემი განაცხადები", "My applications"], { robots: { index: false } });

export default async function MyPage() {
  const { t } = await getI18n();
  return (
    <div className={`${CONTAINER} pb-16 pt-8`}>
      <h1 className="mb-1 text-[28px] font-bold">{t("ჩემი განაცხადები", "My applications")}</h1>
      <p className="mb-6 text-muted">{t("ნახეთ, რა ეტაპზეა თქვენი განაცხადი. რეგისტრაცია არ არის საჭირო.", "See where your application stands. No registration needed.")}</p>
      <div className="max-w-3xl">
        <MyApplications />
      </div>
    </div>
  );
}
