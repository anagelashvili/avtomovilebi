// The public site in Georgian (/cars) and English (/en/cars). Both texts are
// written side by side where they are used: t("ავტომობილები", "Cars").
// Server components: `await getI18n()` (lib/i18n-server.ts); client
// components: `useI18n()` (components/lang-provider.tsx).

export type Lang = "ka" | "en";
export const LANGS: Lang[] = ["ka", "en"];
/** Georgian, English. */
export type Text = readonly [ka: string, en: string];

/** A page's address in a language: "/cars" → "/en/cars". */
export function localPath(lang: Lang, href: string) {
  if (lang === "ka" || !href.startsWith("/")) return href;
  return /^\/($|[?#])/.test(href) ? `/en${href.slice(1)}` : `/en${href}`;
}

// Names and labels that come from the API in Georgian.
const NAMES: Record<string, string> = {
  "პრემიუმ ლიზინგი": "Premium Leasing",
  "თიბისი ლიზინგი": "TBC Leasing",
  "კრედო ბანკი": "Credo Bank",
  "სილქ ბანკი": "Silk Bank",
  "მისო ევრო კრედიტი": "Miso Euro Credit",
  "შპს მისო ლიდერ კრედიტი": "Miso Leader Credit LLC",
  "შპს დიზი": "Dizi LLC",
  "ბენზინი": "Petrol",
  "დიზელი": "Diesel",
  "ჰიბრიდი": "Hybrid",
  "ელექტრო": "Electric",
  "გაზი": "Gas",
  "ავტომატური": "Automatic",
  "მექანიკური": "Manual",
  "თბილისი, ქართულ-ამერიკული მეგობრობის გამზირი №3": "3 Georgian-American Friendship Avenue, Tbilisi",
};

// The API's messages to a visitor (api/core: public.py, buyer.py, accounts.py).
const MESSAGES: Record<string, string> = {
  "მიუთითეთ სახელი და გვარი.": "Enter your first and last name.",
  "მიუთითეთ მობილურის ნომერი, მაგ. 555 12 34 56.": "Enter a Georgian mobile number, e.g. 555 12 34 56.",
  "განაცხადის გასაგზავნად საჭიროა თანხმობა.": "Your consent is needed to send the application.",
  "ავტომობილი ვერ მოიძებნა.": "Car not found.",
  "კომპანია ვერ მოიძებნა.": "Company not found.",
  "ამ ეტაპზე პარტნიორი კომპანია ვერ მოიძებნა.": "No partner company is available at the moment.",
  "განაცხადი ვერ გაიგზავნა.": "The application could not be sent.",
  "თქვენი განაცხადი უკვე გაგზავნილია და განხილვის პროცესშია. სტატუსს ნახავთ გვერდზე „ჩემი განაცხადები“.":
    "Your application has already been sent and is being reviewed. See its status under “My applications”.",
  "თუ ამ ნომრით განაცხადი გაქვთ, კოდი SMS-ით გამოგიგზავნეთ.": "If there is an application with this number, we have sent you a code by SMS.",
  "კოდი არასწორია ან ვადა გაუვიდა.": "The code is wrong or has expired.",
  "საჭიროა ტელეფონის დადასტურება.": "Please confirm your phone number.",
  "საიდენტიფიკაციო კოდი 9 ან 11 ციფრია.": "The company ID has 9 or 11 digits.",
  "მოთხოვნა ვერ გაიგზავნა.": "The request could not be sent.",
  "თუ ეს ელ-ფოსტა რეგისტრირებულია, ბმული გამოგიგზავნეთ.": "If this email is registered, we have sent you a link.",
  "ძალიან ბევრი მცდელობა. სცადეთ ცოტა ხანში.": "Too many attempts. Try again in a while.",
  "რაღაც შეცდომა მოხდა. სცადეთ თავიდან.": "Something went wrong. Please try again.",
};

const LATIN: Record<string, string> = {
  ა: "a", ბ: "b", გ: "g", დ: "d", ე: "e", ვ: "v", ზ: "z", თ: "t", ი: "i", კ: "k", ლ: "l", მ: "m", ნ: "n", ო: "o", პ: "p", ჟ: "zh", რ: "r",
  ს: "s", ტ: "t", უ: "u", ფ: "p", ქ: "k", ღ: "gh", ყ: "q", შ: "sh", ჩ: "ch", ც: "ts", ძ: "dz", წ: "ts", ჭ: "ch", ხ: "kh", ჯ: "j", ჰ: "h",
};

/** A name we have no English for is spelled in Latin letters. */
function latin(s: string) {
  return s.replace(/[ა-ჰ]+/g, (word) => {
    const w = [...word].map((c) => LATIN[c]).join("");
    return w[0].toUpperCase() + w.slice(1);
  });
}

export function i18n(lang: Lang) {
  const en = lang === "en";
  return {
    lang,
    t: (ka: string, english: string) => (en ? english : ka),
    label: (text: Text) => text[en ? 1 : 0],
    to: (href: string) => localPath(lang, href),
    /** A company, city or other name from the API. */
    name: (s: string) => (en ? (NAMES[s] ?? latin(s)) : s),
    /** A message from the API. */
    msg: (s: string) => (en ? (MESSAGES[s] ?? s) : s),
    /** "3 ავტომობილი" / "3 cars" */
    cars: (n: number) => (en ? `${n} ${n === 1 ? "car" : "cars"}` : `${n} ავტომობილი`),
  };
}
