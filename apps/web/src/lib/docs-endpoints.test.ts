import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const webRoot = path.resolve(import.meta.dirname, "../..");

function escapeLiteral(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function documentedEndpoints(): Promise<string[]> {
  const docsDir = path.join(webRoot, "src/app/docs");
  const files = (await readdir(docsDir)).filter((file) => file.endsWith(".tsx"));
  const endpoints = new Set<string>();

  for (const file of files) {
    const source = await readFile(path.join(docsDir, file), "utf-8");
    for (const match of source.matchAll(/\/api\/[A-Za-z0-9_{}."/?=&-]+/g)) {
      endpoints.add(
        match[0]
          .replace(/\{"/g, "")
          .replace(/"\}/g, "")
          .replace(/\{[A-Za-z_]+\}/g, "de")
          .split("?")[0]
      );
    }
  }

  return [...endpoints];
}

async function validEndpointPatterns(): Promise<RegExp[]> {
  const apiDir = path.join(webRoot, "src/app/api");
  const routeFiles = await readdir(apiDir, { recursive: true });
  const patterns = routeFiles
    .filter((file) => file.endsWith("route.ts"))
    .map((file) =>
      file
        .replace(/\\/g, "/")
        .replace(/\/route\.ts$/, "")
        .replace(/^.*\/src\/app\/api/, "")
    )
    .map((route) => {
      const segments = route
        .split("/")
        .filter(Boolean)
        .map((segment) =>
          segment.startsWith("[") ? "[^/]+" : escapeLiteral(segment)
        );
      return new RegExp(`^/api/${segments.join("/")}/?$`);
    });

  const config = await readFile(path.join(webRoot, "next.config.ts"), "utf-8");
  const rewrites = config.slice(config.indexOf("async rewrites()"));
  for (const match of rewrites.matchAll(/source:\s*"([^"]+)"/g)) {
    const segments = match[1]
      .split("/")
      .filter(Boolean)
      .map((segment) =>
        segment
          .replace(/^:[A-Za-z_]+/, "[^/]+")
          .replace(/\./g, "\\.")
      );
    patterns.push(new RegExp(`^/${segments.join("/")}/?$`));
  }

  return patterns;
}

test("every documented API endpoint resolves to a route or rewrite", async () => {
  const patterns = await validEndpointPatterns();

  for (const endpoint of await documentedEndpoints()) {
    assert.ok(
      patterns.some((pattern) => pattern.test(endpoint)),
      `${endpoint} has no matching route or rewrite`
    );
  }
});
