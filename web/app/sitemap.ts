import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getCars, getCompanies, type CarCard } from "@/lib/api";
import { localPath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

async function allCars() {
  const cars: CarCard[] = [];
  for (let page = 1; page <= 200; page++) {
    const data = await getCars(`page=${page}&sort=new`);
    cars.push(...data.results);
    if (!data.next) break;
  }
  return cars;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  // Each address once per language.
  const both = (path: string) => {
    const languages = { ka: `${SITE_URL}${path}`, en: SITE_URL + localPath("en", path || "/") };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  };
  const pages = ["", "/cars", "/companies", "/dealers", "/partner", "/faq", "/contact"].flatMap((path) =>
    both(path).map((page) => ({ ...page, changeFrequency: "daily" as const })),
  );
  const companies = (await getCompanies()).flatMap((c) =>
    both(`/companies/${c.code}`).map((page) => ({ ...page, changeFrequency: "daily" as const })),
  );
  const cars = (await allCars()).flatMap((car) =>
    both(`/cars/${car.id}`).map((page) => ({
      ...page,
      lastModified: car.updated_at,
      images: car.photo ? [car.photo] : undefined,
    })),
  );
  return [...pages, ...companies, ...cars];
}
