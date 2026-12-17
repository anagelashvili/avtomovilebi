import { getI18n, pageMeta } from "@/lib/i18n-server";
import { AuthCard } from "@/components/auth-card";
import { PartnerForm } from "./partner-form";

export const generateMetadata = pageMeta("/partner", ["გახდით პარტნიორი", "Become a partner"], {
  description: [
    "დილერებისა და ლიზინგ კომპანიებისთვის: განათავსეთ ავტომობილები და შეთავაზებები avtomobilebi.ge-ზე.",
    "For dealers and leasing companies: list your cars and offers on avtomobilebi.ge.",
  ],
});

export default async function PartnerPage() {
  const { t } = await getI18n();
  return (
    <AuthCard
      wide
      title={t("გახდით პარტნიორი", "Become a partner")}
      subtitle={t(
        "შეავსეთ ფორმა. ჩვენი გუნდი დაგიკავშირდებათ, და ხელშეკრულების შემდეგ ელ-ფოსტაზე მიიღებთ ბმულს ანგარიშის გასააქტიურებლად.",
        "Fill in the form. Our team will contact you, and after the agreement is signed you will get a link by email to activate your account.",
      )}
    >
      <PartnerForm />
    </AuthCard>
  );
}
