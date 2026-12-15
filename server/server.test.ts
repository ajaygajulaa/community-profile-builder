// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "./app";
import { openDatabase, type Db } from "./db";

let db: Db;
let server: Server;
let base: string;
let uploads: string;

beforeEach(async () => {
  db = openDatabase(":memory:");
  uploads = fs.mkdtempSync(path.join(os.tmpdir(), "uploads-"));
  server = createApp(db, { uploadsDir: uploads, maxUploadBytes: 1024 }).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise((r) => server.close(r));
  db.close();
  fs.rmSync(uploads, { recursive: true, force: true });
});

const call = async (method: string, url: string, body?: unknown, token?: string) => {
  const res = await fetch(base + url, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

const register = async (email = "asha@example.com", password = "secret1") => {
  const res = await call("POST", "/api/register", { name: "Asha", email, password, interests: ["Sports"] });
  return res;
};
const adminToken = async () => (await call("POST", "/api/login", { email: "admin@gmail.com", password: "admin@123" })).body.token as string;

describe("auth", () => {
  it("stores a hash that differs from the password and never returns it", async () => {
    const res = await register();
    expect(res.status).toBe(201);
    expect(res.body.user).not.toHaveProperty("password_hash");
    expect(res.body.user.interests).toEqual(["Sports"]);
    const stored = db.prepare("SELECT password_hash FROM users WHERE email = ?").get("asha@example.com") as { password_hash: string };
    expect(stored.password_hash).not.toBe("secret1");
    expect(stored.password_hash.length).toBeGreaterThan(20);
  });

  it("logs in with the right password and returns 401 for a wrong one", async () => {
    await register();
    expect((await call("POST", "/api/login", { email: "asha@example.com", password: "secret1" })).status).toBe(200);
    expect((await call("POST", "/api/login", { email: "asha@example.com", password: "nope" })).status).toBe(401);
    expect((await call("POST", "/api/login", { email: "ghost@example.com", password: "x" })).status).toBe(401);
  });

  it("rejects a duplicate email", async () => {
    await register();
    expect((await register()).status).toBe(409);
  });

  it("treats email case and surrounding spaces as the same address", async () => {
    await register("asha@example.com");
    expect((await register(" Asha@Example.com ")).status).toBe(409);
    expect((await call("POST", "/api/login", { email: " ASHA@example.com", password: "secret1" })).status).toBe(200);
  });

  it("rejects registration without a password", async () => {
    expect((await call("POST", "/api/register", { name: "A", email: "a@b.c" })).status).toBe(400);
  });

  it("logs in the seeded admin", async () => {
    const res = await call("POST", "/api/login", { email: "admin@gmail.com", password: "admin@123" });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe("admin");
  });

  it("requires a session to read users", async () => {
    expect((await call("GET", "/api/users")).status).toBe(401);
  });
});

describe("admin-only actions", () => {
  it("blocks fund edits, member removal, contributions and uploads for non-admins", async () => {
    const { body } = await register();
    const t = body.token;
    expect((await call("PATCH", "/api/funds/ganesh_chanda", { current_amount: 1 }, t)).status).toBe(403);
    expect((await call("DELETE", `/api/users/${body.user.id}`, undefined, t)).status).toBe(403);
    expect((await call("POST", "/api/contributions", { user_id: body.user.id, fund_type: "ganesh_chanda", amount: 5 }, t)).status).toBe(403);
    expect((await call("GET", "/api/contributions", undefined, t)).status).toBe(403);
  });

  it("lets the admin edit funds and remove a member", async () => {
    const { body } = await register();
    const t = await adminToken();
    expect((await call("PATCH", "/api/funds/ganesh_chanda", { current_amount: 30000 }, t)).status).toBe(204);
    const funds = (await call("GET", "/api/funds", undefined, t)).body;
    expect(funds.find((f: { type: string }) => f.type === "ganesh_chanda").current_amount).toBe(30000);
    expect((await call("DELETE", `/api/users/${body.user.id}`, undefined, t)).status).toBe(204);
  });

  it("seeds both funds", async () => {
    const t = await adminToken();
    const funds = (await call("GET", "/api/funds", undefined, t)).body;
    expect(funds.map((f: { type: string }) => f.type).sort()).toEqual(["ganesh_chanda", "marriage_gold"]);
  });
});

describe("contributions", () => {
  it("gives correct per-person amounts and totals per fund", async () => {
    const asha = (await register("asha@example.com")).body.user;
    const ravi = (await call("POST", "/api/register", { name: "Ravi", email: "ravi@example.com", password: "pw" })).body.user;
    const t = await adminToken();
    for (const [u, f, a] of [[asha, "ganesh_chanda", 100], [asha, "ganesh_chanda", 50.5], [ravi, "ganesh_chanda", 200], [asha, "marriage_gold", 75]] as const) {
      expect((await call("POST", "/api/contributions", { user_id: u.id, fund_type: f, amount: a }, t)).status).toBe(201);
    }
    const { body } = await call("GET", "/api/contributions", undefined, t);
    expect(body.totals).toEqual({ ganesh_chanda: 350.5, marriage_gold: 75 });
    const find = (name: string, fund: string) => body.perPerson.find((p: { user_name: string; fund_type: string }) => p.user_name === name && p.fund_type === fund).amount;
    expect(find("Asha", "ganesh_chanda")).toBe(150.5);
    expect(find("Ravi", "ganesh_chanda")).toBe(200);
    expect(find("Asha", "marriage_gold")).toBe(75);
  });

  it("rejects invalid amounts, funds and unknown users", async () => {
    const asha = (await register()).body.user;
    const t = await adminToken();
    expect((await call("POST", "/api/contributions", { user_id: asha.id, fund_type: "ganesh_chanda", amount: -5 }, t)).status).toBe(400);
    expect((await call("POST", "/api/contributions", { user_id: asha.id, fund_type: "ganesh_chanda", amount: "5" }, t)).status).toBe(400);
    expect((await call("POST", "/api/contributions", { user_id: asha.id, fund_type: "other", amount: 5 }, t)).status).toBe(400);
    expect((await call("POST", "/api/contributions", { user_id: "nobody", fund_type: "ganesh_chanda", amount: 5 }, t)).status).toBe(404);
  });
});

describe("media", () => {
  const upload = async (token: string, name: string, type: string, size: number, description?: string) => {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(size)], { type }), name);
    if (description) form.append("description", description);
    return fetch(`${base}/api/media`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
  };

  it("saves the file and metadata and lists newest first", async () => {
    const t = await adminToken();
    const first = await upload(t, "a.png", "image/png", 10, "first");
    expect(first.status).toBe(201);
    const meta = await first.json();
    expect(meta).toMatchObject({ file_type: "image", file_size: 10, description: "first" });
    expect(fs.existsSync(path.join(uploads, meta.filename))).toBe(true);
    await upload(t, "b.mp4", "video/mp4", 20);
    const list = (await call("GET", "/api/media", undefined, t)).body;
    expect(list.map((m: { file_type: string }) => m.file_type)).toEqual(["video", "image"]);
    const served = await fetch(`${base}/uploads/${meta.filename}`);
    expect(served.status).toBe(200);
  });

  it("rejects oversized files", async () => {
    const t = await adminToken();
    const res = await upload(t, "big.png", "image/png", 5000);
    expect(res.status).toBe(413);
    expect((await call("GET", "/api/media", undefined, t)).body).toEqual([]);
    expect(fs.readdirSync(uploads)).toEqual([]);
  });

  it("rejects non-media files and non-admin uploads", async () => {
    const t = await adminToken();
    expect((await upload(t, "x.txt", "text/plain", 10)).status).toBe(400);
    const member = (await register()).body.token;
    expect((await upload(member, "a.png", "image/png", 10)).status).toBe(403);
  });
});
