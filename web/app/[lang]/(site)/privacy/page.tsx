import { getI18n, pageMeta } from "@/lib/i18n-server";
import { Pending, TextPage } from "@/components/text-page";

export const generateMetadata = pageMeta("/privacy", ["კონფიდენციალურობა", "Privacy"]);

export default async function PrivacyPage() {
  const { t } = await getI18n();
  return (
    <TextPage title={t("კონფიდენციალურობა", "Privacy")}>
      <Pending>
        {t("[კონფიდენციალურობის პოლიტიკის ტექსტი იურისტთან შესათანხმებელია (პროექტის გეგმა, პუნქტი 9): რა მონაცემებს ვაგროვებთ, რისთვის, ვის გადაეცემა, რამდენ ხანს ინახება და როგორ შეუძლია ადამიანს მათი წაშლის მოთხოვნა.]", "[Privacy policy: text to be agreed with a lawyer (project plan, item 9): what data we collect, why, who receives it, how long it is kept and how a person can ask for it to be deleted.]")}
      </Pending>
      <p className="text-muted">
        {t("ტექნიკურად უკვე დაცულია: პირადი ნომერი და ტელეფონი ბაზაში დაშიფრულად ინახება, ლიზინგ კომპანია კლიენტის მონაცემებს ხედავს მხოლოდ კოდის შეყვანის შემდეგ, ყოველი გახსნა და სტატუსის ცვლილება ჩაიწერება.", "Already protected: ID and phone numbers are stored encrypted, a leasing company sees a client's details only after entering the code, and every opening and status change is logged.")}
      </p>
    </TextPage>
  );
}
