import { test } from "node:test";
import assert from "node:assert/strict";
import { entryStatus, matchRate } from "./m3u-review.ts";

test("matchRate rounds the matched share", () => {
  assert.equal(matchRate(1, 3), 33);
  assert.equal(matchRate(2, 3), 67);
  assert.equal(matchRate(5, 5), 100);
});

test("matchRate is 0 for empty or invalid playlists", () => {
  assert.equal(matchRate(0, 0), 0);
  assert.equal(matchRate(1, 0), 0);
  assert.equal(matchRate(Number.NaN, 10), 0);
  assert.equal(matchRate(10, Number.POSITIVE_INFINITY), 0);
});

test("matchRate never exceeds the 0-100 range", () => {
  assert.equal(matchRate(15, 10), 100);
  assert.equal(matchRate(-2, 10), 0);
});

test("entryStatus buckets confidence scores", () => {
  assert.equal(entryStatus(100), "matched");
  assert.equal(entryStatus(90), "matched");
  assert.equal(entryStatus(89), "uncertain");
  assert.equal(entryStatus(60), "uncertain");
  assert.equal(entryStatus(59), "unmatched");
  assert.equal(entryStatus(Number.NaN), "unmatched");
});
