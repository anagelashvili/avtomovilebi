import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = { title: "კონტაქტი" };

export default function ContactPage() {
  return (
    <TextPage title="კონტაქტი">
      <dl className="grid gap-3 sm:grid-cols-[180px_1fr]">
        <dt className="text-muted">ტელეფონი</dt><dd className="font-semibold">{CONTACT.phone}</dd>
        <dt className="text-muted">ელ-ფოსტა</dt><dd className="font-semibold">{CONTACT.email}</dd>
        <dt className="text-muted">მისამართი</dt><dd className="font-semibold">{CONTACT.address}</dd>
        <dt className="text-muted">სამუშაო საათები</dt><dd className="font-semibold">{CONTACT.hours}</dd>
      </dl>
      <p>განაცხადთან დაკავშირებით მოგვმართეთ განაცხადის კოდით (მაგ. GL-48213).</p>
    </TextPage>
  );
}
