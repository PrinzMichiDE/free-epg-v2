import { test } from "node:test";
import assert from "node:assert/strict";
import * as epgAccess from "./epg-access.ts";

const normalizeListId = (epgAccess as Record<string, unknown>).normalizeListId as (
  raw: string
) => string;

test("normalizeListId strips the published .xml and .xml.gz suffixes", () => {
  assert.equal(normalizeListId("abcd1234"), "abcd1234");
  assert.equal(normalizeListId("abcd1234.xml"), "abcd1234");
  assert.equal(normalizeListId("abcd1234.xml.gz"), "abcd1234");
});

test("published list EPG URLs validate after normalization", () => {
  for (const raw of ["abcd1234", "abcd1234.xml", "abcd1234.xml.gz"]) {
    assert.ok(epgAccess.isValidListId(normalizeListId(raw)), raw);
  }
});
