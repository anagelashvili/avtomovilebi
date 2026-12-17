import { getI18n, pageMeta } from "@/lib/i18n-server";
import { Pending, TextPage } from "@/components/text-page";

export const generateMetadata = pageMeta("/terms", ["წესები და პირობები", "Terms and conditions"]);

export default async function TermsPage() {
  const { t } = await getI18n();
  return (
    <TextPage title={t("წესები და პირობები", "Terms and conditions")}>
      <Pending>{t("[საიტის გამოყენების წესები და პირობები — იურისტთან შესათანხმებელი ტექსტი.]", "[Terms of use: text to be agreed with a lawyer.]")}</Pending>
    </TextPage>
  );
}
