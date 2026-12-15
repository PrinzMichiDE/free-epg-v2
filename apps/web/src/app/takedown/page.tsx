"use client";

import { useState } from "react";
import legal from "@/config/legal.json";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";

export default function TakedownPage() {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    requesterName: "",
    requesterEmail: "",
    requesterOrg: "",
    requestType: "copyright",
    targetUrl: "",
    targetContent: "",
    description: "",
    signature: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/legal/takedown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage(t("takedown.success"));
        setFormData({
          requesterName: "",
          requesterEmail: "",
          requesterOrg: "",
          requestType: "copyright",
          targetUrl: "",
          targetContent: "",
          description: "",
          signature: "",
        });
      } else {
        setStatus("error");
        setMessage(t("takedown.error"));
      }
    } catch {
      setStatus("error");
      setMessage(t("takedown.error"));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <article className="page-shell py-10 sm:py-14 max-w-2xl">
      <h1 className="font-serif text-3xl sm:text-4xl mb-4">{t("takedown.title")}</h1>
      <p className="text-sm text-[var(--muted-foreground)] mb-8">
        {t("takedown.description")}
      </p>

      <div role="status" className="min-h-6">
        {status === "success" && (
          <p className="rounded-sm border border-[var(--success)] p-4 text-sm text-[var(--success)]">
            {message}
          </p>
        )}
      </div>

      {status !== "success" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="requesterEmail" className="block text-sm font-medium mb-1">
              {t("takedown.email")} <span aria-hidden="true" className="text-[var(--destructive)]">*</span><span className="sr-only"> {t("common.required")}</span>
            </label>
            <input
              type="email"
              id="requesterEmail"
              name="requesterEmail"
              required
              value={formData.requesterEmail}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            />
          </div>

          <div>
            <label htmlFor="requesterName" className="block text-sm font-medium mb-1">
              {t("takedown.name")}
            </label>
            <input
              type="text"
              id="requesterName"
              name="requesterName"
              value={formData.requesterName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            />
          </div>

          <div>
            <label htmlFor="requesterOrg" className="block text-sm font-medium mb-1">
              {t("takedown.org")}
            </label>
            <input
              type="text"
              id="requesterOrg"
              name="requesterOrg"
              value={formData.requesterOrg}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            />
          </div>

          <div>
            <label htmlFor="requestType" className="block text-sm font-medium mb-1">
              {t("takedown.requestType")} <span aria-hidden="true" className="text-[var(--destructive)]">*</span><span className="sr-only"> {t("common.required")}</span>
            </label>
            <select
              id="requestType"
              name="requestType"
              required
              value={formData.requestType}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            >
              <option value="copyright">{t("takedown.typeCopyright")}</option>
              <option value="illegal">{t("takedown.typeIllegal")}</option>
              <option value="other">{t("takedown.typeOther")}</option>
            </select>
          </div>

          <div>
            <label htmlFor="targetUrl" className="block text-sm font-medium mb-1">
              {t("takedown.targetUrl")}
            </label>
            <input
              type="url"
              id="targetUrl"
              name="targetUrl"
              value={formData.targetUrl}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1">
              {t("takedown.descriptionLabel")} <span aria-hidden="true" className="text-[var(--destructive)]">*</span><span className="sr-only"> {t("common.required")}</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={6}
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
              placeholder={t("takedown.descriptionPlaceholder")}
            />
          </div>

          <div>
            <label htmlFor="signature" className="block text-sm font-medium mb-1">
              {t("takedown.signature")}
            </label>
            <input
              type="text"
              id="signature"
              name="signature"
              value={formData.signature}
              onChange={handleChange}
              placeholder={t("takedown.signaturePlaceholder")}
              className="w-full px-3 py-2 border border-[var(--border)] rounded bg-[var(--background)]"
            />
          </div>

          <div role="alert" className="min-h-6">
            {status === "error" && (
              <p className="rounded-sm border border-[var(--destructive)] p-3 text-sm text-[var(--destructive)]">
                {message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={status === "submitting"}>
            {status === "submitting" ? t("takedown.submitting") : t("takedown.submit")}
          </Button>
        </form>
      )}

      {legal.takedown?.email && (
        <p className="mt-6 text-sm text-[var(--muted-foreground)]">
          {t("takedown.emailAlternative", { email: legal.takedown.email })}
        </p>
      )}
    </article>
  );
}
