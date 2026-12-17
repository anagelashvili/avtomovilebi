import type { Metadata } from "next";
import Link from "next/link";
import { CONTAINER } from "@/lib/site";

export const metadata: Metadata = { title: "ჩვენ შესახებ" };

const CARDS = [
  { title: "მარტივი", text: "ერთი ფორმა: სახელი, მობილური და სასურველი ბიუჯეტი." },
  { title: "ხელმისაწვდომი", text: "ავტომობილები და ლიზინგის შეთავაზებები სხვადასხვა პარტნიორი კომპანიისგან ერთ ადგილას." },
  { title: "გამჭვირვალე", text: "ფასი, თვიური გადასახადი, შენატანი და ვადა ჩანს განაცხადის გაგზავნამდე." },
];

export default function AboutPage() {
  return (
    <div className={`${CONTAINER} pb-16 pt-8`}>
      <nav aria-label="breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">მთავარი</Link> / ჩვენ შესახებ
      </nav>
      <h1 className="text-[30px] font-bold">ჩვენ შესახებ</h1>
      <p className="mt-3 max-w-[680px] text-lg text-muted">
        avtomobilebi.ge გეხმარებათ, იპოვოთ ხელმისაწვდომი ავტომობილი და გააგზავნოთ დაფინანსების განაცხადი
        პარტნიორ ლიზინგ კომპანიებთან.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => (
          <li key={c.title} className="rounded-lg border border-line bg-card p-6">
            <h2 className="text-lg font-bold">{c.title}</h2>
            <p className="mt-1.5 text-muted">{c.text}</p>
          </li>
        ))}
      </ul>
      <Link href="/cars" className="mt-8 inline-flex min-h-12 items-center rounded-md bg-brand px-6 font-semibold text-white hover:bg-brand-dark hover:text-white">
        ავტომობილების ნახვა
      </Link>
    </div>
  );
}
