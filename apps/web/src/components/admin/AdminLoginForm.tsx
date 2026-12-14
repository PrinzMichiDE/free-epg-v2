"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { safeInternalPath } from "@/lib/url-display";

export function AdminLoginForm({ callbackUrl = "/admin" }: { callbackUrl?: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(false);
  const target = safeInternalPath(callbackUrl);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setError(false);
    try {
      const result = await signIn("credentials", {
        email: data.get("email"),
        password: data.get("password"),
        redirect: false,
      });
      if (result?.error || !result?.ok) throw new Error("sign in failed");
      router.push(target);
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="admin-email" className="block text-sm font-medium mb-1">
          {t("admin.login.email")}
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--card)] min-h-11"
        />
      </div>
      <div>
        <label htmlFor="admin-password" className="block text-sm font-medium mb-1">
          {t("admin.login.password")}
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--card)] min-h-11"
        />
      </div>
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? t("admin.login.submitting") : t("admin.login.submit")}
      </Button>
      <div role="alert" className="min-h-6">
        {error && <p className="text-sm text-[var(--destructive)]">{t("admin.login.error")}</p>}
      </div>
    </form>
  );
}
