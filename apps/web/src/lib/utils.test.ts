import { test } from "node:test";
import assert from "node:assert/strict";

test("formatNumber uses the requested locale", async () => {
  const { formatNumber } = await import("./utils.ts");

  assert.equal(formatNumber(1234.5, "de-DE"), "1.234,5");
  assert.equal(formatNumber(1234.5, "en-US"), "1,234.5");
});

test("formatDate uses the requested locale and marks missing dates", async () => {
  const { formatDate } = await import("./utils.ts");
  const stamp = "2026-12-14T12:34:00Z";
  const options = { dateStyle: "medium", timeStyle: "short" } as const;

  assert.equal(
    formatDate(stamp, "en-GB"),
    new Intl.DateTimeFormat("en-GB", options).format(new Date(stamp))
  );
  assert.equal(formatDate(null, "de-DE"), "—");
  assert.equal(formatDate("not-a-date", "de-DE"), "—");
});
