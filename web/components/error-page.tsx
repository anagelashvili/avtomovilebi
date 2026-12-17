"use client"; // Error boundaries must be Client Components

import { useI18n } from "@/components/lang-provider";
import Link from "@/components/link";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">{t("რაღაც შეცდომა მოხდა", "Something went wrong")}</h1>
        <p className="mt-2 text-muted">{t("გვერდი ვერ ჩაიტვირთა. სცადეთ თავიდან ან დაბრუნდით მთავარ გვერდზე.", "The page could not be loaded. Try again or go back to the home page.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={() => retry()} className="inline-flex min-h-11 items-center rounded-md bg-brand px-5 font-bold text-white hover:bg-brand-dark">
            {t("თავიდან ცდა", "Try again")}
          </button>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md border-[1.5px] border-brand px-5 font-semibold text-brand hover:bg-brand-soft">
            {t("მთავარი გვერდი", "Home page")}
          </Link>
        </div>
      </div>
    </main>
  );
}
