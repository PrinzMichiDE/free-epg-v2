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

test("safeInternalPath accepts local paths and rejects external redirects", async () => {
  const { safeInternalPath } = await import("./url-display.ts");

  assert.equal(safeInternalPath("/admin/health"), "/admin/health");
  assert.equal(safeInternalPath("/admin?tab=1"), "/admin?tab=1");
  assert.equal(safeInternalPath("//evil.example/admin"), "/admin");
  assert.equal(safeInternalPath("https://evil.example/admin"), "/admin");
  assert.equal(safeInternalPath("javascript:alert(1)"), "/admin");
  assert.equal(safeInternalPath(null), "/admin");
});
