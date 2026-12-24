import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("page has a single meta description reading Build and share your community profile", async () => {
  const html = await readFile(new URL("../../index.html", import.meta.url), "utf8");
  const descriptions = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map((m) => m[0])
    .filter((tag) => /\bname\s*=\s*["']description["']/i.test(tag));
  assert.equal(descriptions.length, 1);
  const content = descriptions[0].match(/\bcontent\s*=\s*"([^"]*)"/i)?.[1];
  assert.equal(content, "Build and share your community profile");
});
