import { getServerT } from "@/lib/i18n/server";

export default async function ApiDocsPage() {
  const { t } = await getServerT();

  return (
    <article>
      <h1>{t("docs.api.title")}</h1>
      <h2>{t("docs.api.xmlEndpoints")}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className="text-left p-2">{t("docs.api.endpoint")}</th>
            <th scope="col" className="text-left p-2">{t("docs.api.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td className="p-2 font-mono">GET /api/epg/{"{country}"}.xml</td><td className="p-2">{t("docs.api.countryEpg")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/{"{country}"}.xml.gz</td><td className="p-2">{t("docs.api.gzip")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/rytec/{"{country}"}.xml.gz</td><td className="p-2">{t("docs.api.rytec")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/rytec/sources</td><td className="p-2">{t("docs.api.sources")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/rytec/channels/{"{country}"}.xml</td><td className="p-2">{t("docs.api.channelTemplate")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/list/{"{id}"}.xml</td><td className="p-2">{t("docs.api.customList")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/m3u/{"{id}"}.xml</td><td className="p-2">{t("docs.api.m3uEpg")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/playlists/world.m3u</td><td className="p-2">{t("docs.api.worldPlaylist")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/playlists/{"{country}"}.m3u</td><td className="p-2">{t("docs.api.countryPlaylist")}</td></tr>
        </tbody>
      </table>
      <h2>{t("docs.api.jsonEndpoints")}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className="text-left p-2">{t("docs.api.endpoint")}</th>
            <th scope="col" className="text-left p-2">{t("docs.api.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td className="p-2 font-mono">GET /api/countries</td><td className="p-2">{t("docs.api.countries")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/playlists</td><td className="p-2">{t("docs.api.playlistMetadata")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/channels?q=ARD</td><td className="p-2">{t("docs.api.channelSearch")}</td></tr>
          <tr><td className="p-2 font-mono">POST /api/m3u/upload</td><td className="p-2">{t("docs.api.m3uUpload")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/{"{country}"}/now-next</td><td className="p-2">{t("docs.api.nowNext")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/epg/status</td><td className="p-2">{t("docs.api.status")}</td></tr>
          <tr><td className="p-2 font-mono">GET /api/health</td><td className="p-2">{t("docs.api.health")}</td></tr>
        </tbody>
      </table>
    </article>
  );
}
