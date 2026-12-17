# Portfolio view counter

The homepage records at most one view per browser profile with `POST /api/views`. The browser keeps a random ID in local storage and the counter stores its hash in SQLite. New browser profiles and profiles with cleared storage count as new visits. No IP address or user agent is stored by the counter.

The footer displays the total returned by the first successful visit registration. Subsequent visits use `GET /api/views` to read the total without adding a view, with a short browser and CDN cache. The distinct-browser count starts at zero in a new table. The previous aggregate is kept in its original table.

Local development stores the database in `.portfolio-data/views.sqlite`. In production, Vercel forwards requests to the VPS counter service.

The systemd service runs `server.py` from `/opt/portfolio-views` and stores its SQLite database in the persistent `portfolio-views` state directory. Its environment file is `/etc/portfolio-views.env` and must be readable only by root.

The HTTPS proxy forwards only `/api/portfolio-views` to `127.0.0.1:3188`. Set `PORTFOLIO_VIEWS_ORIGIN` in Vercel to that HTTPS endpoint and set `PORTFOLIO_VIEWS_TOKEN` to the same secret in Vercel and the service environment file. The browser only calls the portfolio endpoint.
