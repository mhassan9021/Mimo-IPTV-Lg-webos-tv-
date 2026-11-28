#!/usr/bin/env python3
# Static file server on 8100 plus /relay?url= proxy (test-only stand-in for the Android native fetch bridge)
import http.server, urllib.request, urllib.parse, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith("/relay?"):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            url = q.get("url", [""])[0]
            try:
                req = urllib.request.Request(url, headers={"User-Agent": q.get("ua", ["relay"])[0]})
                r = urllib.request.urlopen(req, timeout=15)
                body = r.read()
                self.send_response(r.status)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except Exception as e:
                self.send_response(502); self.end_headers()
            return
        super().do_GET()

http.server.ThreadingHTTPServer(("127.0.0.1", 8100), H).serve_forever()
