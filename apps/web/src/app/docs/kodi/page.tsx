import Link from "next/link";
import { getServerT } from "@/lib/i18n/server";

export default async function KodiDocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.kodi.title")}</h1>
      <ol>
        <li>{t("docs.kodi.step1")}</li>
        <li>{t("docs.kodi.step2")}</li>
        <li>
          {t("docs.kodi.urlLabel")}: <code>https://free-epg.de/api/epg/de.xml.gz</code>
        </li>
        <li>{t("docs.kodi.step4", { code: "tvg-id" })}</li>
      </ol>
      <p>
        {t("docs.kodi.tipPrefix")} <Link href="/m3u">M3U Matcher</Link>{" "}
        {t("docs.kodi.tipSuffix")}
      </p>
    </article>
  );
}
