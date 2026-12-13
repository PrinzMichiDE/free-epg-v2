import { test } from "node:test";
import assert from "node:assert/strict";
import { sampleEndpoints } from "./home-endpoints.ts";

test("sample endpoints use the public rewrite paths", () => {
  const endpoints = sampleEndpoints("de");
  assert.equal(endpoints.countryLabel, "DE");
  assert.equal(endpoints.xmltv, "/api/epg/de.xml.gz");
  assert.equal(endpoints.rytec, "/api/epg/rytec/de.xml.gz");
  assert.equal(endpoints.m3u, "/api/playlists/de.m3u");
});

test("sample endpoints follow the requested country", () => {
  const endpoints = sampleEndpoints("GB");
  assert.equal(endpoints.countryLabel, "GB");
  assert.equal(endpoints.xmltv, "/api/epg/gb.xml.gz");
  assert.equal(endpoints.rytec, "/api/epg/rytec/gb.xml.gz");
  assert.equal(endpoints.m3u, "/api/playlists/gb.m3u");
});
