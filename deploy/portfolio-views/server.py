"""Count distinct browsers that visit the portfolio homepage."""

import hmac
import json
import os
import re
import sqlite3
from contextlib import closing
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


DATABASE = Path(os.environ["STATE_DIRECTORY"]) / "views.sqlite"
TOKEN = os.environ["PORTFOLIO_VIEWS_TOKEN"].strip()
if not TOKEN:
    raise SystemExit("PORTFOLIO_VIEWS_TOKEN must not be empty.")
AUTHORIZATION = "Bearer " + TOKEN


class CounterHandler(BaseHTTPRequestHandler):
    timeout = 5

    def log_message(self, format_string, *args):
        # Requests do not need to be logged.
        pass

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        self.handle_views(record=False)

    def do_POST(self):
        self.handle_views(record=True)

    def handle_views(self, record):
        if self.path != "/api/portfolio-views":
            self.send_error(404)
            return
        supplied = self.headers.get("Authorization", "").encode()
        if not hmac.compare_digest(supplied, AUTHORIZATION.encode()):
            self.send_error(401)
            return

        visitor_hash = self.headers.get("Idempotency-Key")
        if visitor_hash is not None and not re.fullmatch(r"[a-f0-9]{64}", visitor_hash):
            self.send_error(400)
            return

        try:
            with closing(sqlite3.connect(DATABASE, timeout=2)) as database, database:
                if record and visitor_hash is None:
                    # Support the previous Vercel deployment during the rollout.
                    views = database.execute(
                        """
                        INSERT INTO portfolio_views (id, views) VALUES (1, 1)
                        ON CONFLICT (id) DO UPDATE SET views = views + 1
                        RETURNING views
                        """
                    ).fetchone()[0]
                else:
                    # The unique visitor hash makes a retry safe even if the previous response was lost.
                    if record:
                        database.execute(
                            """
                            INSERT INTO portfolio_visitors (visitor_hash) VALUES (?)
                            ON CONFLICT (visitor_hash) DO NOTHING
                            """,
                            (visitor_hash,),
                        )
                    views = database.execute(
                        "SELECT COUNT(*) FROM portfolio_visitors"
                    ).fetchone()[0]
        except sqlite3.Error:
            self.send_error(503)
            return

        body = json.dumps({"views": views}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    with closing(sqlite3.connect(DATABASE)) as database, database:
        database.execute("""
            CREATE TABLE IF NOT EXISTS portfolio_views (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                views INTEGER NOT NULL
            )
        """)
        database.execute("""
            CREATE TABLE IF NOT EXISTS portfolio_visitors (
                visitor_hash TEXT PRIMARY KEY
            ) WITHOUT ROWID
        """)
    with HTTPServer(("127.0.0.1", 3188), CounterHandler) as server:
        server.serve_forever()
