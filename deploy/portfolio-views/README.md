# Portfolio view counter

A refresh should show the latest total without adding another view. The [Next.js route](../../src/app/api/views/route.ts) and the [SQLite service](server.py) count distinct browser profiles. A person who uses two browsers or clears site storage can count twice.

## How requests work

1. On a first visit, the browser creates a random ID in local storage and sends it to `POST /api/views`. The counter stores a hash of the ID in SQLite.
2. After successful registration, the footer can read the total with `GET /api/views`. Browser and CDN caching can briefly delay new totals.
3. The counter stores neither IP addresses nor user agents. A new table starts at zero. The earlier aggregate stays in its original table.

## Storage and deployment

Local development stores the database in `.portfolio-data/views.sqlite`. In production, Vercel forwards requests to the VPS counter service.

The systemd service runs `server.py` from `/opt/portfolio-views` and stores its SQLite database in the persistent `portfolio-views` state directory. Its environment file is `/etc/portfolio-views.env` and must be readable only by root.

The HTTPS proxy forwards only `/api/portfolio-views` to `127.0.0.1:3188`. Set `PORTFOLIO_VIEWS_ORIGIN` in Vercel to that HTTPS endpoint and set `PORTFOLIO_VIEWS_TOKEN` to the same secret in Vercel and the service environment file. The browser only calls the portfolio endpoint.
