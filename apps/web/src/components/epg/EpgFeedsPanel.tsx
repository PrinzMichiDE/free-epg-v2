"use client";

import Link from "next/link";
import { FileCode, Satellite } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { XmlUrlBox } from "./XmlUrlBox";

interface EpgFeedsPanelProps {
  countryCode: string;
  showEnigma2Links?: boolean;
}

export function EpgFeedsPanel({
  countryCode,
  showEnigma2Links = true,
}: EpgFeedsPanelProps) {
  const { t } = useI18n();
  const cc = countryCode.toLowerCase();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--muted-foreground)]">
        <Satellite className="h-4 w-4" aria-hidden />
        {t("epgFeeds.title")}
      </div>

      <XmlUrlBox
        title={t("epgFeeds.xmltvTitle")}
        description={t("epgFeeds.xmltvDescription")}
        url={`/api/epg/${cc}.xml`}
        gzipUrl={`/api/epg/${cc}.xml.gz`}
      />

      <XmlUrlBox
        title={t("epgFeeds.rytecTitle")}
        description={t("epgFeeds.rytecDescription")}
        url={`/api/epg/rytec/${cc}.xml`}
        gzipUrl={`/api/epg/rytec/${cc}.xml.gz`}
      />

      {showEnigma2Links && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4 text-sm">
          <p className="font-medium text-[var(--foreground)] mb-2 inline-flex items-center gap-2">
            <FileCode className="h-4 w-4" aria-hidden />
            Enigma2 / EPGImport
          </p>
          <ul className="space-y-1.5 text-[var(--muted-foreground)]">
            <li>
              <Link href="/docs/enigma2" className="text-[var(--primary)] hover:underline underline-offset-4">
                {t("epgFeeds.setupGuide")}
              </Link>
            </li>
            <li>
              <a
                href={`/api/epg/rytec/channels/${cc}.xml`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--primary)] hover:underline underline-offset-4"
              >
                {t("epgFeeds.channelTemplate", { country: cc.toUpperCase() })}
              </a>
            </li>
            <li>
              <a
                href="/api/epg/rytec/sources"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--primary)] hover:underline underline-offset-4"
              >
                {t("epgFeeds.sources")}
              </a>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
