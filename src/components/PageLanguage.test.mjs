import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("html element has lang=\"en\"", async () => {
  const html = await readFile("index.html", "utf8");
  assert.match(html, /<html[^>]*\slang="en"/);
});
