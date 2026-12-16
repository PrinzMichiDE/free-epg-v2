"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calendar, Radio, Search, X } from "lucide-react";
import { CountryFlag } from "@/components/country/CountryFlag";
import { Badge } from "@/components/ui/Badge";
import { LoadError } from "@/components/ui/LoadError";
import { cn, formatNumber } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { ProgrammeSearchResult } from "@/lib/programmes";

type WhenFilter = "now" | "upcoming" | "all";

function formatTimeRange(start: string, stop: string, locale: string): string {
  const fmt = new Intl.DateTimeFormat(locale, { timeStyle: "short" });
  return `${fmt.format(new Date(start))} – ${fmt.format(new Date(stop))}`;
}

function programmeProgress(start: string, stop: string): number {
  const now = Date.now();
  const s = new Date(start).getTime();
  const e = new Date(stop).getTime();
  if (e <= s) return 0;
  return Math.min(100, Math.max(0, ((now - s) / (e - s)) * 100));
}

export function ProgrammesPageClient() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const intlLocale = locale === "de" ? "de-DE" : locale;

  const qFromUrl = searchParams.get("q") ?? "";
  const countryFromUrl = searchParams.get("country")?.toUpperCase() ?? "";
  const whenFromUrl = (searchParams.get("when") as WhenFilter) ?? "all";
  const pageFromUrl = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [q, setQ] = useState(qFromUrl);
  const [country, setCountry] = useState(countryFromUrl);
  const [when, setWhen] = useState<WhenFilter>(whenFromUrl);
  const [page, setPage] = useState(pageFromUrl);
  const [results, setResults] = useState<ProgrammeSearchResult[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setQ(qFromUrl);
    setCountry(countryFromUrl);
    setWhen(whenFromUrl);
    setPage(pageFromUrl);
  }, [qFromUrl, countryFromUrl, whenFromUrl, pageFromUrl]);

  const updateUrl = useCallback(
    (next: { q?: string; country?: string; when?: WhenFilter; page?: number }) => {
      const params = new URLSearchParams();
      const nextQ = next.q ?? q;
      const nextCountry = next.country ?? country;
      const nextWhen = next.when ?? when;
      const nextPage = next.page ?? 1;
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextCountry.trim()) params.set("country", nextCountry.trim().toUpperCase());
      if (nextWhen !== "all") params.set("when", nextWhen);
      if (nextPage > 1) params.set("page", String(nextPage));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [q, country, when, pathname, router]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (country) params.set("country", country);
    params.set("when", when);
    params.set("page", String(page));

    try {
      const res = await fetch(`/api/programmes?${params}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setResults(data.programmes ?? []);
      setTotalPages(data.pagination?.pages ?? 1);
      setTotal(data.pagination?.total ?? 0);
    } catch {
      setResults([]);
      setTotalPages(1);
      setTotal(0);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [q, country, when, page]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const filters: { value: WhenFilter; label: string }[] = [
    { value: "now", label: t("programmes.filterNow") },
    { value: "upcoming", label: t("programmes.filterUpcoming") },
    { value: "all", label: t("programmes.filterAll") },
  ];

  const hasFilters = q.trim().length > 0 || country.trim().length > 0 || when !== "all";

  const clearFilters = () => {
    setQ("");
    setCountry("");
    setWhen("all");
    setPage(1);
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="page-shell py-10 sm:py-14">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--accent)] mb-2 inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" aria-hidden />
            {t("programmes.badge")}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {t("programmes.title")}
          </h1>
          <p className="text-[var(--muted-foreground)] mt-2 max-w-2xl">
            {t("programmes.subtitle")}
          </p>
        </div>
        {!loading && (
          <p className="text-sm text-[var(--muted-foreground)] tabular-nums pt-2">
            {t("programmes.resultsCount", { count: formatNumber(total, locale) })}
          </p>
        )}
      </header>

      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <label className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]"
            aria-hidden
          />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              const value = e.target.value;
              setQ(value);
              setPage(1);
              updateUrl({ q: value, page: 1 });
            }}
            placeholder={t("programmes.searchPlaceholder")}
            className="w-full h-11 pl-9 pr-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
            autoFocus
            aria-label={t("programmes.searchPlaceholder")}
          />
        </label>
        <input
          type="text"
          value={country}
          onChange={(e) => {
            const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
            setCountry(value);
            setPage(1);
            updateUrl({ country: value, page: 1 });
          }}
          placeholder={t("programmes.countryFilter")}
          maxLength={2}
          className="w-full lg:w-28 h-11 px-3 rounded-lg border border-[var(--border)] bg-[var(--card)] uppercase"
          aria-label={t("programmes.countryFilter")}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-8">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setWhen(filter.value);
              setPage(1);
              updateUrl({ when: filter.value, page: 1 });
            }}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium transition-colors min-h-[40px]",
              when === filter.value
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "border border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
            )}
          >
            {filter.label}
          </button>
        ))}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--surface-muted)] min-h-[40px]"
          >
            <X className="h-4 w-4" aria-hidden />
            {t("programmes.clearFilters")}
          </button>
        )}
      </div>

      {error ? (
        <LoadError message={t("common.loadError")} onRetry={() => void load()} />
      ) : loading ? (
        <div className="space-y-3" aria-busy="true" aria-live="polite">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-[var(--border)] animate-pulse" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center">
          <Calendar className="h-10 w-10 mx-auto mb-3 text-[var(--muted-foreground)]/50" aria-hidden />
          <p className="text-[var(--foreground)] font-medium mb-1">{t("programmes.noResults")}</p>
          <p className="text-sm text-[var(--muted-foreground)] mb-4">{t("programmes.subtitle")}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] text-sm hover:bg-[var(--surface-muted)]"
            >
              <X className="h-4 w-4" aria-hidden />
              {t("programmes.clearFilters")}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((prog) => {
            const isNow =
              new Date(prog.start) <= new Date() && new Date(prog.stop) > new Date();
            return (
              <article
                key={prog.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {isNow && (
                        <Badge variant="success">{t("programmes.live")}</Badge>
                      )}
                      {prog.category && (
                        <Badge variant="muted">{prog.category}</Badge>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight">{prog.title}</h2>
                    <p className="text-sm text-[var(--muted-foreground)] tabular-nums mt-1">
                      {formatTimeRange(prog.start, prog.stop, intlLocale)}
                    </p>
                  </div>
                  <Link
                    href={`/channels/${encodeURIComponent(prog.channel.xmltvId)}`}
                    className="flex items-center gap-2 text-sm font-medium text-[var(--primary)] hover:underline shrink-0"
                  >
                    {prog.channel.logoUrl ? (
                      <img
                        src={prog.channel.logoUrl}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 rounded object-contain bg-[var(--surface-muted)]"
                      />
                    ) : (
                      <Radio className="h-4 w-4" aria-hidden />
                    )}
                    <span className="flex items-center gap-1.5">
                      <CountryFlag code={prog.channel.country} size="sm" />
                      {prog.channel.name}
                    </span>
                  </Link>
                </div>
                {prog.description && (
                  <p className="text-sm text-[var(--muted-foreground)] line-clamp-2 leading-relaxed">
                    {prog.description}
                  </p>
                )}
                {isNow && (
                  <div className="mt-3 h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden" aria-hidden>
                    <div
                      className="h-full rounded-full bg-[var(--primary)]"
                      style={{ width: `${programmeProgress(prog.start, prog.stop)}%` }}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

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
    </div>
  );
}
