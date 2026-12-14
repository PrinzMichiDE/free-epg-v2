import { getServerT } from "@/lib/i18n/server";

export default async function DispatcharrDocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.dispatcharr.title")}</h1>
      <p>{t("docs.dispatcharr.intro")}</p>

      <h2>{t("docs.dispatcharr.addSource")}</h2>
      <ol>
        <li>{t("docs.dispatcharr.step1")}</li>
        <li>{t("docs.dispatcharr.sourceType")}</li>
        <li>
          {t("docs.dispatcharr.urlLabel")}:{" "}
          <code>https://free-epg.de/api/epg/de.xml.gz</code>{" "}
          {t("docs.dispatcharr.urlHint", { country: "at.xml.gz" })}
        </li>
        <li>
          {t("docs.dispatcharr.nameLabel")}:{" "}
          {t("docs.dispatcharr.nameHint", { name: "FreeEPG DE" })}
        </li>
      </ol>

      <h2>{t("docs.dispatcharr.channelMapping")}</h2>
      <p>{t("docs.dispatcharr.mapping1")}</p>
      <p>{t("docs.dispatcharr.mapping2")}</p>

      <h2>{t("docs.dispatcharr.timeFormat")}</h2>
      <p>{t("docs.dispatcharr.timeText")}</p>

      <h2>{t("docs.dispatcharr.tips")}</h2>
      <ul>
        <li>{t("docs.dispatcharr.tip1")}</li>
        <li>{t("docs.dispatcharr.tip2")}</li>
        <li>{t("docs.dispatcharr.tip3")}</li>
      </ul>
    </article>
  );
}
