"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Grid3x3,
  History,
  LayoutList,
  Menu,
  Play,
  Search,
  Shuffle,
  Star,
  Tv,
  X,
} from "lucide-react";
import { TvPlayer } from "@/components/player/TvPlayer";
import { ChannelEpgPanel } from "@/components/player/ChannelEpgPanel";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { PlaylistPlayerData, PlaylistPlayerEntry } from "@/lib/playlists";
import { usePlaylistFavorites } from "@/lib/player/favorites";
import { readLastChannelId, writeLastChannelId } from "@/lib/player/last-channel";
import { useChannelNavigation } from "@/lib/player/use-channel-navigation";
import { readRecentChannels, writeRecentChannel } from "@/lib/player/recent-channels";
import { readPlayerPreferences, writePlayerPreferences } from "@/lib/player/preferences";
import type { ChannelEpgProgramme } from "@/lib/player/channel-epg";

interface PlaylistWatchViewProps {
  playlist: PlaylistPlayerData;
  backHref: string;
  defaultCountry?: string | null;
}

function resolveInitialChannelId(
  playlist: PlaylistPlayerData
): string | null {
  const saved = readLastChannelId(playlist.code);
  if (saved && playlist.entries.some((entry) => entry.id === saved)) {
    return saved;
  }
  return playlist.entries[0]?.id ?? null;
}

function ChannelLogo({ entry }: { entry: PlaylistPlayerEntry }) {
  if (!entry.logoUrl) {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--surface-muted)] text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
        {entry.title.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={entry.logoUrl}
      alt=""
      loading="lazy"
      decoding="async"
      className="h-7 w-7 shrink-0 rounded-md bg-[var(--surface-muted)] object-contain p-0.5"
    />
  );
}

export function PlaylistWatchView({ playlist, backHref, defaultCountry }: PlaylistWatchViewProps) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const countryFromUrl = searchParams.get("country")?.toUpperCase() ?? "";
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [favoritesOnly, setFavoritesOnly] = useState(() => searchParams.get("fav") === "1");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [showEpgPanel, setShowEpgPanel] = useState(true);
  const [countryFilter, setCountryFilter] = useState<string>(countryFromUrl || "all");
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const hasFilters = query.trim().length > 0 || favoritesOnly || countryFilter !== "all";

  const updateUrl = (next: { q?: string; fav?: boolean; country?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    const qVal = next.q ?? query;
    const favVal = next.fav ?? favoritesOnly;
    const countryVal = next.country ?? countryFilter;
    if (qVal.trim()) params.set("q", qVal.trim()); else params.delete("q");
    if (favVal) params.set("fav", "1"); else params.delete("fav");
    if (countryVal && countryVal !== "all") params.set("country", countryVal.toUpperCase()); else params.delete("country");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearFilters = () => {
    setQuery("");
    setFavoritesOnly(false);
    setCountryFilter("all");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("fav");
    params.delete("country");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const channelFromUrl = searchParams.get("channel");
  const [activeId, setActiveId] = useState<string | null>(() => {
    if (channelFromUrl && playlist.entries.some((e) => e.id === channelFromUrl)) {
      return channelFromUrl;
    }
    return resolveInitialChannelId(playlist);
  });
  const activeItemRef = useRef<HTMLLIElement | null>(null);
  const [epgCache, setEpgCache] = useState<Map<string, ChannelEpgProgramme | null>>(new Map());
  const [recentEntries, setRecentEntries] = useState<PlaylistPlayerEntry[]>([]);

  useEffect(() => {
    setRecentEntries(
      readRecentChannels(12)
        .filter((item) => item.playlistCode === playlist.code)
        .map((item) => playlist.entries.find((entry) => entry.id === item.channelId))
        .filter((entry): entry is PlaylistPlayerEntry => Boolean(entry))
        .slice(0, 8)
    );
  }, [playlist.code, playlist.entries, activeId]);

  const { favorites, toggleFavorite, isFavorite } = usePlaylistFavorites(
    playlist.code
  );

  useEffect(() => {
    const prefs = readPlayerPreferences();
    if (prefs.viewMode) setViewMode(prefs.viewMode);
    if (typeof prefs.showEpgPanel === "boolean") setShowEpgPanel(prefs.showEpgPanel);
    if (typeof prefs.theaterMode === "boolean") setTheaterMode(prefs.theaterMode);
    // Don't restore saved country filter if we have a defaultCountry from server - user's location takes priority as default
    if (!defaultCountry && prefs.countryFilter && prefs.countryFilter !== "all") {
      setCountryFilter(prefs.countryFilter);
    }
    setPrefsLoaded(true);
  }, [defaultCountry]);

  useEffect(() => {
    if (!prefsLoaded) return;
    writePlayerPreferences({ viewMode, showEpgPanel, theaterMode, countryFilter });
  }, [viewMode, showEpgPanel, theaterMode, countryFilter, prefsLoaded]);

  const countries = useMemo(() => {
    const seen = new Map<string, string>();
    for (const entry of playlist.entries) {
      const code = entry.countryCode;
      if (code && !seen.has(code)) {
        seen.set(code, entry.groupTitle || code);
      }
    }
    return [...seen.entries()]
      .map(([code, name]) => ({ code, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "de"));
  }, [playlist.entries]);

  useEffect(() => {
    if (!defaultCountry) return;
    if (countryFromUrl) return;
    const code = defaultCountry.toUpperCase();
    if (countries.some((c) => c.code === code)) {
      setCountryFilter(code);
    }
  }, [defaultCountry, countries, countryFromUrl]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return playlist.entries.filter((entry) => {
      if (favoritesOnly && !favorites.has(entry.id)) return false;
      if (countryFilter !== "all" && entry.countryCode !== countryFilter) return false;
      if (!q) return true;
      const prog = epgCache.get(entry.tvgId);
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.groupTitle?.toLowerCase().includes(q) ||
        entry.tvgId.toLowerCase().includes(q) ||
        prog?.title?.toLowerCase().includes(q) ||
        false
      );
    });
  }, [favorites, favoritesOnly, playlist.entries, query, epgCache, countryFilter]);

  const activeChannel: PlaylistPlayerEntry | null = useMemo(() => {
    const selected = activeId
      ? playlist.entries.find((entry) => entry.id === activeId)
      : null;
    if (selected && filtered.some((entry) => entry.id === selected.id)) {
      return selected;
    }
    return filtered[0] ?? null;
  }, [activeId, filtered, playlist.entries]);

  const vibrate = (ms = 10) => {
    try {
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(ms);
    } catch {}
  };

  const [copied, setCopied] = useState(false);

  const selectChannel = (entryId: string) => {
    vibrate(8);
    setActiveId(entryId);
    writeLastChannelId(playlist.code, entryId);
    setMobileDrawerOpen(false);
    const entry = playlist.entries.find((e) => e.id === entryId);
    if (entry) {
      writeRecentChannel({
        playlistCode: playlist.code,
        channelId: entry.id,
        title: entry.title,
        logoUrl: entry.logoUrl ?? null,
      });
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("channel", entryId);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const copyCurrentLink = async () => {
    if (!activeChannel || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("channel", activeChannel.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failures
    }
  };

  const { selectPrevious, selectNext } = useChannelNavigation({
    entries: filtered,
    activeId: activeChannel?.id ?? null,
    onSelect: selectChannel,
  });

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe && filtered.length > 1) {
      selectNext();
    }
    if (isRightSwipe && filtered.length > 1) {
      selectPrevious();
    }
  };

  const shuffleChannel = () => {
    if (filtered.length === 0) return;
    const currentIndex = filtered.findIndex((e) => e.id === activeChannel?.id);
    let randomIndex;
    if (filtered.length === 1) {
      randomIndex = 0;
    } else {
      do {
        randomIndex = Math.floor(Math.random() * filtered.length);
      } while (randomIndex === currentIndex);
    }
    selectChannel(filtered[randomIndex]!.id);
  };

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeChannel?.id]);

  useEffect(() => {
    if (mobileDrawerOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileDrawerOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (event.key === "t" || event.key === "T") {
        event.preventDefault();
        setTheaterMode((v) => !v);
      } else if (event.key === "e" || event.key === "E") {
        event.preventDefault();
        setShowEpgPanel((v) => !v);
      } else if (event.key === "c" || event.key === "C") {
        event.preventDefault();
        setMobileDrawerOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const toFetch = filtered.slice(0, 20).filter((entry) => !epgCache.has(entry.tvgId));
    if (toFetch.length === 0) return;
    let cancelled = false;
    Promise.all(
      toFetch.map(async (entry) => {
        try {
          const res = await fetch(`/api/channels/${encodeURIComponent(entry.tvgId)}`);
          if (!res.ok) throw new Error("epg failed");
          const data = await res.json();
          return { tvgId: entry.tvgId, current: data.current as ChannelEpgProgramme | null };
        } catch {
          return { tvgId: entry.tvgId, current: null };
        }
      })
    ).then((results) => {
      if (cancelled) return;
      setEpgCache((prev) => {
        const next = new Map(prev);
        for (const r of results) {
          next.set(r.tvgId, r.current);
        }
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [filtered, epgCache]);

  const groups = useMemo(() => {
    const favoriteEntries = filtered.filter((entry) => favorites.has(entry.id));
    const map = new Map<string, PlaylistPlayerEntry[]>();

    if (favoriteEntries.length > 0 && !favoritesOnly) {
      map.set(t("player.favorites") || "Favorites", favoriteEntries);
    }

    for (const entry of filtered) {
      if (!favoritesOnly && favorites.has(entry.id)) continue;
      const key = entry.groupTitle ?? (t("player.allChannels") || "All channels");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(entry);
    }

    return [...map.entries()];
  }, [favorites, favoritesOnly, filtered, t]);

  return (
    <div className="page-shell py-4 sm:py-6 lg:py-8">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors min-h-[44px]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          {t("player.back")}
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheaterMode((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-sm border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm hover:bg-[var(--surface-muted)] min-h-[44px] transition-colors"
            title={theaterMode ? t("player.exitTheaterMode") : t("player.theaterMode")}
            aria-label={theaterMode ? t("player.exitTheaterMode") : t("player.theaterMode")}
          >
            <Tv className="h-4 w-4" aria-hidden />
            <span className="hidden xl:inline">{theaterMode ? t("player.exitTheaterMode") : t("player.theaterMode")}</span>
          </button>
          <button
            type="button"
            onClick={shuffleChannel}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm hover:bg-[var(--surface-muted)] min-h-[44px] transition-colors"
            title={t("player.shuffle")}
            aria-label={t("player.shuffle")}
          >
            <Shuffle className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{t("player.shuffle")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-sm border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm hover:bg-[var(--surface-muted)] min-h-[44px] transition-colors"
            aria-label={t("player.openChannels")}
          >
            <Menu className="h-4 w-4" aria-hidden />
            <span>{t("player.badge")}</span>
          </button>
        </div>
      </div>

      <header className="mb-4 sm:mb-6">
        <p className="text-xs sm:text-sm font-medium text-[var(--accent)] mb-1 inline-flex items-center gap-2">
          <Tv className="h-4 w-4" aria-hidden />
          {t("player.badge")}
        </p>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-balance font-serif">
          {playlist.name}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          {t("player.channelCount", { count: playlist.entries.length })}
        </p>
      </header>

      <div
        className={cn(
          "grid gap-4 sm:gap-6",
          theaterMode
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]"
        )}
      >
        <aside
          className={cn(
            "hidden lg:flex flex-col",
            theaterMode && "hidden",
            "max-h-none lg:min-h-[600px]",
            "rounded-sm border border-[var(--border)] bg-[var(--card)] overflow-hidden shadow-[var(--shadow-md)]"
          )}
        >
          <div className="p-3 border-b border-[var(--border)] shrink-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="relative block flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => { const v = e.target.value; setQuery(v); updateUrl({ q: v }); }}
                  placeholder={t("player.searchPlaceholder")}
                  className={cn(
                    "w-full h-11 pl-9 pr-3 rounded-sm text-base sm:text-sm",
                    "border border-[var(--border)] bg-[var(--surface-muted)]",
                    "text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]",
                    "focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                  )}
                />
              </label>
              <div className="flex items-center border border-[var(--border)] rounded-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-2 transition-colors",
                    viewMode === "list" ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "hover:bg-[var(--surface-muted)]"
                  )}
                  aria-label={t("player.channelList")}
                  aria-pressed={viewMode === "list"}
                  title={t("player.channelList")}
                >
                  <LayoutList className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "p-2 transition-colors",
                    viewMode === "grid" ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "hover:bg-[var(--surface-muted)]"
                  )}
                  aria-label={t("player.channelGrid")}
                  aria-pressed={viewMode === "grid"}
                  title={t("player.channelGrid")}
                >
                  <Grid3x3 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {countries.length > 1 && (
                <select
                  value={countryFilter}
                  onChange={(e) => { const v = e.target.value; setCountryFilter(v); updateUrl({ country: v }); }}
                  className="flex-1 min-w-[140px] h-10 rounded-sm border border-[var(--border)] bg-[var(--surface-muted)] px-2 text-xs text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                  aria-label={t("player.filterCountry")}
                >
                  <option value="all">{t("player.allCountries")}</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => { const next = !favoritesOnly; setFavoritesOnly(next); updateUrl({ fav: next }); }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium transition-colors min-h-[40px]",
                  favoritesOnly
                    ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                    : "bg-[var(--surface-muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                )}
              >
                <Star
                  className={cn("h-3.5 w-3.5", favoritesOnly && "fill-current")}
                  aria-hidden
                />
                {t("player.favoritesOnly")}
              </button>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium min-h-[40px] bg-transparent border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  {t("player.clearFilters")}
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)]">
              <span className="tabular-nums">{t("player.resultsCount", { count: filtered.length })}</span>
              {activeChannel && <span className="truncate">{t("player.current")}: {activeChannel.title}</span>}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 overscroll-contain">
            {!hasFilters && recentEntries.length > 0 && (
              <div className="mb-4">
                <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] inline-flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" aria-hidden />
                  {t("player.continueWatching")}
                </p>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {recentEntries.map((entry) => {
                    const isActive = entry.id === activeChannel?.id;
                    return (
                      <button
                        key={`recent-${entry.id}`}
                        type="button"
                        onClick={() => selectChannel(entry.id)}
                        className={cn(
                          "shrink-0 flex items-center gap-2 rounded-sm border px-2 py-1.5 min-h-[40px] max-w-[170px] transition-colors",
                          isActive
                            ? "border-[var(--accent)] bg-[var(--accent)]/10"
                            : "border-[var(--border)] bg-[var(--surface-muted)]/40 hover:bg-[var(--surface-muted)]"
                        )}
                        title={entry.title}
                      >
                        <ChannelLogo entry={entry} />
                        <span className="text-xs truncate">{entry.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {filtered.length === 0 && (
              <div className="p-6 text-center">
                <p className="text-sm text-[var(--muted-foreground)] mb-3">{t("player.noResults")}</p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-sm border border-[var(--border)] text-xs hover:bg-[var(--surface-muted)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    {t("player.clearFilters")}
                  </button>
                )}
              </div>
            )}

            {groups.map(([group, entries]) => (
              <div key={group} className="mb-4 last:mb-0">
                {groups.length > 1 && (
                  <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                    {group}
                  </p>
                )}
                {viewMode === "list" ? (
                  <ul className="space-y-0.5">
                    {entries.map((entry, idx) => {
                      const isActive = entry.id === activeChannel?.id;
                      const currentProg = epgCache.get(entry.tvgId);
                      return (
                        <li
                          key={entry.id}
                          ref={isActive ? activeItemRef : undefined}
                        >
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => toggleFavorite(entry.id)}
                              className={cn(
                                "shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-sm transition-colors",
                                isFavorite(entry.id)
                                  ? "text-[var(--accent)]"
                                  : "text-[var(--muted-foreground)] hover:text-[var(--accent)]"
                              )}
                              aria-label={
                                isFavorite(entry.id)
                                  ? t("player.removeFavorite")
                                  : t("player.addFavorite")
                              }
                            >
                              <Star
                                className={cn(
                                  "h-4 w-4",
                                  isFavorite(entry.id) && "fill-current"
                                )}
                                aria-hidden
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => selectChannel(entry.id)}
                              className={cn(
                                "flex-1 text-left px-2 py-2 rounded-sm text-sm transition-colors",
                                "flex items-center gap-2.5 min-h-[44px]",
                                isActive
                                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                                  : "text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:bg-[var(--surface-muted)]"
                              )}
                            >
                              <ChannelLogo entry={entry} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate">{entry.title}</span>
                                  {currentProg && !isActive && (
                                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" aria-hidden />
                                  )}
                                </div>
                                {currentProg && !isActive && (
                                  <p className="text-xs opacity-70 truncate mt-0.5">
                                    {currentProg.title}
                                  </p>
                                )}
                              </div>
                              {!isActive && (
                                <Play
                                  className="h-3.5 w-3.5 shrink-0 opacity-50 ml-auto"
                                  aria-hidden
                                />
                              )}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    {entries.map((entry) => {
                      const isActive = entry.id === activeChannel?.id;
                      const currentProg = epgCache.get(entry.tvgId);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => selectChannel(entry.id)}
                          className={cn(
                            "text-left p-2 rounded-sm transition-colors min-h-[60px]",
                            isActive
                              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "bg-[var(--surface-muted)]/50 hover:bg-[var(--surface-muted)]"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <ChannelLogo entry={entry} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1">
                                <p className="text-xs font-medium truncate">{entry.title}</p>
                                {currentProg && !isActive && (
                                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" aria-hidden />
                                )}
                              </div>
                              {currentProg && (
                                <p className="text-[10px] opacity-70 truncate mt-0.5">
                                  {currentProg.title}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>

        <div
          className="space-y-3 sm:space-y-4 min-w-0 order-1 lg:order-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {!hasFilters && recentEntries.length > 0 && activeChannel && recentEntries[0]?.id !== activeChannel.id && (
            <button
              type="button"
              onClick={() => selectChannel(recentEntries[0]!.id)}
              className="w-full flex items-center justify-between gap-3 rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm hover:bg-[var(--surface-muted)] min-h-[48px]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <History className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
                <span className="text-[var(--muted-foreground)]">{t("player.continueWatching")}:</span>
                <span className="truncate font-medium">{recentEntries[0]!.title}</span>
              </span>
              <span className="text-xs text-[var(--accent)] shrink-0">{t("player.resume")}</span>
            </button>
          )}
          <div className="lg:static sticky top-[var(--header-height,56px)] z-10 -mx-4 sm:mx-0 px-4 sm:px-0 bg-[var(--background)] sm:bg-transparent pt-2 sm:pt-0 pb-2 sm:pb-0">
            <TvPlayer
              channel={activeChannel}
              onPrevChannel={selectPrevious}
              onNextChannel={selectNext}
              errorLabel={t("player.playbackError")}
              loadingLabel={t("player.loading")}
              retryLabel={t("player.retry")}
              prevChannelLabel={t("player.prevChannel")}
              nextChannelLabel={t("player.nextChannel")}
              pipLabel={t("player.pip")}
              fullscreenLabel={t("player.fullscreen")}
              exitFullscreenLabel={t("player.exitFullscreen")}
              nowPlayingLabel={t("player.nowPlaying")}
            />
          </div>

          {favorites.size > 0 && (
            <div className="lg:hidden -mx-1 px-1">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
                {playlist.entries
                  .filter((e) => favorites.has(e.id))
                  .slice(0, 12)
                  .map((entry) => {
                    const isActive = entry.id === activeChannel?.id;
                    const prog = epgCache.get(entry.tvgId);
                    return (
                      <button
                        key={`quick-${entry.id}`}
                        type="button"
                        onClick={() => selectChannel(entry.id)}
                        className={cn(
                          "shrink-0 snap-start flex items-center gap-2 rounded-sm border px-2.5 py-2 min-h-[44px] max-w-[180px] transition-colors",
                          isActive
                            ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--foreground)]"
                            : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-muted)]"
                        )}
                      >
                        {entry.logoUrl ? (
                          <img src={entry.logoUrl} alt="" className="h-6 w-6 rounded-sm object-contain bg-[var(--surface-muted)]" />
                        ) : (
                          <span className="h-6 w-6 rounded-sm bg-[var(--surface-muted)] flex items-center justify-center text-[10px] font-medium">
                            {entry.title.slice(0, 2)}
                          </span>
                        )}
                        <span className="min-w-0 text-left">
                          <span className="block text-xs font-medium truncate">{entry.title}</span>
                          {prog && <span className="block text-[10px] text-[var(--muted-foreground)] truncate">{prog.title}</span>}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden w-full flex items-center justify-between gap-3 rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm hover:bg-[var(--surface-muted)] min-h-[48px]"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Menu className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
              <span className="truncate font-medium">{activeChannel?.title || t("player.openChannels")}</span>
            </span>
            <span className="text-xs text-[var(--muted-foreground)] shrink-0">
              {t("player.channelCount", { count: filtered.length })}
            </span>
          </button>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={selectPrevious}
              disabled={filtered.length < 2}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm font-medium hover:bg-[var(--surface-muted)] disabled:opacity-40 disabled:pointer-events-none min-h-[44px] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              {t("player.prevChannel")}
            </button>
            <button
              type="button"
              onClick={selectNext}
              disabled={filtered.length < 2}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm font-medium hover:bg-[var(--surface-muted)] disabled:opacity-40 disabled:pointer-events-none min-h-[44px] transition-colors"
            >
              {t("player.nextChannel")}
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-[var(--muted-foreground)] hidden sm:block">
              {t("player.keyboardHint")}
            </p>
            <div className="flex items-center gap-3 ml-auto">
              <span className="hidden md:inline text-[11px] text-[var(--muted-foreground)]">
                F · M · Space · T · E · C
              </span>
              {activeChannel && (
                <>
                  <button
                    type="button"
                    onClick={() => void copyCurrentLink()}
                    className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] min-h-[44px] inline-flex items-center gap-1.5"
                    aria-label={copied ? t("player.copiedLink") : t("player.copyLink")}
                    title={copied ? t("player.copiedLink") : t("player.copyLink")}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                    <span className="hidden sm:inline">{copied ? t("player.copiedLink") : t("player.copyLink")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEpgPanel((v) => !v)}
                    className="text-xs text-[var(--accent)] hover:underline min-h-[44px] inline-flex items-center"
                  >
                    {showEpgPanel ? t("player.hideEpg") : t("player.showEpg")}
                  </button>
                </>
              )}
            </div>
          </div>

          {activeChannel && showEpgPanel && (
            <ChannelEpgPanel
              tvgId={activeChannel.tvgId}
              channelTitle={activeChannel.title}
            />
          )}

          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed order-3 lg:order-none">
            {t("player.disclaimer")}
          </p>
        </div>
      </div>

      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] flex flex-col rounded-t-sm border-t border-[var(--border)] bg-[var(--card)] shadow-xl pb-[env(safe-area-inset-bottom)]">
            <div className="flex justify-center pt-2 pb-1">
              <div className="h-1.5 w-12 rounded-full bg-[var(--border)]" aria-hidden />
            </div>
            <div className="flex items-center justify-between px-4 pb-3 pt-1 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Tv className="h-5 w-5 text-[var(--accent)]" aria-hidden />
                <h2 className="font-semibold">{t("player.badge")}</h2>
                <span className="text-sm text-[var(--muted-foreground)]">
                  {t("player.channelCount", { count: playlist.entries.length })}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 rounded-sm hover:bg-[var(--surface-muted)] min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={t("player.closeChannels")}
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="p-3 border-b border-[var(--border)] space-y-2">
              <label className="relative block">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("player.searchPlaceholder")}
                  className="w-full h-11 pl-9 pr-3 rounded-sm text-base border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                />
              </label>
              {countries.length > 1 && (
                <select
                  value={countryFilter}
                  onChange={(e) => { const v = e.target.value; setCountryFilter(v); updateUrl({ country: v }); }}
                  className="w-full h-11 rounded-sm border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
                  aria-label={t("player.filterCountry")}
                >
                  <option value="all">{t("player.allCountries")}</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={favoritesOnly}
                  onClick={() => { const next = !favoritesOnly; setFavoritesOnly(next); updateUrl({ fav: next }); }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium transition-colors flex-1 justify-center min-h-[44px]",
                    favoritesOnly
                      ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                      : "bg-[var(--surface-muted)] text-[var(--muted-foreground)]"
                  )}
                >
                  <Star className={cn("h-3.5 w-3.5", favoritesOnly && "fill-current")} aria-hidden />
                  {t("player.favoritesOnly")}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === "list" ? "grid" : "list")}
                  className="inline-flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium bg-[var(--surface-muted)] text-[var(--muted-foreground)] min-h-[44px]"
                >
                  {viewMode === "list" ? <Grid3x3 className="h-3.5 w-3.5" /> : <LayoutList className="h-3.5 w-3.5" />}
                  {viewMode === "list" ? t("player.channelGrid") : t("player.channelList")}
                </button>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium border border-[var(--border)] text-[var(--muted-foreground)] min-h-[44px]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    {t("player.clearFilters")}
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <div className="p-6 text-center">
                  <p className="text-sm text-[var(--muted-foreground)] mb-3">{t("player.noResults")}</p>
                  {hasFilters && (
                    <button type="button" onClick={clearFilters} className="inline-flex items-center gap-2 px-3 py-2 rounded-sm border border-[var(--border)] text-xs hover:bg-[var(--surface-muted)]">
                      <X className="h-3.5 w-3.5" aria-hidden />
                      {t("player.clearFilters")}
                    </button>
                  )}
                </div>
              )}
              {groups.map(([group, entries]) => (
                <div key={group} className="mb-4 last:mb-0">
                  {groups.length > 1 && (
                    <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      {group}
                    </p>
                  )}
                  {viewMode === "list" ? (
                    <ul className="space-y-0.5">
                      {entries.map((entry) => {
                        const isActive = entry.id === activeChannel?.id;
                        const currentProg = epgCache.get(entry.tvgId);
                        return (
                          <li key={entry.id}>
                            <button
                              type="button"
                              onClick={() => selectChannel(entry.id)}
                              className={cn(
                                "w-full text-left px-2 py-2 rounded-sm text-sm transition-colors flex items-center gap-2.5 min-h-[48px]",
                                isActive
                                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                                  : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                              )}
                            >
                              <ChannelLogo entry={entry} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate">{entry.title}</span>
                                  {currentProg && !isActive && (
                                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                                  )}
                                </div>
                                {currentProg && !isActive && (
                                  <p className="text-xs opacity-70 truncate">{currentProg.title}</p>
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {entries.map((entry) => {
                        const isActive = entry.id === activeChannel?.id;
                        const currentProg = epgCache.get(entry.tvgId);
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => selectChannel(entry.id)}
                            className={cn(
                              "text-left p-2 rounded-sm transition-colors min-h-[60px]",
                              isActive
                                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                                : "bg-[var(--surface-muted)]/50"
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <ChannelLogo entry={entry} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1">
                                  <p className="text-xs font-medium truncate">{entry.title}</p>
                                  {currentProg && !isActive && (
                                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                                  )}
                                </div>
                                {currentProg && (
                                  <p className="text-[10px] opacity-70 truncate">{currentProg.title}</p>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
