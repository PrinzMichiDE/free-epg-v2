import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const sourcePath = path.resolve(
  import.meta.dirname,
  "../components/layout/LanguageSwitcher.tsx"
);

test("language switcher does not claim listbox semantics it cannot implement", async () => {
  const source = await readFile(sourcePath, "utf-8");
  for (const invalid of ['aria-haspopup="listbox"', 'role="listbox"', 'role="option"']) {
    assert.ok(
      !source.includes(invalid),
      `LanguageSwitcher still declares ${invalid}`
    );
  }
});

test("language switcher marks the current language with aria-current", async () => {
  const source = await readFile(sourcePath, "utf-8");
  assert.ok(
    /aria-current=\{[^}]*item\.code === locale/.test(source),
    "language options do not expose the current selection"
  );
});

test("language switcher closes on Escape and returns focus to the trigger", async () => {
  const source = await readFile(sourcePath, "utf-8");
  assert.ok(source.includes('event.key === "Escape"'), "Escape is not handled");
  assert.ok(
    /aria-expanded=\{open\}/.test(source),
    "the trigger does not expose its state"
  );
  const focusReturns = source.match(/triggerRef\.current\?\.focus\(\)/g) ?? [];
  assert.ok(
    focusReturns.length >= 2,
    "focus is not returned after Escape and after selecting a language"
  );
});
