import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { channels } from "@freeepg/db";
import { Badge } from "@/components/ui/Badge";
import { getDatabase } from "@/lib/db";
import { getServerT } from "@/lib/i18n/server";
import { formatNumber } from "@/lib/utils";

const PAGE_SIZE = 50;

interface CountryChannelsSectionProps {
  code: string;
  countryCode: string;
  page: number;
}

export async function CountryChannelsSection({
  code,
  countryCode: cc,
  page,
}: CountryChannelsSectionProps) {
  const { t, locale } = await getServerT();
  let countryChannels: (typeof channels.$inferSelect)[] = [];
  let totalCount = 0;
  let loadError = false;

  try {
    const db = getDatabase();

    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(channels)
      .where(eq(channels.country, cc));

    totalCount = countRow?.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * PAGE_SIZE;

    countryChannels = await db
      .select()
      .from(channels)
      .where(eq(channels.country, cc))
      .orderBy(channels.name)
      .limit(PAGE_SIZE)
      .offset(offset);
  } catch (error) {
    console.error(`Country channels load failed for ${cc}:`, error);
    loadError = true;
  }

  if (loadError) {
    return (
      <div className="surface-card p-6">
        <p className="text-[var(--muted-foreground)]">
          {t("countryDetail.loadError")}
        </p>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageBase = `/countries/${code.toLowerCase()}`;

  if (countryChannels.length === 0) {
    return (
      <div className="surface-card p-6">
        <p className="text-[var(--muted-foreground)]">
          {t("countryDetail.empty")}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h2 className="text-xl font-semibold tracking-tight">
          {t("countryDetail.channelsTitle")}
          <span className="ml-2 text-sm font-normal text-[var(--muted-foreground)]">
            · {t("countryDetail.total", { count: formatNumber(totalCount, locale) })}
          </span>
        </h2>
        <Link
          href={`/channels?country=${cc}`}
          className="text-sm font-medium text-[var(--primary)] hover:underline underline-offset-4"
        >
          {t("countryDetail.searchAll")}
        </Link>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60">
                <th className="text-left p-3 font-medium">{t("countryDetail.tableName")}</th>
                <th className="text-left p-3 font-medium">{t("countryDetail.tableXmltvId")}</th>
                <th className="text-left p-3 font-medium">{t("countryDetail.tableEpg")}</th>
              </tr>
            </thead>
            <tbody>
              {countryChannels.map((ch) => (
                <tr
                  key={ch.id}
                  className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]/40 transition-colors"
                >
                  <td className="p-3">
                    <Link
                      href={`/channels/${encodeURIComponent(ch.xmltvId)}`}
                      className="font-medium text-[var(--primary)] hover:underline underline-offset-4"
                    >
                      {ch.name}
                    </Link>
                  </td>
                  <td className="p-3 font-mono text-xs text-[var(--muted-foreground)]">
                    {ch.xmltvId}
                  </td>
                  <td className="p-3">
                    {ch.hasEpg ? (
                      <Badge variant="success">
                        <Check className="h-3 w-3 mr-1" aria-hidden />
                        {t("countryDetail.yes")}
                      </Badge>
                    ) : (
                      <Badge variant="muted">{t("countryDetail.no")}</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <nav
          className="flex items-center justify-between gap-4 mt-6"
          aria-label={t("countryDetail.channelsTitle")}
        >
          <p className="text-sm text-[var(--muted-foreground)] tabular-nums">
            {t("countryDetail.pageInfo", { page: safePage, pages: totalPages, total: formatNumber(totalCount, locale) })}
          </p>
          <div className="flex gap-2">
            {safePage > 1 ? (
              <Link
                href={safePage === 2 ? pageBase : `${pageBase}?page=${safePage - 1}`}
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-[var(--border)] text-sm hover:bg-[var(--surface-muted)] transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                {t("countryDetail.prev")}
              </Link>
            ) : (
              <span className="inline-flex items-center h-9 px-3 text-sm text-[var(--muted-foreground)] opacity-50">
                {t("countryDetail.prev")}
              </span>
            )}
            {safePage < totalPages ? (
              <Link
                href={`${pageBase}?page=${safePage + 1}`}
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-[var(--border)] text-sm hover:bg-[var(--surface-muted)] transition-colors"
              >
                {t("countryDetail.next")}
                <ChevronRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : null}
          </div>
        </nav>
      )}
    </>
  );
}
