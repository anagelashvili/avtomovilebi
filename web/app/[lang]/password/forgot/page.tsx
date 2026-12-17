"use client";

import { useI18n } from "@/components/lang-provider";
import Link from "@/components/link";
import { useState } from "react";
import { AuthCard, field, label, submit } from "@/components/auth-card";
import { ErrorNote } from "@/components/ui";
import { api } from "@/lib/client";
import { keepValues } from "@/lib/forms";

export default function ForgotPasswordPage() {
  const { t, msg } = useI18n();
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send(form: FormData) {
    setPending(true);
    setError("");
    try {
      const r = await api<{ detail: string }>("auth/password/forgot/", { json: { email: form.get("email") } });
      setDone(msg(r.detail));
    } catch (e) {
      setError(msg((e as Error).message));
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title={t("პაროლის აღდგენა", "Reset your password")} subtitle={t("მიუთითეთ ელ-ფოსტა და გამოგიგზავნით ბმულს ახალი პაროლის დასაყენებლად.", "Enter your email and we will send you a link to set a new password.")}>
      {done ? (
        <p role="status" className="rounded-md bg-ok-soft px-3 py-2 text-ok">{done}</p>
      ) : (
        <form onSubmit={keepValues(send)} className="flex flex-col gap-3">
          <label className={label}>
            {t("ელ-ფოსტა", "Email")}
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <ErrorNote>{error}</ErrorNote>
          <button disabled={pending} className={submit}>{pending ? t("იგზავნება…", "Sending…") : t("ბმულის გაგზავნა", "Send link")}</button>
        </form>
      )}
      <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-brand">← {t("შესვლა", "Log in")}</Link>
    </AuthCard>
  );
}
