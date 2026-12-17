import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth-card";
import { LoginForm } from "./login-form";

export const generateMetadata = pageMeta("/login", ["შესვლა", "Log in"]);

export default async function LoginPage() {
  const { t } = await getI18n();
  return (
    <AuthCard title={t("შესვლა", "Log in")} subtitle={t("დილერებისა და ლიზინგ კომპანიებისთვის.", "For dealers and leasing companies.")}>
      <Suspense>
        <LoginForm />
      </Suspense>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Link href="/password/forgot" className="font-semibold text-brand">{t("დაგავიწყდათ პაროლი?", "Forgot your password?")}</Link>
        <p className="text-muted">
          {t("ჯერ არ ხართ პარტნიორი?", "Not a partner yet?")}{" "}
          <Link href="/partner" className="font-semibold text-brand">{t("გახდით პარტნიორი", "Become a partner")}</Link>
        </p>
      </div>
    </AuthCard>
  );
}
