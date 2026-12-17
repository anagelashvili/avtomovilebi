"use client";

import { useI18n } from "@/components/lang-provider";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Text } from "@/lib/i18n";
import { Select } from "./select";

const SORTS: { value: string; label: Text }[] = [
  { value: "new", label: ["ახალი", "Newest"] },
  { value: "monthly", label: ["თვიური გადასახადი", "Monthly payment"] },
  { value: "price", label: ["ფასი: ზრდადობით", "Price: low to high"] },
  { value: "price_desc", label: ["ფასი: კლებადობით", "Price: high to low"] },
];

export function SortSelect({ value }: { value: string }) {
  const { t, label } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <Select
      inline
      label={t("დალაგება:", "Sort by:")}
      labelClassName="text-muted"
      className="max-w-full"
      options={SORTS.map((s) => ({ ...s, label: label(s.label) }))}
      value={value}
      onChange={(v) => {
        const q = new URLSearchParams(searchParams);
        q.set("sort", v);
        q.delete("page");
        router.push(`${pathname}?${q}`);
      }}
    />
  );
}
