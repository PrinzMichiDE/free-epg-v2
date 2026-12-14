import { test } from "node:test";
import assert from "node:assert/strict";

test("safeExternalHref only returns allowlisted http(s) URLs", async () => {
  const { safeExternalHref } = await import("./url-display.ts");

  assert.equal(
    safeExternalHref("https://example.com/content?id=1"),
    "https://example.com/content?id=1"
  );
  assert.equal(safeExternalHref("javascript:alert(1)"), undefined);
  assert.equal(safeExternalHref("data:text/html,<b>x</b>"), undefined);
  assert.equal(safeExternalHref("http://localhost/admin"), undefined);
  assert.equal(safeExternalHref(null), undefined);
});
