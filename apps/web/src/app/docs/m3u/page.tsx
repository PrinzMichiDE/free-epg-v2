import Link from "next/link";
import { getServerT } from "@/lib/i18n/server";

export default async function M3uDocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.m3uTitle")}</h1>
      <p>{t("docs.m3u.intro")}</p>
      <h2>{t("docs.m3u.steps")}</h2>
      <ol>
        <li>
          {t("docs.m3u.step1")} <Link href="/m3u">{t("m3u.upload.title")}</Link>
        </li>
        <li>{t("docs.m3u.step2")}</li>
        <li>{t("docs.m3u.step3")}</li>
        <li>{t("docs.m3u.step4")}</li>
        <li>{t("docs.m3u.step5")}</li>
      </ol>
      <h2>{t("docs.m3u.output")}</h2>
      <pre className="font-mono text-sm bg-[var(--card)] p-4 rounded-lg">{`#EXTM3U x-tvg-url="https://free-epg.de/api/epg/m3u/abc123.xml"
#EXTINF:-1 tvg-id="ARD.de" tvg-name="Das Erste",Das Erste
http://stream-url`}</pre>
    </article>
  );
}
