"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AuditLogRow {
  id: number;
  actorEmail: string;
  action: string;
  target: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

function hasMetadata(metadata: Record<string, unknown> | null): boolean {
  return !!metadata && Object.keys(metadata).length > 0;
}

export default function AdminAuditPage() {
  const { data: session, status } = useSession();
  const { t, locale } = useI18n();
  const [logs, setLogs] = useState<AuditLogRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!session) return;

    const controller = new AbortController();
    setLogs(null);
    setFailed(false);

    fetch("/api/admin/audit?limit=100", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setLogs(Array.isArray(data?.logs) ? data.logs : []);
      })
      .catch((error: unknown) => {
        if ((error as { name?: string })?.name !== "AbortError") {
          setFailed(true);
        }
      });

    return () => controller.abort();
  }, [session, reloadKey]);

  if (status === "loading") {
    return <div className="p-12 text-[var(--muted-foreground)]">{t("admin.audit.loading")}</div>;
  }

  if (!session) {
    return <div className="p-12 text-[var(--muted-foreground)]">{t("admin.audit.signIn")}</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/admin" className="text-[var(--primary)] hover:underline mb-4 inline-block">
        {t("admin.audit.backToDashboard")}
      </Link>
      <h1 className="text-3xl font-bold mb-2">{t("admin.audit.title")}</h1>
      <p className="text-[var(--muted-foreground)] mb-8">{t("admin.audit.description")}</p>

      {failed ? (
        <div className="rounded-xl border border-[var(--border)] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p role="alert" className="text-sm text-[var(--muted-foreground)]">
            {t("admin.audit.loadError")}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{t("admin.audit.title")}</caption>
            <thead className="bg-[var(--card)]">
              <tr>
                <th scope="col" className="p-3 text-left">{t("admin.audit.colTime")}</th>
                <th scope="col" className="p-3 text-left">{t("admin.audit.colActor")}</th>
                <th scope="col" className="p-3 text-left">{t("admin.audit.colAction")}</th>
                <th scope="col" className="p-3 text-left">{t("admin.audit.colTarget")}</th>
                <th scope="col" className="p-3 text-left">{t("common.details")}</th>
              </tr>
            </thead>
            <tbody>
              {logs === null ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-[var(--muted-foreground)]">
                    {t("admin.audit.loading")}
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-[var(--muted-foreground)]">
                    {t("admin.audit.empty")}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="border-t border-[var(--border)] align-top">
                    <td className="p-3 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString(locale)}
                    </td>
                    <td className="p-3 break-words">{log.actorEmail}</td>
                    <td className="p-3 font-mono text-xs break-words">{log.action}</td>
                    <td className="p-3 break-words">{log.target ?? t("admin.audit.noTarget")}</td>
                    <td className="p-3">
                      {hasMetadata(log.metadata) ? (
                        <details>
                          <summary className="cursor-pointer text-[var(--primary)]">
                            {t("common.details")}
                          </summary>
                          <pre className="mt-2 max-w-xs overflow-x-auto rounded-lg bg-[var(--card)] p-2 text-xs">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span className="text-[var(--muted-foreground)]">{t("admin.audit.noTarget")}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
