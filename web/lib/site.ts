import type { Text } from "./i18n";

// Public address of the site, for links that leave it (sitemap, share previews).
// Set SITE_URL once there is a domain; until then Vercel gives its own address.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/$/, "");

/** Our contact details: still to be provided, so the placeholders show where
 * they go. Fill them in here and the footer and contact page follow. */
export const CONTACT: Record<"phone" | "email" | "address" | "hours", Text> = {
  phone: ["[ტელეფონი]", "[phone]"],
  email: ["[ელ-ფოსტა]", "[email]"],
  address: ["[მისამართი]", "[address]"],
  hours: ["[სამუშაო საათები]", "[opening hours]"],
};

/** The one page width and side padding: header, sections and footer share it,
 * so their edges line up. */
export const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/** The main sections: in the header on a computer, in the ☰ menu below 1024px. */
export const NAV: { href: string; label: Text }[] = [
  { href: "/cars", label: ["ავტომობილები", "Cars"] },
  { href: "/companies", label: ["ლიზინგ კომპანიები", "Leasing companies"] },
  { href: "/dealers", label: ["დილერებისთვის", "For dealers"] },
];

/** The ☰ menu's pages (also listed in the footer). */
export const MENU: { href: string; label: Text }[] = [
  { href: "/about", label: ["ჩვენ შესახებ", "About us"] },
  { href: "/faq", label: ["ხშირად დასმული კითხვები", "FAQ"] },
  { href: "/contact", label: ["კონტაქტი", "Contact"] },
  { href: "/terms", label: ["წესები და პირობები", "Terms and conditions"] },
  { href: "/privacy", label: ["კონფიდენციალურობა", "Privacy"] },
];

/** Monthly budget buttons on the home page and in a showroom, ₾. */
export const BUDGETS = [400, 600, 800, 1000];
