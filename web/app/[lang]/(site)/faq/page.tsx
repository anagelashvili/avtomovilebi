import { getI18n, pageMeta } from "@/lib/i18n-server";
import Link from "@/components/link";
import { Pending, TextPage } from "@/components/text-page";
import type { Text } from "@/lib/i18n";

export const generateMetadata = pageMeta("/faq", ["ხშირად დასმული კითხვები", "FAQ"]);

// Answers describe how the site works; questions about prices, terms and
// documents are for the partner companies to answer (see Pending below).
const GROUPS: { title: Text; items: { q: Text; a: Text }[] }[] = [
  {
    title: ["განაცხადი", "Applications"],
    items: [
      {
        q: ["როგორ გავაგზავნო განაცხადი?", "How do I send an application?"],
        a: [
          "შეავსეთ ფორმა „დაფინანსების მოთხოვნა“: სახელი და გვარი, მობილური და სასურველი ბიუჯეტი. ფორმა არის მთავარ გვერდზე, კომპანიის გვერდზე და ავტომობილის გვერდზე.",
          "Fill in the “Request financing” form: name, mobile and budget. You will find it on the home page, on each company's page and on each car's page.",
        ],
      },
      {
        q: ["ვის მიდის ჩემი განაცხადი?", "Who receives my application?"],
        a: [
          "ავტომობილის გვერდიდან — იმ კომპანიას, ვისიც ავტომობილია. კომპანიის გვერდიდან — ამ კომპანიას. მთავარი გვერდიდან — პარტნიორ კომპანიებს, რომელთა შეთავაზებებიც თქვენს ბიუჯეტს შეესაბამება.",
          "From a car's page, the company whose car it is. From a company's page, that company. From the home page, the partner companies whose offers fit your budget.",
        ],
      },
      {
        q: ["რა არის განაცხადის კოდი?", "What is the application code?"],
        a: [
          "კოდს (მაგ. GL-48213) მიიღებთ SMS-ით. კომპანიაში მისვლისას დაასახელეთ კოდი და განაცხადის თავიდან შევსება აღარ დაგჭირდებათ.",
          "You get the code (e.g. GL-48213) by SMS. Give it when you visit the company and you won't have to fill in the application again.",
        ],
      },
      {
        q: ["შემიძლია ერთი და იგივე განაცხადის ხელახლა გაგზავნა?", "Can I send the same application again?"],
        a: [
          "სანამ განაცხადი განხილვის პროცესშია, იგივე კომპანიასთან განმეორებითი განაცხადი არ გაიგზავნება. სტატუსს ნახავთ გვერდზე „ჩემი განაცხადები“.",
          "While an application is being reviewed, a second one to the same company is not sent. You can see its status under “My applications”.",
        ],
      },
    ],
  },
  {
    title: ["დაფინანსება", "Financing"],
    items: [
      {
        q: ["ვინ ამტკიცებს დაფინანსებას?", "Who approves the financing?"],
        a: [
          "საბოლოო გადაწყვეტილებას იღებს პარტნიორი ლიზინგ კომპანია. საიტზე მითითებული თვიური გადასახადი სავარაუდოა.",
          "The partner leasing company makes the final decision. Monthly payments shown on the site are estimates.",
        ],
      },
      {
        q: ["რამდენი ღირს საიტით სარგებლობა?", "How much does it cost to use the site?"],
        a: [
          "მომხმარებლისთვის საიტით სარგებლობა უფასოა.",
          "The site is free for visitors.",
        ],
      },
    ],
  },
  {
    title: ["მონაცემები", "Your data"],
    items: [
      {
        q: ["ვინ ხედავს ჩემს მონაცემებს?", "Who can see my details?"],
        a: [
          "მხოლოდ ის კომპანია, რომელსაც განაცხადი გაეგზავნა. თქვენს ტელეფონის ნომერს კომპანია ხედავს მას შემდეგ, რაც კოდს შეიყვანს; მანამდე — მხოლოდ სახელს.",
          "Only the company your application was sent to. It sees your phone number after entering the code; until then, only your name.",
        ],
      },
      {
        q: ["როგორ ინახება ჩემი მონაცემები?", "How is my data stored?"],
        a: [
          "ტელეფონის ნომერი დაშიფრულად ინახება. მონაცემები გადაეცემა მხოლოდ თქვენი თანხმობით.",
          "Phone numbers are stored encrypted. Your details are shared only with your consent.",
        ],
      },
    ],
  },
];

export default async function FaqPage() {
  const { t, label } = await getI18n();
  return (
    <TextPage title={t("ხშირად დასმული კითხვები", "Frequently asked questions")}>
      {GROUPS.map((g) => (
        <section key={g.title[0]} className="flex flex-col gap-2.5">
          <h2 className="text-lg font-bold">{label(g.title)}</h2>
          {g.items.map(({ q, a }) => (
            <details key={q[0]} className="group rounded-md border border-line px-4 py-3 open:bg-block">
              <summary className="cursor-pointer list-none font-semibold marker:hidden">
                <span className="flex items-center justify-between gap-3">
                  {label(q)}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flex-none transition-transform group-open:rotate-180">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <p className="mt-2">{label(a)}</p>
            </details>
          ))}
        </section>
      ))}
      <Pending>{t("[შესავსებია: კითხვები პირობებზე, ვადებსა და საჭირო დოკუმენტებზე — პარტნიორი კომპანიების პასუხებით]", "[To be added: questions about terms, periods and required documents, answered by the partner companies]")}</Pending>
      <p>
        {t("ვერ იპოვეთ პასუხი?", "Didn't find an answer?")} <Link href="/contact" className="font-semibold">{t("დაგვიკავშირდით", "Contact us")}</Link>.
      </p>
    </TextPage>
  );
}
