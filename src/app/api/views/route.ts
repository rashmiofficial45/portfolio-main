import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const responseHeaders = { "Cache-Control": "no-store" };

export function GET() {
  return getViews();
}

export function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") {
    return new Response(null, { status: 403, headers: responseHeaders });
  }

  const visitorId = request.headers.get("Idempotency-Key");
  if (!visitorId || !visitorIdPattern.test(visitorId)) {
    return new Response(null, { status: 400, headers: responseHeaders });
  }

  // Both storage backends deduplicate on the same hash without storing the browser’s raw ID.
  return getViews(createHash("sha256").update(visitorId).digest("hex"));
}

async function getViews(visitorHash?: string) {
  // Only read-only totals can be shared between visitors. Every registration must reach storage.
  const headersForSuccess = visitorHash ? responseHeaders : {
    "Cache-Control": "public, max-age=15",
    "Vercel-CDN-Cache-Control": "public, s-maxage=30",
  };
  try {
    const upstream = process.env.PORTFOLIO_VIEWS_ORIGIN;
    const token = process.env.PORTFOLIO_VIEWS_TOKEN;
    if (upstream && token) {
      const headers = new Headers({ Authorization: `Bearer ${token}` });
      if (visitorHash) headers.set("Idempotency-Key", visitorHash);

      const response = await fetch(upstream, {
        method: visitorHash ? "POST" : "GET",
        headers,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(3500),
      });
      if (response.ok) {
        const { views } = await response.json();
        if (Number.isSafeInteger(views) && views >= 0) {
          return Response.json({ views }, { headers: headersForSuccess });
        }
      }
    } else if (!upstream && !token && process.env.VERCEL !== "1") {
      return Response.json({ views: localViews(visitorHash) }, { headers: headersForSuccess });
    }
  } catch {
    // An offline counter should leave the footer usable.
  }

  return new Response(null, { status: 503, headers: responseHeaders });
}

/** Use SQLite only on persistent local storage. A serverless instance would have its own partial count. */
function localViews(visitorHash?: string) {
  const databasePath = process.env.PORTFOLIO_VIEWS_DB
    || join(process.cwd(), ".portfolio-data", "views.sqlite");
  mkdirSync(dirname(databasePath), { recursive: true });
  const database = new DatabaseSync(databasePath);

  try {
    database.exec(`
      PRAGMA busy_timeout = 2000;
      CREATE TABLE IF NOT EXISTS portfolio_visitors (
        visitor_hash TEXT PRIMARY KEY
      ) WITHOUT ROWID;
    `);
    if (visitorHash) {
      // Let the primary key arbitrate concurrent retries in a single write.
      database.prepare(`
        INSERT INTO portfolio_visitors (visitor_hash) VALUES (?)
        ON CONFLICT (visitor_hash) DO NOTHING
      `).run(visitorHash);
    }
    const { views } = database.prepare(
      "SELECT COUNT(*) AS views FROM portfolio_visitors",
    ).get() as { views: number };
    return views;
  } finally {
    database.close();
  }
}
