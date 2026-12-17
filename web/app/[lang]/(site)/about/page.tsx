import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import type { Text } from "@/lib/i18n";
import { CONTAINER } from "@/lib/site";

export const generateMetadata = pageMeta("/about", ["ჩვენ შესახებ", "About us"]);

const CARDS: { title: Text; text: Text }[] = [
  { title: ["მარტივი", "Simple"], text: ["ერთი ფორმა: სახელი, მობილური და სასურველი ბიუჯეტი.", "One form: name, mobile and budget."] },
  { title: ["ხელმისაწვდომი", "Affordable"], text: ["ავტომობილები და ლიზინგის შეთავაზებები სხვადასხვა პარტნიორი კომპანიისგან ერთ ადგილას.", "Cars and leasing offers from different partner companies in one place."] },
  { title: ["გამჭვირვალე", "Transparent"], text: ["ფასი, თვიური გადასახადი, შენატანი და ვადა ჩანს განაცხადის გაგზავნამდე.", "You see the price, monthly payment, down payment and term before you apply."] },
];

export default async function AboutPage() {
  const { t, label } = await getI18n();
  return (
    <div className={`${CONTAINER} pb-16 pt-8`}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">{t("მთავარი", "Home")}</Link> / {t("ჩვენ შესახებ", "About us")}
      </nav>
      <h1 className="text-[30px] font-bold">{t("ჩვენ შესახებ", "About us")}</h1>
      <p className="mt-3 max-w-[680px] text-lg text-muted">
        {t(
          "avtomobilebi.ge გეხმარებათ, იპოვოთ ხელმისაწვდომი ავტომობილი და გააგზავნოთ დაფინანსების განაცხადი პარტნიორ ლიზინგ კომპანიებთან.",
          "avtomobilebi.ge helps you find an affordable car and send a financing application to partner leasing companies.",
        )}
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => (
          <li key={c.title[0]} className="rounded-lg border border-line bg-card p-6">
            <h2 className="text-lg font-bold">{label(c.title)}</h2>
            <p className="mt-1.5 text-muted">{label(c.text)}</p>
          </li>
        ))}
      </ul>
      <Link href="/cars" className="mt-8 inline-flex min-h-12 items-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-dark hover:text-white">
        {t("ავტომობილების ნახვა", "See cars")}
      </Link>
    </div>
  );
}
