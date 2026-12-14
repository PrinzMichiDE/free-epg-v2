"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LoadError } from "@/components/ui/LoadError";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { MessageKey } from "@/lib/i18n/messages";

interface DashboardStats {
  totalChannels?: number;
  channelsWithEpg?: number;
  coverage?: number;
  failedJobs?: number;
}

interface DashboardPayload {
  stats?: DashboardStats;
}

const navLinks: { href: string; labelKey: MessageKey }[] = [
  { href: "/admin/health", labelKey: "admin.health.title" },
  { href: "/admin/analytics", labelKey: "admin.analytics.title" },
  { href: "/admin/jobs", labelKey: "admin.jobs.title" },
  { href: "/admin/audit", labelKey: "admin.audit.title" },
  { href: "/admin/takedowns", labelKey: "admin.takedowns.title" },
];

type TriggerId = "de" | "all" | "iptvOrg";

const triggerActions: { id: TriggerId; labelKey: MessageKey; body: Record<string, boolean | string> }[] = [
  { id: "de", labelKey: "admin.dashboard.refreshDe", body: { country: "DE" } },
  { id: "all", labelKey: "admin.dashboard.refreshAll", body: { all: true } },
  { id: "iptvOrg", labelKey: "admin.dashboard.syncIptvOrg", body: { iptvOrg: true } },
];

export default function AdminPage() {
  const { data: session, status: sessionStatus } = useSession();
  const { t, locale } = useI18n();
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [triggering, setTriggering] = useState<TriggerId | null>(null);
  const [triggerMessage, setTriggerMessage] = useState("");
  const [triggerError, setTriggerError] = useState("");

  const load = useCallback(async () => {
    if (!session) return;

    setLoading(true);
    setLoadError(false);
    try {
      const response = await fetch("/api/admin/dashboard");
      if (!response.ok) throw new Error(String(response.status));
      setDashboard(await response.json());
    } catch {
      setDashboard(null);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const triggerJob = async (action: (typeof triggerActions)[number]) => {
    setTriggering(action.id);
    setTriggerMessage("");
    setTriggerError("");
    try {
      const response = await fetch("/api/admin/jobs/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action.body),
      });
      if (!response.ok) throw new Error(String(response.status));
      setTriggerMessage(t("admin.dashboard.triggerSuccess", { job: t(action.labelKey) }));
    } catch {
      setTriggerError(t("admin.dashboard.triggerError", { job: t(action.labelKey) }));
    } finally {
      setTriggering(null);
    }
  };

  if (sessionStatus === "loading") {
    return <div className="p-12">{t("admin.dashboard.loading")}</div>;
  }
  if (!session) {
    return <div className="p-12">{t("admin.dashboard.redirecting")}</div>;
  }

  const stats = dashboard?.stats ?? {};
  const formatCount = (value: number) => new Intl.NumberFormat(locale).format(value ?? 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">{t("admin.dashboard.title")}</h1>
        <nav aria-label={t("admin.dashboard.navLabel")} className="flex flex-wrap gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[var(--primary)] hover:underline"
            >
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>
      </div>

      {loadError ? (
        <LoadError message={t("admin.dashboard.loadError")} onRetry={() => void load()} />
      ) : (
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          aria-busy={loading}
        >
          <StatCard label={t("admin.dashboard.channels")} value={formatCount(stats.totalChannels ?? 0)} />
          <StatCard label={t("admin.dashboard.withEpg")} value={formatCount(stats.channelsWithEpg ?? 0)} />
          <StatCard label={t("admin.dashboard.coverage")} value={`${stats.coverage ?? 0}%`} />
          <StatCard label={t("admin.dashboard.failedJobs")} value={formatCount(stats.failedJobs ?? 0)} />
        </div>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-4">{t("admin.dashboard.refresh")}</h2>
        <div className="flex flex-wrap gap-2">
          {triggerActions.map((action) => (
            <Button
              key={action.id}
              variant={action.id === "all" ? "primary" : "outline"}
              disabled={triggering !== null}
              onClick={() => void triggerJob(action)}
            >
              {t(action.labelKey)}
            </Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="min-h-6 mt-3">
          {triggerMessage && (
            <p className="text-sm text-[var(--muted-foreground)]">{triggerMessage}</p>
          )}
        </div>
        <div role="alert" className="min-h-6">
          {triggerError && (
            <p className="text-sm text-[var(--destructive)]">{triggerError}</p>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
    </div>
  );
}
