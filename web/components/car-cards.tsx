import Image from "next/image";
import Link from "next/link";
import type { CarCard as Car } from "@/lib/api";
import { gel } from "@/lib/format";

/** Photo, model, year, price, monthly payment and company. Photos are all
 * the same size; the whole card is the link. */
export function CarCard({ car, more = false }: { car: Car; more?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[14px] border border-line bg-white transition-shadow hover:shadow-[0_10px_28px_rgba(20,36,59,.10)] focus-within:shadow-[0_10px_28px_rgba(20,36,59,.10)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-photo">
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
      <div className="flex flex-1 flex-col gap-1 px-[18px] pb-[18px] pt-4">
        <h3 className="text-[17px] font-semibold">
          {/* The whole card is clickable through this link's ::after. */}
          <Link href={`/cars/${car.id}`} className="text-ink after:absolute after:inset-0 hover:text-ink focus-visible:outline-none">
            {car.make} {car.model} <span className="font-medium text-muted">{car.year}</span>
          </Link>
        </h3>
        <span className="mb-3 text-sm text-muted">{car.seller}</span>
        <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-line pt-3">
          <span>
            <b className="text-xl">{gel(car.monthly_from)}</b>
            <span className="text-[13.5px] text-muted">-დან თვეში</span>
          </span>
          <span className="text-sm text-muted">{gel(car.price_gel)}</span>
        </div>
        {more && <span className="mt-2 text-sm font-semibold text-brand">დეტალურად →</span>}
      </div>
    </article>
  );
}

/** Three cards a row on a computer, one on a phone. */
export function CarGrid({ cars, more = false }: { cars: Car[]; more?: boolean }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {cars.map((car) => <CarCard key={car.id} car={car} more={more} />)}
    </div>
  );
}
