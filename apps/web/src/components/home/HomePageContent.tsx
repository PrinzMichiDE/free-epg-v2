"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { SUPPORTED_EPG_COUNTRIES } from "@freeepg/epg-sources/constants";
import { CountryCard } from "@/components/country/CountryCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { absoluteUrl, copyToClipboard } from "@/lib/clipboard";
import { sampleEndpoints } from "@/lib/home-endpoints";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CountryItem {
  code: string;
  channelCount: number;
  hasEpg: boolean;
  lastUpdate: string | null;
  xmlUrl: string;
  rytecGzipUrl: string;
}

interface HomePageContentProps {
  countries: CountryItem[];
  totalChannels: number;
  activeCountries: number;
  epgFeeds: number;
}

function EndpointRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const fullUrl = absoluteUrl(value);

  const copy = async () => {
    if (await copyToClipboard(fullUrl)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <span className="text-sm font-medium text-[var(--foreground)]">{label}</span>
        <span className="text-xs text-[var(--muted-foreground)] shrink-0">{hint}</span>
      </div>
      <div className="flex gap-2">
        <code
          title={fullUrl}
          className="flex-1 min-w-0 self-center font-mono text-xs sm:text-sm text-[var(--foreground)] bg-[var(--background)] border border-[var(--border)] rounded-sm px-2.5 py-1.5 truncate"
        >
          {value}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? t("common.copied") : `${t("common.copyUrl")}: ${fullUrl}`}
          title={copied ? t("common.copied") : t("common.copyUrl")}
          className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--foreground)]/40 transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? t("common.copied") : ""}
        </span>
      </div>
    </div>
  );
}

const EXAMPLE_ENDPOINTS = sampleEndpoints("de");

function QuickStartPanel({
  title,
  xmltvLabel,
  rytecLabel,
}: {
  title: string;
  xmltvLabel: string;
  rytecLabel: string;
}) {
  const { t } = useI18n();
  return (
    <div className="surface-card p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--border)] pb-3 mb-4">
        <h2 className="font-serif text-lg font-semibold text-[var(--foreground)]">{title}</h2>
        <span className="font-mono text-xs text-[var(--muted-foreground)]">{EXAMPLE_ENDPOINTS.countryLabel}</span>
      </div>
      <div className="space-y-4">
        <EndpointRow label={xmltvLabel} value={EXAMPLE_ENDPOINTS.xmltv} hint={t("home.endpointXmltvHint")} />
        <EndpointRow label={rytecLabel} value={EXAMPLE_ENDPOINTS.rytec} hint={t("home.endpointRytecHint")} />
        <EndpointRow label="M3U" value={EXAMPLE_ENDPOINTS.m3u} hint={t("home.endpointM3uHint")} />
      </div>
      <p className="mt-4 pt-3 border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] leading-relaxed">
        Kodi · VLC · Jellyfin · Plex · Enigma2 · IPTV Smarters
      </p>
    </div>
  );
}

function StatBlock({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <div className="border-t-2 border-[var(--foreground)] pt-3 min-w-0">
      <dt className="text-sm text-[var(--muted-foreground)] mb-1">{label}</dt>
      <dd className="font-serif text-3xl font-semibold tabular-nums leading-none text-[var(--foreground)]">
        {value}
      </dd>
      {detail ? (
        <dd className="mt-1.5 text-xs text-[var(--muted-foreground)]">{detail}</dd>
      ) : null}
    </div>
  );
}

function StepItem({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description: string;
}) {
  return (
    <li className="border-t border-[var(--border)] pt-4 min-w-0">
      <span className="font-mono text-sm text-[var(--accent)]" aria-hidden="true">
        {index}
      </span>
      <h3 className="font-medium text-base text-[var(--foreground)] mt-2 mb-1.5">{title}</h3>
      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{description}</p>
    </li>
  );
}

function FormatItem({
  title,
  description,
  href,
  cta,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="surface-card p-5 flex flex-col gap-2 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
    >
      <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed flex-1">{description}</p>
      <span className="text-sm text-[var(--accent)] underline-offset-4 group-hover:underline">
        {cta}
      </span>
    </Link>
  );
}

export function HomePageContent({
  countries,
  totalChannels,
  activeCountries,
  epgFeeds,
}: HomePageContentProps) {
  const { t, locale } = useI18n();
  const numberLocale = locale === "de" ? "de-DE" : locale;
  const featuredCountries = countries
    .filter((c) => c.channelCount > 0 || c.hasEpg)
    .slice(0, 12);
  const displayCountries =
    featuredCountries.length > 0 ? featuredCountries : countries.slice(0, 12);

  return (
    <>
      <section className="border-b border-[var(--border)]">
        <div className="page-shell pt-12 sm:pt-16 lg:pt-20 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm text-[var(--muted-foreground)] mb-4">{t("home.badge")}</p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-balance mb-5 max-w-[18ch] leading-[1.05]">
                {t("home.title")}
              </h1>
              <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed mb-8 max-w-[58ch]">
                {t("home.subtitle")}
              </p>
              <div className="flex flex-col xs:flex-row flex-wrap gap-2">
                <ButtonLink href="/countries" size="lg">{t("home.ctaCountries")}</ButtonLink>
                <ButtonLink href="/playlists" variant="outline" size="lg">{t("home.ctaPlaylists")}</ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pt-2">
              <QuickStartPanel title={t("home.quickTitle")} xmltvLabel={t("common.xmltv")} rytecLabel={t("common.rytec")} />
            </div>
          </div>

          <dl className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <StatBlock label={t("home.statChannels")} value={totalChannels.toLocaleString(numberLocale)} detail={`${t("common.xmltv")} / M3U`} />
            <StatBlock label={t("home.statCountries")} value={activeCountries.toLocaleString(numberLocale)} detail={`${SUPPORTED_EPG_COUNTRIES.length} ${t("home.statCountriesTotalSuffix")}`} />
            <StatBlock label={t("home.statFeeds")} value={epgFeeds.toLocaleString(numberLocale)} />
          </dl>
        </div>
      </section>

      <div className="page-shell py-12 sm:py-16 space-y-14 sm:space-y-20">
        <section aria-labelledby="home-how-heading">
          <div className="max-w-2xl mb-8">
            <h2 id="home-how-heading" className="section-title">{t("home.howTitle")}</h2>
            <p className="text-sm text-[var(--muted-foreground)] mt-2 leading-relaxed">{t("home.howDesc")}</p>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 list-none">
            <StepItem index="01" title={t("home.how1Title")} description={t("home.how1Desc")} />
            <StepItem index="02" title={t("home.how2Title")} description={t("home.how2Desc")} />
            <StepItem index="03" title={t("home.how3Title")} description={t("home.how3Desc")} />
          </ol>
        </section>

        <section aria-labelledby="home-formats-heading">
          <div className="max-w-2xl mb-8">
            <h2 id="home-formats-heading" className="section-title">{t("home.formatsTitle")}</h2>
            <p className="text-sm text-[var(--muted-foreground)] mt-2 leading-relaxed">{t("home.formatsDesc")}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <FormatItem title={t("common.xmltv")} description={t("home.formatXmltvDesc")} href="/docs/xmltv" cta={t("common.details")} />
            <FormatItem title={t("common.rytec")} description={t("home.formatRytecDesc")} href="/docs/enigma2" cta={t("common.details")} />
            <FormatItem title="M3U" description={t("home.formatM3uDesc")} href="/docs/m3u" cta={t("common.details")} />
            <FormatItem title={t("home.ctaCountries")} description={t("home.formatCountriesDesc", { active: activeCountries, total: SUPPORTED_EPG_COUNTRIES.length })} href="/countries" cta={t("common.details")} />
          </div>
        </section>

        <section aria-labelledby="home-countries-heading">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 border-b border-[var(--border)] pb-4">
            <div>
              <h2 id="home-countries-heading" className="section-title">{t("home.sectionCountries")}</h2>
              <p className="text-sm text-[var(--muted-foreground)] mt-2 max-w-xl">{t("home.sectionCountriesDesc")}</p>
            </div>
            <Link href="/countries" className="text-sm text-[var(--accent)] underline-offset-4 hover:underline shrink-0">
              {t("home.viewAllCountries", { count: SUPPORTED_EPG_COUNTRIES.length })}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayCountries.map((c) => (
              <CountryCard key={c.code} {...c} />
            ))}
          </div>
        </section>

        <section aria-labelledby="home-playlists-heading">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 border-b border-[var(--border)] pb-4">
            <div>
              <h2 id="home-playlists-heading" className="section-title">{t("home.sectionPlaylists")}</h2>
              <p className="text-sm text-[var(--muted-foreground)] mt-2 max-w-xl">{t("home.sectionPlaylistsDesc")}</p>
            </div>
            <Link href="/playlists" className="text-sm text-[var(--accent)] underline-offset-4 hover:underline shrink-0">
              {t("home.viewAllPlaylists")}
            </Link>
          </div>

          <div className="surface-card p-5 sm:p-6 flex flex-col gap-6">
            <p className="text-sm sm:text-base text-[var(--foreground)] leading-relaxed max-w-2xl">{t("home.playlistsTeaser")}</p>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/playlists" variant="primary">{t("home.playlistsCta")}</ButtonLink>
              <ButtonLink href="/playlists/world" variant="outline">{t("world.title")}</ButtonLink>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4">
              <Link href="/programmes" className="text-sm text-[var(--foreground)] underline-offset-4 hover:text-[var(--accent)] hover:underline transition-colors">
                {t("home.ctaProgrammes")}
              </Link>
              <Link href="/docs" className="text-sm text-[var(--foreground)] underline-offset-4 hover:text-[var(--accent)] hover:underline transition-colors">
                {t("home.ctaDocs")}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
