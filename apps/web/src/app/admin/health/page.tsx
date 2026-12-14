"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { LoadError } from "@/components/ui/LoadError";
import { formatJobTimestamp } from "@/lib/admin-jobs";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface HealthCheck {
  name: string;
  status: "ok" | "error";
  detail?: string;
}

interface HealthPayload {
  status: "healthy" | "degraded";
  checks: HealthCheck[];
  buildInfo: {
    appVersion: string;
    gitSha: string;
    epgOutputVersion: number;
    builtAt?: string;
  };
  environment: string;
  analyticsEnabled: boolean;
  timestamp: string;
}

async function fetchHealth(): Promise<HealthPayload> {
  const response = await fetch("/api/admin/health");
  if (!response.ok) throw new Error("health fetch failed");
  return response.json();
}

export default function AdminHealthPage() {
  const { data: session } = useSession();
  const { t, locale } = useI18n();
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    try {
      setHealth(await fetchHealth());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    void loadHealth();
    const timer = setInterval(() => void loadHealth(), 30_000);
    return () => clearInterval(timer);
  }, [session, loadHealth]);

  if (!session) return <div className="p-12">{t("admin.audit.signIn")}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link
        href="/admin"
        className="text-[var(--primary)] hover:underline mb-4 inline-block"
      >
        {t("admin.audit.backToDashboard")}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">{t("admin.health.title")}</h1>
        <Button variant="outline" onClick={() => void loadHealth()}>
          {t("admin.health.refresh")}
        </Button>
      </div>

      {error ? (
        <LoadError
          message={t("admin.health.loadError")}
          onRetry={() => void loadHealth()}
        />
      ) : !health ? (
        <p role="status" className="p-12 text-[var(--muted-foreground)]">
          {loading ? t("admin.health.loading") : t("admin.health.empty")}
        </p>
      ) : (
        <div aria-busy={loading}>
          <div className="mb-8 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
            <div className="flex items-center gap-3">
              <StatusDot status={health.status} />
              <div>
                <p className="font-semibold">
                  {health.status === "healthy"
                    ? t("admin.health.healthy")
                    : t("admin.health.degraded")}
                </p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {t("admin.health.lastChecked", {
                    time: formatJobTimestamp(health.timestamp, locale),
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {health.checks.map((check) => (
              <div
                key={check.name}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]"
              >
                <div className="flex items-center gap-2 mb-1">
                  <StatusDot
                    status={check.status === "ok" ? "healthy" : "degraded"}
                  />
                  <p className="font-medium">{check.name}</p>
                </div>
                {check.detail ? (
                  <p className="text-sm text-[var(--destructive)]">
                    {check.detail}
                  </p>
                ) : (
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {t("admin.health.ready")}
                  </p>
                )}
              </div>
            ))}
          </div>

          <section className="rounded-xl border border-[var(--border)] overflow-hidden">
            <h2 className="text-lg font-semibold p-4 border-b border-[var(--border)] bg-[var(--card)]">
              {t("admin.health.deploymentInfo")}
            </h2>
            <dl className="grid sm:grid-cols-2 gap-4 p-4 text-sm">
              <InfoRow
                label={t("admin.health.appVersion")}
                value={`v${health.buildInfo.appVersion}`}
              />
              <InfoRow label={t("admin.health.gitSha")} value={health.buildInfo.gitSha} />
              <InfoRow
                label={t("admin.health.epgVersion")}
                value={String(health.buildInfo.epgOutputVersion)}
              />
              <InfoRow
                label={t("admin.health.environment")}
                value={health.environment}
              />
              <InfoRow
                label="Analytics"
                value={
                  health.analyticsEnabled
                    ? t("admin.health.active")
                    : t("admin.health.inactive")
                }
              />
              <InfoRow
                label={t("admin.health.buildTime")}
                value={formatJobTimestamp(health.buildInfo.builtAt, locale)}
              />
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}

function StatusDot({ status }: { status: "healthy" | "degraded" }) {
  const color = status === "healthy" ? "bg-emerald-500" : "bg-amber-500";
  return <span className={`inline-block h-3 w-3 rounded-full ${color}`} aria-hidden />;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[var(--muted-foreground)]">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
