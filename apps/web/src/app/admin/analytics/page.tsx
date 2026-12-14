"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { LoadError } from "@/components/ui/LoadError";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AnalyticsData {
  summary: { pageViews: number; apiRequests: number; days: number };
  topCountries: { country: string; count: number }[];
}

export default function AdminAnalyticsPage() {
  const { data: session } = useSession();
  const { t, locale } = useI18n();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;

    setLoading(true);
    setError(false);
    try {
      const response = await fetch("/api/admin/analytics?days=30");
      if (!response.ok) throw new Error(String(response.status));
      const payload = (await response.json()) as AnalyticsData;
      setData({
        summary: payload.summary,
        topCountries: Array.isArray(payload.topCountries)
          ? payload.topCountries
          : [],
      });
    } catch {
      setData(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!session) return <div className="p-12">{t("admin.audit.signIn")}</div>;

  const formatCount = (value: number) =>
    new Intl.NumberFormat(locale).format(value ?? 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t("admin.analytics.title")}</h1>

      {error ? (
        <LoadError message={t("admin.analytics.loadError")} onRetry={() => void load()} />
      ) : loading || !data ? (
        <p role="status" className="p-12 text-[var(--muted-foreground)]">
          {t("admin.analytics.loading")}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <p className="text-2xl font-bold">
                {formatCount(data.summary.pageViews)}
              </p>
              <p className="text-sm text-[var(--muted-foreground)]">
                {t("admin.analytics.pageViews", { days: data.summary.days })}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <p className="text-2xl font-bold">
                {formatCount(data.summary.apiRequests)}
              </p>
              <p className="text-sm text-[var(--muted-foreground)]">
                {t("admin.analytics.apiRequests", { days: data.summary.days })}
              </p>
            </div>
          </div>

          <h2 className="text-xl font-semibold mb-4">
            {t("admin.analytics.topCountries")}
          </h2>
          <div
            role="img"
            aria-label={t("admin.analytics.chartLabel")}
            className="h-64 rounded-xl border border-[var(--border)] p-4 bg-[var(--card)]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topCountries}>
                <XAxis dataKey="country" />
                <YAxis
                  tickFormatter={(value: number | string) => formatCount(Number(value))}
                />
                <Tooltip formatter={(value) => formatCount(Number(value))} />
                <Bar dataKey="count" fill="var(--primary)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
