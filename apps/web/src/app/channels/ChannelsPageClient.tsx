"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Radio, Search, SlidersHorizontal, X } from "lucide-react";
import { CountryFlag } from "@/components/country/CountryFlag";
import { LoadError } from "@/components/ui/LoadError";
import { getCountryName } from "@/lib/countries";
import { cn, formatNumber } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface Channel {
  xmltvId: string;
  name: string;
  country: string;
  hasEpg: boolean;
  logoUrl: string | null;
  categories: string[] | null;
}

export default function ChannelsPageClient() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const countryFromUrl = searchParams.get("country")?.toUpperCase() ?? "";
  const qFromUrl = searchParams.get("q") ?? "";
  const epgFromUrl = searchParams.get("hasEpg") === "1";
  const pageFromUrl = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [q, setQ] = useState(qFromUrl);
  const [country, setCountry] = useState(countryFromUrl);
  const [hasEpg, setHasEpg] = useState(epgFromUrl);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(pageFromUrl);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setQ(qFromUrl);
    setCountry(countryFromUrl);
    setHasEpg(epgFromUrl);
    setPage(pageFromUrl);
  }, [qFromUrl, countryFromUrl, epgFromUrl, pageFromUrl]);

  const updateUrl = useCallback(
    (next: { q?: string; country?: string; hasEpg?: boolean; page?: number }) => {
      const params = new URLSearchParams();
      const nextQ = next.q ?? q;
      const nextCountry = next.country ?? country;
      const nextHasEpg = next.hasEpg ?? hasEpg;
      const nextPage = next.page ?? 1;
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextCountry.trim()) params.set("country", nextCountry.trim().toUpperCase());
      if (nextHasEpg) params.set("hasEpg", "1");
      if (nextPage > 1) params.set("page", String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [q, country, hasEpg, pathname, router]
  );

  const search = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (country.trim()) params.set("country", country.trim().toUpperCase());
      if (hasEpg) params.set("hasEpg", "1");
      params.set("page", String(page));
      const res = await fetch(`/api/channels?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setChannels(data.channels ?? []);
      setTotalPages(data.pagination?.pages ?? 1);
      setTotal(data.pagination?.total ?? 0);
    } catch {
      setChannels([]);
      setTotalPages(1);
      setTotal(0);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [q, country, hasEpg, page]);

  useEffect(() => {
    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const hasFilters = q.trim().length > 0 || country.trim().length > 0 || hasEpg;

  const clearFilters = () => {
    setQ("");
    setCountry("");
    setHasEpg(false);
    setPage(1);
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="page-shell py-10 sm:py-14">
      <header className="mb-8 flex flex-wrap items-center gap-4">
        {country && <CountryFlag code={country} size="md" />}
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tight">
            {country
              ? t("channels.titleCountry", { country: getCountryName(country) })
              : t("channels.title")}
          </h1>
          {country && (
            <Link
              href={`/countries/${country.toLowerCase()}`}
              className="text-sm text-[var(--primary)] hover:underline underline-offset-4 mt-1 inline-block"
            >
              {t("channels.backToCountry", { country: country.toUpperCase() })}
            </Link>
          )}
        </div>
        {!loading && (
          <p className="text-sm text-[var(--muted-foreground)] tabular-nums">
            {t("channels.resultsCount", { count: formatNumber(total, locale) })}
          </p>
        )}
      </header>

      <div className="flex flex-col lg:flex-row gap-3 mb-6">
        <label className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]"
            aria-hidden
          />
          <input
            type="search"
            placeholder={t("channels.searchPlaceholder")}
            value={q}
            onChange={(e) => {
              const value = e.target.value;
              setQ(value);
              setPage(1);
              updateUrl({ q: value, page: 1 });
            }}
            className="w-full h-11 pl-9 pr-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
            autoFocus
            aria-label={t("channels.searchPlaceholder")}
          />
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder={t("channels.countryPlaceholder")}
            value={country}
            onChange={(e) => {
              const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
              setCountry(value);
              setPage(1);
              updateUrl({ country: value, page: 1 });
            }}
            maxLength={2}
            className="w-full sm:w-28 h-11 px-3 rounded-lg border border-[var(--border)] bg-[var(--card)] uppercase"
            aria-label={t("channels.countryPlaceholder")}
          />
          <button
            type="button"
            role="switch"
            aria-checked={hasEpg}
            onClick={() => {
              const next = !hasEpg;
              setHasEpg(next);
              setPage(1);
              updateUrl({ hasEpg: next, page: 1 });
            }}
            className={cn(
              "inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border text-sm font-medium transition-colors min-w-[44px]",
              hasEpg
                ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            )}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            {t("channels.epgOnly")}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" aria-hidden />
              {t("channels.clearFilters")}
            </button>
          )}
        </div>
      </div>

      {error ? (
        <LoadError message={t("common.loadError")} onRetry={() => void search()} />
      ) : loading ? (
        <div className="space-y-2" aria-busy="true" aria-live="polite">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-[74px] rounded-lg bg-[var(--border)] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {channels.map((ch) => (
              <Link
                key={ch.xmltvId}
                href={`/channels/${encodeURIComponent(ch.xmltvId)}`}
                className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:shadow-md hover:border-[var(--foreground)]/15 transition-all"
              >
                {ch.logoUrl ? (
                  <img
                    src={ch.logoUrl}
                    alt=""
                    loading="lazy"
                    className="h-10 w-10 rounded object-contain bg-[var(--surface-muted)] shrink-0"
                  />
                ) : (
                  <div className="h-10 w-10 rounded bg-[var(--surface-muted)] flex items-center justify-center shrink-0">
                    <Radio className="h-5 w-5 text-[var(--muted-foreground)]" aria-hidden />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{ch.name}</span>
                    <CountryFlag code={ch.country} size="sm" />
                    {ch.hasEpg && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                        title={t("channelDetail.epgAvailable")}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        EPG
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-[var(--muted-foreground)]">
                    {ch.xmltvId}
                  </span>
                  {ch.categories && ch.categories.length > 0 && (
                    <p className="text-xs text-[var(--muted-foreground)] mt-1 truncate">
                      {ch.categories.slice(0, 3).join(" · ")}
                    </p>
                  )}
                </div>
              </Link>
            ))}
            {channels.length === 0 && (
              <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center">
                <Radio className="h-10 w-10 mx-auto mb-3 text-[var(--muted-foreground)]/50" aria-hidden />
                <p className="text-[var(--foreground)] font-medium mb-1">{t("channels.noResults")}</p>
                <p className="text-sm text-[var(--muted-foreground)] mb-4">
                  {hasFilters ? t("channels.searchPlaceholder") : t("channels.title")}
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-sm hover:bg-[var(--surface-muted)]"
                  >
                    <X className="h-4 w-4" aria-hidden />
                    {t("channels.clearFilters")}
                  </button>
                )}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <nav
              className="flex items-center justify-between mt-8 gap-4"
              aria-label={t("common.pagination")}
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  const next = Math.max(1, page - 1);
                  setPage(next);
                  updateUrl({ page: next });
                }}
                className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm disabled:opacity-40 min-h-[44px]"
              >
                {t("channels.prev")}
              </button>
              <span className="text-sm text-[var(--muted-foreground)] tabular-nums">
                {t("channels.pageInfo", { page, pages: totalPages })}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  updateUrl({ page: next });
                }}
                className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm disabled:opacity-40 min-h-[44px]"
              >
                {t("channels.next")}
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
