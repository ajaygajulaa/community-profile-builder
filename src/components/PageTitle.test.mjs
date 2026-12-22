import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("page title reads Community Profile Builder", async () => {
  const html = await readFile("index.html", "utf8");
  assert.match(html, /<title>Community Profile Builder<\/title>/);
});
