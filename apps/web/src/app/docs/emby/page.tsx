import { getServerT } from "@/lib/i18n/server";

export default async function EmbyDocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.emby.title")}</h1>
      <p>{t("docs.emby.intro")}</p>

      <h2>{t("docs.emby.setup")}</h2>
      <ol>
        <li>{t("docs.emby.step1")}</li>
        <li>{t("docs.emby.step2")}</li>
        <li>
          {t("docs.emby.fileLabel")}: <code>https://free-epg.de/api/epg/de.xml.gz</code>
        </li>
        <li>{t("docs.emby.step4")}</li>
      </ol>

      <h2>{t("docs.emby.requirements")}</h2>
      <ul>
        <li>{t("docs.emby.req1")}</li>
        <li>{t("docs.emby.req2")}</li>
        <li>{t("docs.emby.req3")}</li>
        <li>{t("docs.emby.req4")}</li>
      </ul>

      <h2>{t("docs.emby.channelIds")}</h2>
      <p>{t("docs.emby.channelIdsText")}</p>

      <h2>{t("docs.emby.jellyfin")}</h2>
      <p>{t("docs.emby.jellyfinText")}</p>
    </article>
  );
}
