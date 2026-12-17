import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LeadForm, StickyApply } from "@/components/lead-form";
import { ViewPing } from "@/components/view-ping";
import { DEMO, getCar, type CarDetail } from "@/lib/api";
import { gel, n } from "@/lib/format";
import { alternates, getI18n } from "@/lib/i18n-server";
import { CONTAINER } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/cars/[id]">): Promise<Metadata> {
  const { lang, t, to, name } = await getI18n();
  const car = await getCar((await params).id);
  if (!car) return { title: t("ავტომობილი ვერ მოიძებნა", "Car not found") };
  const title = `${car.make} ${car.model} ${car.year}`;
  const description = t(
    `${gel(car.price_gel)} · ლიზინგით ${gel(car.monthly_from)}-დან თვეში · ${car.city}`,
    `${gel(car.price_gel)} · on lease from ${gel(car.monthly_from)} per month · ${name(car.city)}`,
  );
  return {
    title,
    description,
    alternates: alternates(lang, `/cars/${car.id}`),
    // Shown when the link is shared (Facebook, Messenger, Viber…).
    openGraph: {
      title: t(`${title} · ${gel(car.monthly_from)}-დან თვეში`, `${title} · from ${gel(car.monthly_from)} per month`),
      description,
      url: to(`/cars/${car.id}`),
      images: car.photos[0] ? [{ url: car.photos[0], alt: title }] : undefined,
    },
  };
}

export default function CarPage({ params }: PageProps<"/[lang]/cars/[id]">) {
  return (
    <div className={`${CONTAINER} pb-12 pt-6 lg:pb-16`}>
      <Suspense fallback={<div aria-busy="true" className="h-[600px] animate-pulse rounded-lg bg-block" />}>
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
  const { t, name: tr } = await getI18n();
  const car = await getCar((await params).id);
  if (!car) notFound();
  const name = `${car.make} ${car.model}`;
  const offer = mainOffer(car);
  const specs: [string, string][] = [
    [t("წელი", "Year"), String(car.year)],
    [t("საწვავი", "Fuel"), tr(car.fuel_label)],
    [t("გადაცემათა კოლოფი", "Gearbox"), tr(car.transmission_label)],
    [t("გარბენი", "Mileage"), car.mileage_km ? `${n(car.mileage_km)} ${t("კმ", "km")}` : ""],
    [t("ძრავა", "Engine"), car.engine && `${car.engine} ${t("ლ", "L")}`],
    [t("მდებარეობა", "Location"), tr(car.city)],
    [t("ხელმისაწვდომობა", "Availability"), t("ხელმისაწვდომია", "Available")],
    [t("განახლდა", "Updated"), date(car.updated_at)],
  ];

  return (
    <>
      <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
        <Link href="/" className="text-muted hover:text-brand">{t("მთავარი", "Home")}</Link> /{" "}
        <Link href="/cars" className="text-muted hover:text-brand">{t("ავტომობილები", "Cars")}</Link> / {name}
      </nav>
      <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-photo">
            {car.photos[0] && (
              <Image src={car.photos[0]} alt={name} fill priority quality={90} sizes="(max-width: 1024px) 100vw, 700px" className="object-cover" />
            )}
            {car.photo_credit && (
              <span className="absolute bottom-3 left-3 max-w-[90%] truncate rounded-full bg-[#14243b]/70 px-3 py-0.5 text-xs text-white">
                {t("ფოტო", "Photo")}: {car.photo_credit}
              </span>
            )}
          </div>
          {car.photos.length > 1 && (
            <div className="grid grid-cols-5 gap-2.5">
              {car.photos.slice(1, 6).map((src, i) => (
                <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-md bg-photo">
                  <Image src={src} alt={`${name}, ${t("ფოტო", "photo")} ${i + 2}`} fill sizes="140px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
          <h1 className="text-[28px] font-bold leading-tight">
            {name} <span className="font-medium text-muted">{car.year}</span>
          </h1>
          <dl className="grid gap-x-8 rounded-lg border border-line bg-card px-5 sm:grid-cols-2">
            {specs.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {car.condition && (
            <section aria-labelledby="condition" className="rounded-lg border border-line bg-card p-5">
              <h2 id="condition" className="mb-1.5 font-bold">{t("მდგომარეობა", "Condition")}</h2>
              <p className="whitespace-pre-line">{car.condition}</p>
            </section>
          )}
          {car.description && <p className="whitespace-pre-line">{car.description}</p>}
        </div>

        <div className="flex flex-col gap-5 lg:sticky lg:top-5">
          <section aria-label={t("დაფინანსება", "Financing")} className="rounded-lg border border-line bg-card p-6">
            <div className="text-[15px] text-muted">{t("ფასი", "Price")} {gel(car.price_gel)}</div>
            {offer && (
              <>
                <p className="mt-2">
                  <span className="text-muted">{t("", "from ")}</span>
                  <b className="text-[34px] font-bold leading-none">{gel(offer.monthly_gel)}</b>
                  <span className="text-muted">{t("-დან თვეში", " / month")}</span>
                </p>
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
                  <dt className="text-muted">{t("პირველადი შენატანი", "Down payment")}</dt>
                  <dd className="text-right font-semibold">{gel(offer.down_payment_gel)}</dd>
                  <dt className="text-muted">{t("ვადა", "Term")}</dt>
                  <dd className="text-right font-semibold">{offer.term_months} {t("თვე", "months")}</dd>
                  <dt className="text-muted">{t("კომპანია", "Company")}</dt>
                  <dd className="text-right font-semibold">{tr(offer.company)}</dd>
                </dl>
              </>
            )}
            <a
              href="#apply"
              className="mt-6 flex min-h-12 items-center justify-center rounded-md bg-brand font-semibold text-white hover:bg-brand-dark hover:text-white"
            >
              {t("დაინტერესებული ვარ", "I'm interested")}
            </a>
            <p className="mt-3 text-[13.5px] text-muted">{t("საბოლოო დაფინანსებას პარტნიორი კომპანია ამტკიცებს.", "The partner company makes the final financing decision.")}</p>
          </section>
          <LeadForm
            target={{ kind: "car", car: car.id }}
            intro={t(
              `${name} ${car.year} — განაცხადი გაეგზავნება კომპანიას ${offer?.company ?? car.seller}.`,
              `${name} ${car.year}: your application goes to ${tr(offer?.company ?? car.seller)}.`,
            )}
          />
        </div>
      </div>
      <StickyApply text={t("დაინტერესებული ვარ", "I'm interested")} />
      {!DEMO && <ViewPing car={car.id} />}
    </>
  );
}
