import Link from "next/link";
import { ChevronLeft, Globe2, ListMusic } from "lucide-react";
import { WatchPlaylistButton } from "@/components/player/WatchPlaylistButton";
import { XmlUrlBox } from "@/components/epg/XmlUrlBox";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getServerT } from "@/lib/i18n/server";
import {
  getWorldPlaylistMeta,
  WORLD_PLAYLIST_MAX_ENTRIES,
} from "@/lib/playlists";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WorldPlaylistPage() {
  const { t, locale } = await getServerT();
  let world: Awaited<ReturnType<typeof getWorldPlaylistMeta>> | null = null;

  try {
    world = await getWorldPlaylistMeta();
  } catch {
    world = null;
  }

  if (!world) {
    return (
      <div className="page-shell py-10 sm:py-14">
        <p className="text-[var(--muted-foreground)]">
          {t("playlistWorld.unavailable")}
        </p>
      </div>
    );
  }

  return (
    <div className="page-shell py-10 sm:py-14">
      <Link
        href="/playlists"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-8 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
        {t("playlistWorld.back")}
      </Link>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-4 mb-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Globe2 className="h-7 w-7" aria-hidden />
          </span>
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              {world.name}
            </h1>
            <p className="text-[var(--muted-foreground)] mt-1 text-sm">
              {t("playlistWorld.summary", {
                countries: formatNumber(world.countryCount, locale),
                channels: formatNumber(world.channelCount, locale),
                max: formatNumber(WORLD_PLAYLIST_MAX_ENTRIES, locale),
              })}
            </p>
          </div>
          <Badge variant="success">Global-Lite EPG</Badge>
        </div>
        <p className="text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
          {t("playlistWorld.description")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <XmlUrlBox
          title={t("playlistWorld.m3uTitle")}
          description={t("playlistWorld.m3uDescription")}
          url={world.m3uUrl}
        />
        <XmlUrlBox
          title={t("playlistWorld.epgTitle")}
          description={t("playlistWorld.epgDescription")}
          url="/api/epg"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <WatchPlaylistButton href="/playlists/world/watch" />
        <ButtonLink href={world.m3uUrl} size="md" download>
          <ListMusic className="h-4 w-4" aria-hidden />
          {t("playlistWorld.download")}
        </ButtonLink>
        <ButtonLink href={world.m3uUrl} variant="outline" size="md">
          {t("playlistWorld.open")}
        </ButtonLink>
      </div>
    </div>
  );
}
