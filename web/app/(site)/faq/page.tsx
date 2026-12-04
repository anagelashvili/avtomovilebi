import type { Metadata } from "next";
import Link from "next/link";
import { Pending, TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "ხშირად დასმული კითხვები" };

// Answers describe how the site works; questions about prices, terms and
// documents are for the partner companies to answer (see Pending below).
const GROUPS = [
  {
    title: "განაცხადი",
    items: [
      {
        q: "როგორ გავაგზავნო განაცხადი?",
        a: "შეავსეთ ფორმა „დაფინანსების მოთხოვნა“: სახელი და გვარი, მობილური და სასურველი ბიუჯეტი. ფორმა არის მთავარ გვერდზე, კომპანიის გვერდზე და ავტომობილის გვერდზე.",
      },
      {
        q: "ვის მიდის ჩემი განაცხადი?",
        a: "ავტომობილის გვერდიდან — იმ კომპანიას, ვისიც ავტომობილია. კომპანიის გვერდიდან — ამ კომპანიას. მთავარი გვერდიდან — პარტნიორ კომპანიებს, რომელთა შეთავაზებებიც თქვენს ბიუჯეტს შეესაბამება.",
      },
      {
        q: "რა არის განაცხადის კოდი?",
        a: "კოდს (მაგ. GL-48213) მიიღებთ SMS-ით. კომპანიაში მისვლისას დაასახელეთ კოდი და განაცხადის თავიდან შევსება აღარ დაგჭირდებათ.",
      },
      {
        q: "შემიძლია ერთი და იგივე განაცხადის ხელახლა გაგზავნა?",
        a: "სანამ განაცხადი განხილვის პროცესშია, იგივე კომპანიასთან განმეორებითი განაცხადი არ გაიგზავნება. სტატუსს ნახავთ გვერდზე „ჩემი განაცხადები“.",
      },
    ],
  },
  {
    title: "დაფინანსება",
    items: [
      {
        q: "ვინ ამტკიცებს დაფინანსებას?",
        a: "საბოლოო გადაწყვეტილებას იღებს პარტნიორი ლიზინგ კომპანია. საიტზე მითითებული თვიური გადასახადი სავარაუდოა.",
      },
      {
        q: "რამდენი ღირს საიტით სარგებლობა?",
        a: "მომხმარებლისთვის საიტით სარგებლობა უფასოა.",
      },
    ],
  },
  {
    title: "მონაცემები",
    items: [
      {
        q: "ვინ ხედავს ჩემს მონაცემებს?",
        a: "მხოლოდ ის კომპანია, რომელსაც განაცხადი გაეგზავნა. თქვენს ტელეფონის ნომერს კომპანია ხედავს მას შემდეგ, რაც კოდს შეიყვანს; მანამდე — მხოლოდ სახელს.",
      },
      {
        q: "როგორ ინახება ჩემი მონაცემები?",
        a: "ტელეფონის ნომერი დაშიფრულად ინახება. მონაცემები გადაეცემა მხოლოდ თქვენი თანხმობით.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <TextPage title="ხშირად დასმული კითხვები">
      {GROUPS.map((g) => (
        <section key={g.title} className="flex flex-col gap-2.5">
          <h2 className="text-lg font-bold">{g.title}</h2>
          {g.items.map(({ q, a }) => (
            <details key={q} className="group rounded-[10px] border border-line px-4 py-3 open:bg-block">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                <span className="flex items-center justify-between gap-3">
                  {q}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flex-none transition-transform group-open:rotate-180">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <p className="mt-2">{a}</p>
            </details>
          ))}
        </section>
      ))}
      <Pending>[შესავსებია: კითხვები პირობებზე, ვადებსა და საჭირო დოკუმენტებზე — პარტნიორი კომპანიების პასუხებით]</Pending>
      <p>
        ვერ იპოვეთ პასუხი? <Link href="/contact" className="font-semibold">დაგვიკავშირდით</Link>.
      </p>
    </TextPage>
  );
}
