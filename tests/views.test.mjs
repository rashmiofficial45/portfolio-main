import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, test } from "node:test";
import { GET, POST } from "../src/app/api/views/route.ts";

let directory;
let originalEnv;

// Isolate visitor IDs per test and keep the developer’s configured counter out of the test run.
beforeEach(() => {
  originalEnv = process.env;
  directory = mkdtempSync(join(tmpdir(), "portfolio-counter-"));
  process.env = { ...originalEnv, PORTFOLIO_VIEWS_DB: join(directory, "test.sqlite") };
  delete process.env.VERCEL;
  delete process.env.PORTFOLIO_VIEWS_ORIGIN;
  delete process.env.PORTFOLIO_VIEWS_TOKEN;
});

afterEach(() => {
  process.env = originalEnv;
  rmSync(directory, { recursive: true, force: true });
});

function visit(key, site = "same-origin") {
  const headers = new Headers({ "Sec-Fetch-Site": site });
  if (key) headers.set("Idempotency-Key", key);
  return POST(new Request("https://portfolio.test/api/views", { method: "POST", headers }));
}

test("reloading a browser profile credits it once and stores only the hash", async () => {
  const id = randomUUID();
  assert.deepEqual(await (await GET()).json(), { views: 0 });
  for (let i = 0; i < 2; i++) {
    const response = await visit(id);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { views: 1 });
  }
  const database = new DatabaseSync(process.env.PORTFOLIO_VIEWS_DB, { readOnly: true });
  try {
    const [{ visitor_hash }] = database.prepare("SELECT * FROM portfolio_visitors").all();
    assert.equal(visitor_hash, createHash("sha256").update(id).digest("hex"));
  } finally {
    database.close();
  }
  assert.deepEqual(await (await visit(randomUUID())).json(), { views: 2 });
  assert.deepEqual(await (await GET()).json(), { views: 2 });
});

test("missing, invalid and cross-site submissions leave the count unchanged", async () => {
  assert.equal((await visit()).status, 400);
  assert.equal((await visit("invalid")).status, 400);
  assert.equal((await visit(randomUUID(), "cross-site")).status, 403);
  assert.deepEqual(await (await GET()).json(), { views: 0 });
});

test("upstream writes send a hash and refuse redirects", async (t) => {
  process.env.PORTFOLIO_VIEWS_ORIGIN = "https://counter.test";
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ views: 8 }));
  const id = randomUUID();
  const response = await visit(id);
  assert.deepEqual(await response.json(), { views: 8 });
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://counter.test");
  assert.equal(options.headers.get("Authorization"), "Bearer test-only");
  assert.equal(options.headers.get("Idempotency-Key"), createHash("sha256").update(id).digest("hex"));
  assert.equal(options.cache, "no-store");
  assert.equal(options.redirect, "error");
});

test("an unconfigured deployment or invalid upstream count fails without caching", async (t) => {
  process.env.VERCEL = "1";
  assert.equal((await GET()).status, 503);
  process.env.PORTFOLIO_VIEWS_ORIGIN = "https://counter.test";
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  t.mock.method(globalThis, "fetch", async () => Response.json({ views: -1 }));
  const response = await GET();
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("a partially configured counter never records a successful visit in the wrong database", async () => {
  const id = randomUUID();
  process.env.PORTFOLIO_VIEWS_ORIGIN = "https://counter.test";
  assert.equal((await visit(id)).status, 503);
  delete process.env.PORTFOLIO_VIEWS_ORIGIN;
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  assert.equal((await visit(id)).status, 503);
  delete process.env.PORTFOLIO_VIEWS_TOKEN;
  assert.deepEqual(await (await GET()).json(), { views: 0 });
});

test("counter reads use a brief cache and never forward a visitor hash", async (t) => {
  process.env.PORTFOLIO_VIEWS_ORIGIN = "https://counter.test";
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ views: 10 }));
  const response = await GET();
  assert.deepEqual(await response.json(), { views: 10 });
  assert.equal(response.headers.get("cache-control"), "public, max-age=15");
  const [, options] = fetch.mock.calls[0].arguments;
  assert.equal(options.method, "GET");
  assert.equal(options.headers.has("Idempotency-Key"), false);
});

test("failed upstream writes cannot mark a visit as recorded", async (t) => {
  process.env.PORTFOLIO_VIEWS_ORIGIN = "https://counter.test";
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  const fetch = t.mock.method(globalThis, "fetch");
  for (const result of [
    () => new Response(null, { status: 503 }),
    () => new Response("invalid json"),
    () => Response.json({ views: 1.5 }),
    () => { throw new Error("offline"); },
  ]) {
    fetch.mock.mockImplementation(result);
    const response = await visit(randomUUID());
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("cross-origin Origin header and insecure remote upstream fail closed", async (t) => {
  for (const headers of [
    { Origin: "https://attacker.test", "Idempotency-Key": randomUUID() },
    { Origin: "null", "Idempotency-Key": randomUUID() },
    { Origin: "http://portfolio.test", Host: "portfolio.test", "X-Forwarded-Proto": "https", "Idempotency-Key": randomUUID() },
  ]) {
    assert.equal((await POST(new Request("https://portfolio.test/api/views", { method: "POST", headers }))).status, 403);
  }

  const sameHost = await POST(new Request("http://localhost:3112/api/views", {
    method: "POST",
    headers: {
      Origin: "http://127.0.0.1:3112",
      Host: "127.0.0.1:3112",
      "Sec-Fetch-Site": "same-origin",
      "Idempotency-Key": randomUUID(),
    },
  }));
  assert.equal(sameHost.status, 200);

  process.env.PORTFOLIO_VIEWS_ORIGIN = "http://counter.test";
  process.env.PORTFOLIO_VIEWS_TOKEN = "test-only";
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ views: 1 }));
  assert.equal((await visit(randomUUID())).status, 503);
  assert.equal(fetch.mock.calls.length, 0);
});
