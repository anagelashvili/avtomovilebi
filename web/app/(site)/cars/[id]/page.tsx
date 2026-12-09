import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { ViewPing } from "@/components/view-ping";
import { DEMO, getCar, type CarDetail } from "@/lib/api";
import { gel, n } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/cars/[id]">): Promise<Metadata> {
  const car = await getCar((await params).id);
  if (!car) return { title: "ავტომობილი ვერ მოიძებნა" };
  const title = `${car.make} ${car.model} ${car.year}`;
  const description = `${gel(car.price_gel)} · ლიზინგით ${gel(car.monthly_from)}-დან თვეში · ${car.city}`;
  return {
    title,
    description,
    // Shown when the link is shared (Facebook, Messenger, Viber…).
    openGraph: {
      title: `${title} · ${gel(car.monthly_from)}-დან თვეში`,
      description,
      url: `/cars/${car.id}`,
      images: car.photos[0] ? [{ url: car.photos[0], alt: title }] : undefined,
    },
  };
}

export default function CarPage({ params }: PageProps<"/cars/[id]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-28 pt-6 sm:px-8 lg:pb-16">
      <Suspense fallback={<div aria-busy="true" className="h-[600px] animate-pulse rounded-[14px] bg-block" />}>
        <CarView params={params} />
      </Suspense>
    </div>
  );
}

/** The offer shown with the car: the seller's own, else the cheapest (the
 * same one the API sends the application with). */
function mainOffer(car: CarDetail) {
  return car.offers.find((o) => o.company === car.seller) ?? car.offers[0];
}

function date(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

async function CarView({ params }: { params: Promise<{ id: string }> }) {
  const car = await getCar((await params).id);
  if (!car) notFound();
  const name = `${car.make} ${car.model}`;
  const offer = mainOffer(car);
  const specs: [string, string][] = [
    ["წელი", String(car.year)],
    ["საწვავი", car.fuel_label],
    ["გადაცემათა კოლოფი", car.transmission_label],
    ["გარბენი", car.mileage_km ? `${n(car.mileage_km)} კმ` : ""],
    ["ძრავა", car.engine && `${car.engine} ლ`],
    ["მდებარეობა", car.city],
    ["ხელმისაწვდომობა", "ხელმისაწვდომია"],
    ["განახლდა", date(car.updated_at)],
  ];

  return (
    <>
      <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">მთავარი</Link> /{" "}
        <Link href="/cars" className="text-muted hover:text-brand">ავტომობილები</Link> / {name}
      </nav>
      <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-photo">
            {car.photos[0] && (
              <Image src={car.photos[0]} alt={name} fill priority quality={90} sizes="(max-width: 1024px) 100vw, 700px" className="object-cover" />
            )}
            {car.photo_credit && (
              <span className="absolute bottom-3 left-3 max-w-[90%] truncate rounded-full bg-[#14243b]/70 px-3 py-0.5 text-xs text-white">
                ფოტო: {car.photo_credit}
              </span>
            )}
          </div>
          {car.photos.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5">
              {car.photos.slice(1, 6).map((src, i) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-photo">
                  <Image src={src} alt={`${name}, ფოტო ${i + 2}`} fill sizes="140px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
          <h1 className="text-[28px] font-bold leading-tight">
            {name} <span className="font-medium text-muted">{car.year}</span>
          </h1>
          <dl className="grid gap-x-8 rounded-[14px] border border-line bg-card px-5 sm:grid-cols-2">
            {specs.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {car.condition && (
            <section aria-labelledby="condition" className="rounded-[14px] border border-line bg-card p-5">
              <h2 id="condition" className="mb-1.5 font-bold">მდგომარეობა</h2>
              <p className="whitespace-pre-line">{car.condition}</p>
            </section>
          )}
          {car.description && <p className="whitespace-pre-line">{car.description}</p>}
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-5">
          <section aria-label="დაფინანსება" className="rounded-[14px] border border-line bg-card p-6 shadow-[0_10px_30px_rgba(20,36,59,.06)]">
            <div className="text-[15px] text-muted">ფასი {gel(car.price_gel)}</div>
            {offer && (
              <>
                <p className="mt-2">
                  <b className="text-[34px] font-bold leading-none">{gel(offer.monthly_gel)}</b>
                  <span className="text-muted">-დან თვეში</span>
                </p>
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
                  <dt className="text-muted">პირველადი შენატანი</dt>
                  <dd className="text-right font-semibold">{gel(offer.down_payment_gel)}</dd>
                  <dt className="text-muted">ვადა</dt>
                  <dd className="text-right font-semibold">{offer.term_months} თვე</dd>
                  <dt className="text-muted">კომპანია</dt>
                  <dd className="text-right font-semibold">{offer.company}</dd>
                </dl>
              </>
            )}
            <a
              href="#apply"
              className="mt-6 flex min-h-12 items-center justify-center rounded-[10px] bg-brand font-semibold text-white hover:bg-brand-dark hover:text-white"
            >
              დაინტერესებული ვარ
            </a>
            <p className="mt-3 text-[13.5px] text-muted">საბოლოო დაფინანსებას პარტნიორი კომპანია ამტკიცებს.</p>
          </section>
          <LeadForm
            target={{ kind: "car", car: car.id }}
            intro={`${name} ${car.year} — განაცხადი გაეგზავნება კომპანიას ${offer?.company ?? car.seller}.`}
          />
        </div>
      </div>
      <StickyApply text="დაინტერესებული ვარ" />
      {!DEMO && <ViewPing car={car.id} />}
    </>
  );
}
