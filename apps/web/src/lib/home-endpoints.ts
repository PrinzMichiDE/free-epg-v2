export interface SampleEndpointSet {
  countryLabel: string;
  xmltv: string;
  rytec: string;
  m3u: string;
}

/**
 * Example endpoints shown in the home-page quick start panel.
 * They must match the rewrite rules in next.config.ts so the copied
 * URLs actually resolve.
 */
export function sampleEndpoints(country = "de"): SampleEndpointSet {
  const cc = country.toLowerCase();
  return {
    countryLabel: cc.toUpperCase(),
    xmltv: `/api/epg/${cc}.xml.gz`,
    rytec: `/api/epg/rytec/${cc}.xml.gz`,
    m3u: `/api/playlists/${cc}.m3u`,
  };
}
