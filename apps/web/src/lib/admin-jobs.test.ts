import { test } from "node:test";
import assert from "node:assert/strict";

const stamp = "2026-12-14T12:34:00Z";

test("job timestamps use the requested locale", async () => {
  const { formatJobTimestamp } = await import("./admin-jobs.ts");
  const expected = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(stamp));

  assert.equal(formatJobTimestamp(stamp, "en-GB"), expected);
});

test("invalid job timestamps fall back to a dash", async () => {
  const { formatJobTimestamp } = await import("./admin-jobs.ts");

  assert.equal(formatJobTimestamp(undefined, "de"), "—");
  assert.equal(formatJobTimestamp("not-a-date", "de"), "—");
});
