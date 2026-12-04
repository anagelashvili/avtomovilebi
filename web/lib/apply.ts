"use server";

import { headers } from "next/headers";
import { API_URL, DEMO } from "@/lib/api";

export type ApplyState =
  | { status: "idle" }
  | { status: "error"; message?: string; fields: Record<string, string> }
  | { status: "sent"; codes: string[]; companies: string[]; car: string };

/** Sends a general, company or car application to the API. */
export async function submitApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const body = {
    kind: text("kind"),
    car: text("car") ? Number(text("car")) : null,
    company: text("company") || null,
    full_name: text("full_name"),
    phone: text("phone"),
    budget: Number(text("budget").replace(/\D/g, "")) || null, // "1 200 ₾" → 1200
    consent: form.get("consent") === "on",
    website: text("website"), // honeypot
  };
  if (DEMO) {
    return { status: "error", message: "ეს საიტის სადემონსტრაციო ვერსიაა — განაცხადის გაგზავნა ჯერ არ მუშაობს.", fields: {} };
  }

  // The API limits applications per visitor; tell it who the visitor is.
  const h = await headers();
  const clientIp = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "";

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/public/applications/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-IP": clientIp,
        "X-Internal-Token": process.env.INTERNAL_API_TOKEN ?? "",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { status: "error", message: "კავშირი ვერ დამყარდა. სცადეთ თავიდან.", fields: {} };
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 201) return { status: "sent", ...data };
  if (res.status === 429) {
    return { status: "error", message: "ძალიან ბევრი განაცხადი. სცადეთ ცოტა ხანში.", fields: {} };
  }
  if (res.status === 409) return { status: "error", message: data.detail, fields: {} };
  if (res.status === 400) {
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(data)) fields[k] = [v].flat().join(" ");
    return { status: "error", message: fields.detail ?? fields.car ?? fields.company, fields };
  }
  return { status: "error", message: "განაცხადი ვერ გაიგზავნა. სცადეთ თავიდან.", fields: {} };
}
