import { test } from "node:test";
import assert from "node:assert/strict";
import { messages, translate, type MessageKey } from "./index.ts";
import { LOCALE_CODES } from "../locales.ts";

test("every locale provides a non-empty translation for every German key", () => {
  const keys = Object.keys(messages.de) as MessageKey[];

  for (const locale of LOCALE_CODES) {
    const catalog = messages[locale];
    for (const key of keys) {
      assert.ok(
        typeof catalog[key] === "string" && catalog[key].length > 0,
        `${locale} is missing ${key}`
      );
    }
  }
});

test("translate interpolates named parameters", () => {
  assert.equal(
    translate("en", "m3u.review.matchedSummary", { matched: 2, total: 4, rate: 50 }),
    "2/4 matched (50%)"
  );
});

test("translate falls back to German and then to the key", () => {
  assert.equal(translate("fr", "common.open"), translate("en", "common.open"));
  assert.equal(translate("de", "does.not.exist" as MessageKey), "does.not.exist");
});
