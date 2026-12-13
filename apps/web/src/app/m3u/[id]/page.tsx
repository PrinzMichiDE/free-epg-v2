"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { XmlUrlBox } from "@/components/epg/XmlUrlBox";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { entryStatus, matchRate } from "@/lib/m3u-review";

interface Entry {
  id: number;
  tvgName: string | null;
  tvgIdOriginal: string | null;
  tvgIdMatched: string | null;
  matchConfidence: number;
  matchMethod: string;
}

interface PlaylistReview {
  playlist: {
    name: string;
    entryCount: number;
    matchedCount: number;
    epgUrl: string;
    downloadUrl: string;
  };
  entries: Entry[];
}

type ReviewError = "notFound" | "expired" | "generic";

class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

export default function M3uReviewPage() {
  const params = useParams();
  const id = params.id as string;
  const { t } = useI18n();
  const [data, setData] = useState<PlaylistReview | null>(null);
  const [error, setError] = useState<ReviewError | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(null);

    fetch(`/api/m3u/${id}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new HttpError(response.status);
        }
        return response.json();
      })
      .then((payload: PlaylistReview) => {
        if (!payload?.playlist || !Array.isArray(payload.entries)) {
          throw new Error("invalid payload");
        }
        setData(payload);
      })
      .catch((reason: unknown) => {
        if ((reason as { name?: string })?.name === "AbortError") return;
        if (reason instanceof HttpError && reason.status === 404) setError("notFound");
        else if (reason instanceof HttpError && reason.status === 410) setError("expired");
        else setError("generic");
      });

    return () => controller.abort();
  }, [id]);

  if (error) {
    const message =
      error === "notFound"
        ? t("m3u.review.notFound")
        : error === "expired"
          ? t("m3u.review.expired")
          : t("m3u.review.loadError");

    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link href="/m3u" className="text-[var(--primary)] hover:underline mb-6 inline-block">
          {t("m3u.review.backToMatcher")}
        </Link>
        <p role="alert" className="rounded-xl border border-[var(--border)] p-6 text-[var(--muted-foreground)]">
          {message}
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-[var(--muted-foreground)]">
        {t("m3u.review.loading")}
      </div>
    );
  }

  const { playlist, entries } = data;
  const rate = matchRate(playlist.matchedCount, playlist.entryCount);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link href="/m3u" className="text-[var(--primary)] hover:underline mb-4 inline-block">
        {t("m3u.review.backToMatcher")}
      </Link>
      <h1 className="text-3xl font-bold mb-2 break-words">{playlist.name}</h1>
      <p className="text-[var(--muted-foreground)] mb-6">
        {t("m3u.review.matchedSummary", {
          matched: playlist.matchedCount,
          total: playlist.entryCount,
          rate,
        })}
      </p>

      <div className="flex flex-wrap gap-3 mb-8">
        <ButtonLink href={playlist.downloadUrl} variant="primary">
          {t("m3u.review.download")}
        </ButtonLink>
      </div>

      <div className="mb-8">
        <XmlUrlBox url={playlist.epgUrl} gzipUrl={`${playlist.epgUrl}.gz`} />
      </div>

      <div className="rounded-xl border border-[var(--border)] overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">{playlist.name}</caption>
          <thead className="bg-[var(--card)]">
            <tr>
              <th scope="col" className="p-3 text-left">{t("m3u.review.colStatus")}</th>
              <th scope="col" className="p-3 text-left">{t("m3u.review.colName")}</th>
              <th scope="col" className="p-3 text-left">{t("m3u.review.colIdAlt")}</th>
              <th scope="col" className="p-3 text-left">{t("m3u.review.colIdMatched")}</th>
              <th scope="col" className="p-3 text-left">{t("m3u.review.colConfidence")}</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-[var(--muted-foreground)]">
                  {t("m3u.review.empty")}
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const status = entryStatus(entry.matchConfidence);
                const statusLabel =
                  status === "matched"
                    ? t("m3u.review.statusMatched")
                    : status === "uncertain"
                      ? t("m3u.review.statusUncertain")
                      : t("m3u.review.statusUnmatched");
                const statusClass =
                  status === "matched"
                    ? "text-[var(--success)]"
                    : status === "uncertain"
                      ? "text-[var(--warning)]"
                      : "text-[var(--muted-foreground)]";

                return (
                  <tr key={entry.id} className="border-t border-[var(--border)] align-top">
                    <td className={`p-3 whitespace-nowrap ${statusClass}`}>{statusLabel}</td>
                    <td className="p-3 break-words">{entry.tvgName || "—"}</td>
                    <td className="p-3 font-mono text-xs break-all">{entry.tvgIdOriginal || "—"}</td>
                    <td className="p-3 font-mono text-xs break-all">{entry.tvgIdMatched || "—"}</td>
                    <td className="p-3 tabular-nums">{entry.matchConfidence}%</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
