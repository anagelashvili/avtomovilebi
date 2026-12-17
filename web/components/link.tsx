"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "./lang-provider";

/** next/link that stays in the page's language: "/cars" → "/en/cars". */
export default function Link({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={useI18n().to(href)} {...props} />;
}
