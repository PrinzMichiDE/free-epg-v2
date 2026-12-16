import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const webRoot = path.resolve(import.meta.dirname, "../..");

const pagedViews = [
  "src/app/channels/ChannelsPageClient.tsx",
  "src/app/programmes/ProgrammesPageClient.tsx",
];

test("paged views do not hardcode the English pagination landmark label", async () => {
  for (const file of pagedViews) {
    const source = await readFile(path.join(webRoot, file), "utf-8");
    assert.ok(
      !/aria-label="Pagination"/.test(source),
      `${file} still uses a hardcoded pagination label`
    );
  }
});

test("paged views name their pagination landmark with a translated label", async () => {
  for (const file of pagedViews) {
    const source = await readFile(path.join(webRoot, file), "utf-8");
    assert.ok(
      /aria-label=\{t\("common\.pagination"\)\}/.test(source),
      `${file} does not use the localized pagination label`
    );
  }
});
