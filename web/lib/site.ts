// Public address of the site, for links that leave it (sitemap, share previews).
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Our contact details: still to be provided, so the placeholders show where
 * they go. Fill them in here and the footer and contact page follow. */
export const CONTACT = {
  phone: "[ტელეფონი]",
  email: "[ელ-ფოსტა]",
  address: "[მისამართი]",
  hours: "[სამუშაო საათები]",
};

/** The one page width and side padding: header, sections and footer share it,
 * so their edges line up. */
export const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/** The main sections: in the header on a computer, in the ☰ menu below 1024px. */
export const NAV = [
  { href: "/cars", label: "ავტომობილები" },
  { href: "/companies", label: "ლიზინგ კომპანიები" },
  { href: "/dealers", label: "დილერებისთვის" },
];

/** The ☰ menu's pages (also listed in the footer). */
export const MENU = [
  { href: "/about", label: "ჩვენ შესახებ" },
  { href: "/faq", label: "ხშირად დასმული კითხვები" },
  { href: "/contact", label: "კონტაქტი" },
  { href: "/terms", label: "წესები და პირობები" },
  { href: "/privacy", label: "კონფიდენციალურობა" },
];

/** Monthly budget buttons on the home page and in a showroom, ₾. */
export const BUDGETS = [400, 600, 800, 1000];
