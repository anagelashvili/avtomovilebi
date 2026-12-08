export type AppRow = {
  id: number;
  code: string;
  first_name: string;
  last_name: string;
  phone: string;
  /** The car, or "ზოგადი / კომპანიის განაცხადი" when there is none. */
  car: string;
  budget_gel: number | null;
  created_at: string;
  status: string;
  status_label: string;
  opened: boolean;
};

export type AppDetail = {
  code: string;
  kind: "general" | "company" | "car";
  kind_label: string;
  budget_gel: number | null;
  status: string;
  status_label: string;
  next_statuses: { value: string; label: string }[];
  first_name: string;
  last_name: string;
  personal_id: string;
  phone: string;
  email: string;
  car: string;
  // These are null for a general or company request (no car).
  car_price_gel: number | null;
  car_external_id: string | null;
  dealer: string | null;
  term_months: number | null;
  down_payment_gel: number | null;
  monthly_gel: number | null;
  contract_number: string;
  created_at: string;
  opened_at: string | null;
  signed_at: string | null;
  history: { from: string; to: string; user: string; note: string; at: string }[];
};

export type InvoiceRow = {
  id: number;
  company: string;
  month: string;
  amount_gel: string;
  status: string;
  status_label: string;
  deals: number;
};

export type InvoiceDetail = InvoiceRow & {
  bank_details: string;
  items: { code: string; contract_number: string; car: string; signed_at: string; amount_gel: string }[];
};

export function dateTime(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  const pad = (v: number) => String(v).padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const MONTHS = ["იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი", "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"];

/** "2026-09" → "სექტემბერი 2026" */
export function monthName(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function money(amount: string | number) {
  const [whole, cents] = Number(amount).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return cents === "00" ? `${grouped} ლ` : `${grouped}.${cents} ლ`;
}

type Totals = { views: number; applications: number; arrived: number; sold: number };

/** The company's statistics for the overview page. */
export type Overview = {
  days: number;
  from: string;
  to: string;
  totals: Totals;
  previous: Totals;
  daily: { date: string; count: number }[];
  cars: {
    id: number;
    name: string;
    own: boolean;
    photo: string | null;
    views: number;
    applications: number;
    arrived: number;
    days_listed: number;
  }[];
  budgets: { label: string; count: number }[];
  recent: AppRow[];
};
