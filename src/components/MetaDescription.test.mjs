import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("page has a single meta description reading Build and share your community profile", async () => {
  const html = await readFile("index.html", "utf8");
  const tags = html.match(/<meta\s+name="description"[^>]*>/g) ?? [];
  assert.equal(tags.length, 1);
  assert.match(tags[0], /content="Build and share your community profile"/);
});
