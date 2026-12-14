import Link from "next/link";
import { getServerT } from "@/lib/i18n/server";

export default async function DocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.title")}</h1>
      <p>{t("docs.intro")}</p>
      <h2>{t("docs.quickStart")}</h2>
      <ol>
        <li>{t("docs.quickStart.step1")}</li>
        <li>
          {t("docs.quickStart.step2")} <code>/api/epg/de.xml.gz</code>)
        </li>
        <li>{t("docs.quickStart.step3")}</li>
      </ol>
      <h2>{t("docs.endpoints")}</h2>
      <ul>
        <li>
          <code>GET /api/epg/de.xml</code> — {t("docs.endpoints.xmltvDe")}
        </li>
        <li>
          <code>GET /api/epg/de.xml.gz</code> — {t("docs.endpoints.xmltvGzip")}
        </li>
        <li>
          <code>GET /api/epg/rytec/de.xml.gz</code> — {t("docs.endpoints.rytec")}
        </li>
        <li>
          {t("docs.endpoints.integrations")}:{" "}
          <Link href="/docs/dispatcharr">Dispatcharr</Link>,{" "}
          <Link href="/docs/emby">Emby / Jellyfin</Link>,{" "}
          <Link href="/docs/kodi">Kodi</Link>
        </li>
        <li>
          <code>GET /api/epg/rytec/sources</code> — {t("docs.endpoints.sources")}
        </li>
        <li>
          <code>GET /api/epg</code> — {t("docs.endpoints.global")}
        </li>
        <li>
          <code>POST /api/m3u/upload</code> — {t("docs.endpoints.m3uUpload")}
        </li>
      </ul>
    </article>
  );
}
