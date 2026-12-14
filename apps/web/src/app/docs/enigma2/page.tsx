import Link from "next/link";
import { BASE_URL } from "@/lib/utils";
import { getServerT } from "@/lib/i18n/server";

export default async function Enigma2DocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.enigma2.title")}</h1>
      <p>{t("docs.enigma2.intro")}</p>

      <h2>{t("docs.quickStart")}</h2>
      <ol>
        <li>{t("docs.enigma2.step1")}</li>
        <li>
          {t("docs.enigma2.step2")}
          <br />
          <code>{BASE_URL}/api/epg/rytec/sources</code>
        </li>
        <li>{t("docs.enigma2.step3")}</li>
        <li>{t("docs.enigma2.step4")}</li>
      </ol>

      <h2>{t("docs.enigma2.channelMap")}</h2>
      <p>{t("docs.enigma2.channelMapIntro")}</p>
      <p>
        {t("docs.enigma2.example")}{" "}
        <code>{BASE_URL}/api/epg/rytec/channels/de.xml</code>
      </p>
      <p>{t("docs.enigma2.saveMap")}</p>

      <h2>{t("docs.enigma2.directUrls")}</h2>
      <ul>
        <li>
          {t("docs.enigma2.rytecLabel")} <code>{BASE_URL}/api/epg/rytec/de.xml.gz</code>
        </li>
        <li>
          {t("docs.enigma2.xmltvLabel")} <code>{BASE_URL}/api/epg/de.xml.gz</code>{" "}
          {t("docs.enigma2.xmltvHint")}
        </li>
      </ul>

      <p>
        {t("docs.enigma2.seeAlso")}{" "}
        <Link href="/docs/xmltv">{t("docs.xmltv.title")}</Link>{" "}
        {t("docs.common.and")}{" "}
        <Link href="/docs/kodi">{t("docs.kodi.title")}</Link>.
      </p>
    </article>
  );
}
