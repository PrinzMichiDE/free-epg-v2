"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LoadError } from "@/components/ui/LoadError";
import { formatJobTimestamp } from "@/lib/admin-jobs";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";

interface Job {
  id: string | number;
  jobType?: string;
  country?: string | null;
  status?: string;
  startedAt?: string | null;
}

const columns: MessageKey[] = [
  "admin.jobs.id",
  "admin.jobs.type",
  "admin.jobs.country",
  "admin.jobs.status",
  "admin.jobs.started",
];

export default function AdminJobsPage() {
  const { data: session } = useSession();
  const { t, locale } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;

    setLoading(true);
    setError(false);
    try {
      const response = await fetch("/api/admin/dashboard");
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setJobs(Array.isArray(data?.recentJobs) ? data.recentJobs : []);
    } catch {
      setJobs([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!session) return <div className="p-12">{t("admin.audit.signIn")}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link
        href="/admin"
        className="text-[var(--primary)] hover:underline mb-4 inline-block"
      >
        {t("admin.audit.backToDashboard")}
      </Link>
      <h1 className="text-3xl font-bold mb-8">{t("admin.jobs.title")}</h1>

      {error ? (
        <LoadError message={t("admin.jobs.loadError")} onRetry={() => void load()} />
      ) : (
        <div
          className="rounded-xl border border-[var(--border)] overflow-x-auto"
          aria-busy={loading}
        >
          <table className="w-full text-sm">
            <thead className="bg-[var(--card)]">
              <tr>
                {columns.map((key) => (
                  <th key={key} scope="col" className="p-3 text-left">
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={String(job.id)} className="border-t border-[var(--border)]">
                  <td className="p-3">{String(job.id)}</td>
                  <td className="p-3">{String(job.jobType ?? "")}</td>
                  <td className="p-3">{job.country || t("admin.common.none")}</td>
                  <td className="p-3">{String(job.status ?? "")}</td>
                  <td className="p-3">
                    {formatJobTimestamp(job.startedAt, locale)}
                  </td>
                </tr>
              ))}
              {!loading && jobs.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="p-3 text-[var(--muted-foreground)]">
                    {t("admin.jobs.empty")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {loading && (
            <p role="status" className="p-3 text-sm text-[var(--muted-foreground)]">
              {t("admin.jobs.loading")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
