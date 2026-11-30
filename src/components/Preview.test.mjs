import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, preview } from "vite";

test("built preview serves the startup shell, assets and old routes", async () => {
  const outDir = await mkdtemp(join(tmpdir(), "community-preview-"));
  let server;
  try {
    await build({ mode: "production", build: { outDir, emptyOutDir: true } });
    server = await preview({ mode: "production", build: { outDir }, preview: { host: "127.0.0.1", port: 0, strictPort: true } });
    const address = server.httpServer.address();
    assert.ok(address && typeof address !== "string");
    const origin = `http://127.0.0.1:${address.port}`;
    const root = await fetch(`${origin}/`);
    assert.equal(root.status, 200);
    assert.match(root.headers.get("content-type"), /text\/html/);
    const html = await root.text();
    assert.match(html, /<div id="root"><\/div>/);
    const script = html.match(/<script[^>]+src="([^"]+)"/);
    assert.ok(script, "built shell references a JavaScript entry");
    const asset = await fetch(new URL(script[1], origin));
    assert.equal(asset.status, 200);
    assert.match(asset.headers.get("content-type"), /javascript/);
    const stylesheet = html.match(/<link[^>]+href="([^"]+\.css)"/);
    assert.ok(stylesheet, "built shell references a stylesheet");
    const css = await fetch(new URL(stylesheet[1], origin));
    assert.equal(css.status, 200);
    assert.match(css.headers.get("content-type"), /text\/css/);
    const favicon = await fetch(`${origin}/favicon.ico`);
    assert.equal(favicon.status, 200);
    const oldLink = await fetch(`${origin}/unknown/nested?from=old-link`, { headers: { Accept: "text/html" } });
    assert.equal(oldLink.status, 200);
    assert.equal(await oldLink.text(), html);
    assert.match(await readFile(join(outDir, "_redirects"), "utf8"), /\/\*\s+\/index\.html\s+200/);
  } finally {
    if (server) await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
    await rm(outDir, { recursive: true, force: true });
  }
});
