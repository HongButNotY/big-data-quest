"""Small local server for Big Data Quest.

It does two jobs, both only on this computer (127.0.0.1):
1. Shows the study website.
2. Passes AI marking requests to the service you chose, because many services
   refuse calls made straight from a web page.

It never saves or prints your API key. To use a service that is not in the list
below, add its host name (one per line) to allowed_hosts.txt next to this file.
"""
import http.client
import os
import re
import select
import socket
import ssl
import sys
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 8765
MAX_BODY = 1_000_000
MAX_REPLY = 8_000_000
LOCAL = {"localhost", "127.0.0.1", "::1"}
CLOUD = {
    "api.anthropic.com", "api.openai.com", "generativelanguage.googleapis.com", "openrouter.ai",
    "api.groq.com", "api.mistral.ai", "api.deepseek.com", "api.x.ai", "api.together.xyz",
}
PASS_HEADERS = ("content-type", "authorization", "x-api-key", "anthropic-version")
SLIDES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "01_Lecture_Slides")
SLIDE = re.compile(r"/slides/(L\d\d_[A-Za-z_]+\.pdf)")
HIDDEN = {"server.py", "allowed_hosts.txt", "start.bat"}


def extra_hosts():
    try:
        with open(os.path.join(HERE, "allowed_hosts.txt"), encoding="utf-8-sig") as f:
            return {x.strip().lower() for x in f if x.strip() and not x.startswith("#")}
    except OSError:
        return set()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=HERE, **k)

    def log_message(self, *a):
        pass  # keep the window quiet, and never write request details

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def _text(self, code, text, kind="text/plain; charset=utf-8"):
        b = text if isinstance(text, bytes) else text.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def _own_page(self):
        """Only this website may use the server: right Host, right Origin, and our own header."""
        port = self.server.server_address[1]
        good = {f"localhost:{port}", f"127.0.0.1:{port}"}
        origin = self.headers.get("Origin")
        return (self.headers.get("Host", "") in good and self.headers.get("X-BDQ") == "1"
                and (origin is None or origin in {"http://" + h for h in good})
                and self.headers.get("Sec-Fetch-Site", "same-origin") == "same-origin")

    def _proxy(self, body):
        if not self._own_page():
            return self._text(403, "Not allowed")
        if self.path.endswith("/ping"):
            return self._text(200, "bdq-proxy")
        u = urlsplit(self.headers.get("X-Target", ""))
        host = (u.hostname or "").lower()
        local = host in LOCAL
        if u.scheme not in ("http", "https") or u.username or u.password:
            return self._text(400, '{"error":"Bad address"}', "application/json")
        if not local and host not in CLOUD | extra_hosts():
            return self._text(403, '{"error":"This host is not in the list. Add it to allowed_hosts.txt next to server.py."}', "application/json")
        if host in CLOUD and u.scheme != "https":
            return self._text(400, '{"error":"Use https for this service"}', "application/json")
        if local and u.port == self.server.server_address[1]:
            return self._text(400, '{"error":"That is the address of this website, not of an AI"}', "application/json")
        head = {h: self.headers[h] for h in PASS_HEADERS if self.headers.get(h)}
        method = "POST" if body is not None else "GET"
        path = u.path + ("?" + u.query if u.query else "")
        # "localhost" is tried as 127.0.0.1 first, which avoids a two-second wait on Windows
        names = ["127.0.0.1", "::1"] if host == "localhost" else [host]
        done = threading.Event()
        c = None
        try:
            for i, name in enumerate(names):
                if u.scheme == "https":
                    c = http.client.HTTPSConnection(name, u.port, timeout=620, context=ssl.create_default_context())
                else:
                    c = http.client.HTTPConnection(name, u.port, timeout=620)
                try:
                    c.connect()
                    break
                except OSError:
                    c.close()
                    if i == len(names) - 1:
                        raise
            head["Host"] = u.netloc
            threading.Thread(target=self._stop_if_left, args=(c, done), daemon=True).start()
            c.request(method, path, body, head)
            r = c.getresponse()  # redirects are not followed, so a key never goes to another site
            data = r.read(MAX_REPLY)
            self._text(r.status if r.status >= 200 else 502, data, "application/json")
        except (OSError, http.client.HTTPException) as e:
            try:
                self._text(502, '{"error":"Could not reach %s. Is it running? (%s)"}' % (host, type(e).__name__), "application/json")
            except OSError:
                pass  # the page stopped waiting
        finally:
            done.set()
            if c:
                c.close()

    def _stop_if_left(self, c, done):
        """If you press Stop, hang up on the AI too, so a local model stops working."""
        while not done.wait(0.4):
            try:
                ready, _, _ = select.select([self.connection], [], [], 0)
                if ready and self.connection.recv(1, socket.MSG_PEEK) == b"":
                    if c.sock:
                        c.sock.shutdown(socket.SHUT_RDWR)
                    return
            except (OSError, ValueError):
                return

    def do_GET(self):
        if self.path.startswith("/ai-proxy/"):
            return self._proxy(None)
        super().do_GET()

    def translate_path(self, path):
        """/slides/NAME.pdf shows a lecture PDF from the folder next to this one. Nothing else outside is shown."""
        m = SLIDE.fullmatch(unquote(path.split("?")[0].split("#")[0]))
        if m:
            return os.path.join(SLIDES, m.group(1))
        return super().translate_path(path)

    def send_head(self):
        """Used for GET and HEAD: never show the helper's own files."""
        name = os.path.basename(self.translate_path(unquote(self.path))).lower().rstrip(". ")
        parts = unquote(self.path.split("?")[0]).replace("\\", "/").split("/")
        if name in HIDDEN or any(x.startswith(".") for x in parts if x):
            self.send_error(404)
            return None
        return super().send_head()

    def do_POST(self):
        if not self.path.startswith("/ai-proxy/"):
            return self._text(404, "Not found")
        try:
            n = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            n = -1
        if not 0 <= n <= MAX_BODY:
            return self._text(413, '{"error":"Request too large"}', "application/json")
        self._proxy(self.rfile.read(n))


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False


def already_open():
    c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=1.5)
    try:
        c.request("GET", "/ai-proxy/ping", headers={"X-BDQ": "1"})
        return c.getresponse().read(20) == b"bdq-proxy"
    except (OSError, http.client.HTTPException):
        return False
    finally:
        c.close()


def main():
    args = [a for a in sys.argv[1:] if a.isdigit()]
    quiet = "--no-browser" in sys.argv
    if not args and already_open():
        print("Big Data Quest is already running. Opening it.")
        if not quiet:
            webbrowser.open(f"http://localhost:{PORT}/")
        return 0
    ports = [int(args[0])] if args else range(PORT, PORT + 10)
    srv = None
    for p in ports:
        try:
            srv = Server(("127.0.0.1", p), Handler)
            break
        except OSError:
            continue
    if not srv:
        print("Could not start: the ports are busy. Close the other window and try again.")
        return 1
    url = f"http://localhost:{srv.server_address[1]}/"
    print("Big Data Quest is open at", url)
    print("Keep this window open while you study. Close it to stop.")
    if srv.server_address[1] != PORT and not args:
        print("Note: the usual address was busy. Progress is saved for each address, so your")
        print("earlier progress will show again when you use", f"http://localhost:{PORT}/")
    if not quiet:
        threading.Timer(0.5, webbrowser.open, (url,)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
