import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ListMusic } from "lucide-react";
import { WatchPlaylistButton } from "@/components/player/WatchPlaylistButton";
import { CountryFlag } from "@/components/country/CountryFlag";
import { EpgFeedsPanel } from "@/components/epg/EpgFeedsPanel";
import { XmlUrlBox } from "@/components/epg/XmlUrlBox";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getCountryName } from "@/lib/countries";
import { getServerT } from "@/lib/i18n/server";
import { getPlaylistCountry } from "@/lib/playlists";
import { countryEpgPaths, formatNumber } from "@/lib/utils";
import { SUPPORTED_EPG_COUNTRIES } from "@freeepg/epg-sources";

export const dynamic = "force-dynamic";

export default async function PlaylistDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { t, locale } = await getServerT();
  const { code } = await params;
  const cc = code.toUpperCase();

  if (!/^[A-Z]{2}$/.test(cc)) {
    notFound();
  }

  const playlist = await getPlaylistCountry(cc);
  if (!playlist) {
    notFound();
  }

  const hasCountryEpg = SUPPORTED_EPG_COUNTRIES.includes(cc);
  const epgPaths = hasCountryEpg ? countryEpgPaths(cc) : null;
  const name = getCountryName(cc, { [cc]: playlist.name });

  return (
    <div className="page-shell py-10 sm:py-14">
      <Link
        href="/playlists"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-8 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        {t("playlistDetail.back")}
      </Link>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-4 mb-3">
          <CountryFlag code={cc} size="lg" />
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              {name}
            </h1>
            <p className="text-[var(--muted-foreground)] mt-1 font-mono text-sm">
              {t("playlistDetail.summary", {
                code: cc,
                channels: formatNumber(playlist.channelCount, locale),
                streams: formatNumber(playlist.streamCount, locale),
              })}
            </p>
          </div>
          <Badge variant={playlist.hasEpg ? "success" : "muted"}>
            {playlist.hasEpg ? t("playlistDetail.badgeCountry") : t("playlistDetail.badgeGlobal")}
          </Badge>
        </div>
        <p className="text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
          {t("playlistDetail.description", { name: playlist.name })}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <XmlUrlBox
          title={t("playlistDetail.m3uTitle")}
          description={t("playlistDetail.m3uDescription")}
          url={playlist.m3uUrl}
        />
        <XmlUrlBox
          title={t("playlistDetail.epgTitle")}
          description={
            hasCountryEpg
              ? t("playlistDetail.epgDescriptionCountry")
              : t("playlistDetail.epgDescriptionGlobal")
          }
          url={epgPaths?.xmlUrl ?? "/api/epg"}
          gzipUrl={epgPaths?.xmlGzipUrl ?? undefined}
        />
      </div>

      <div className="flex flex-wrap gap-3 mb-10">
        <WatchPlaylistButton href={`/playlists/${cc.toLowerCase()}/watch`} />
        <ButtonLink href={playlist.m3uUrl} size="md" download>
          <ListMusic className="h-4 w-4" aria-hidden />
          {t("playlistDetail.download")}
        </ButtonLink>
        <ButtonLink href={playlist.m3uUrl} variant="outline" size="md">
          {t("playlistDetail.open")}
        </ButtonLink>
      </div>

      {hasCountryEpg && (
        <section>
          <EpgFeedsPanel countryCode={cc} showEnigma2Links />
        </section>
      )}
    </div>
  );
}
