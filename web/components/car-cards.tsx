import Image from "next/image";
import Link from "next/link";
import type { CarCard as Car } from "@/lib/api";
import { gel, n } from "@/lib/format";

function Spec({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0">
      <span className="block text-xs text-muted">{k}</span>
      <b className="block truncate text-[14.5px]">{v}</b>
    </div>
  );
}

/** Model and seller, the photo, year · fuel · mileage, then the monthly
 * payment and price. Photos are all the same size; the whole card is the
 * link. In a company's showroom (`company` set) it shows that company's own
 * offer: its monthly payment, down payment and term. */
export function CarCard({ car, company }: { car: Car; company?: string }) {
  const offer = company ? car.offers.find((o) => o.company === company) : undefined;
  const monthly = offer?.monthly_gel ?? car.monthly_from;
  const km = car.mileage_km ? `${n(car.mileage_km)} კმ` : "";
  // A detail the seller left out is skipped, not shown as a dash.
  const specs = (
    offer
      ? [["საწვავი", car.fuel_label], ["გარბენი", km], ["ვადა", `${offer.term_months} თვე`]]
      : [["წელი", String(car.year)], ["საწვავი", car.fuel_label], ["გარბენი", km]]
  ).filter(([, v]) => v);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-card transition-colors hover:border-field focus-within:border-field">
      <div className="px-5 pt-[18px]">
        <h3 className="text-lg font-bold leading-snug">
          {/* The whole card is clickable through this link's ::after. */}
          <Link href={`/cars/${car.id}`} className="text-ink after:absolute after:inset-0 hover:text-ink focus-visible:outline-none">
            {car.make} {car.model}
            {offer && <span className="font-medium text-muted"> {car.year}</span>}
          </Link>
        </h3>
        {!offer && <span className="text-sm text-muted">{car.seller}</span>}
      </div>
      <div className="px-3.5 pt-3.5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-photo">
          {car.photo && (
            <Image
              src={car.photo}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
            />
          )}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 border-b border-line px-5 py-3.5">
        {specs.map(([k, v]) => <Spec key={k} k={k} v={v} />)}
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 px-5 pb-[18px] pt-3.5">
        <span>
          <b className="text-[22px] font-extrabold">{gel(monthly)}</b>
          <span className="text-[13.5px] text-muted">-დან თვეში</span>
          {offer && <span className="block text-[13.5px] text-muted">შენატანი {gel(offer.down_payment_gel)}</span>}
          <span className="block text-[13.5px] text-muted">ფასი {gel(car.price_gel)}</span>
        </span>
        <span className="inline-flex min-h-11 flex-none items-center rounded-md border border-brand px-4 text-[14.5px] font-semibold text-brand transition-colors group-hover:bg-brand-soft">დეტალურად →</span>
      </div>
    </article>
  );
}

/** Three cards a row on a computer, one on a phone. With `row`, a phone
 * shows them side by side instead, swiped sideways with the next card
 * peeking in, so the page stays short. */
export function CarGrid({ cars, company, row }: { cars: Car[]; company?: string; row?: boolean }) {
  if (row) {
    return (
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 lg:gap-6">
        {cars.map((car) => (
          <li key={car.id} className="flex w-[84%] flex-none snap-start sm:w-auto [&>article]:w-full">
            <CarCard car={car} company={company} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {cars.map((car) => <CarCard key={car.id} car={car} company={company} />)}
    </div>
  );
}
