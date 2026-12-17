"""Run Kodefjell in the foreground on the local computer only."""

import argparse
import errno
import json
import re
from functools import partial
from http.client import HTTPConnection, HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parent / "dist"
HOST = "127.0.0.1"


def launch_path():
    # Version the entire module graph, including relative imports and workers.
    # Keeping the same host and port preserves the user's localStorage.
    version = json.loads((ROOT.parent / "package.json").read_text(encoding="utf-8"))["version"]
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
        raise ValueError("Ugyldig versjonsnummer")
    return f"/kodefjell/{version}/"


class Site(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = re.sub(r"^/kodefjell/[0-9]+\.[0-9]+\.[0-9]+/", "/", path)
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("X-Kodefjell", "local")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        if int(code) >= 400:
            super().log_request(code, size)


def already_running(port):
    connection = HTTPConnection(HOST, port, timeout=2)
    try:
        connection.request("HEAD", "/")
        with connection.getresponse() as response:
            return response.status == 200 and response.getheader("X-Kodefjell") == "local"
    except (OSError, HTTPException):
        return False
    finally:
        connection.close()


def open_windows(port):
    # Wait for Windows to forward the WSL port before opening the default browser.
    command = f"""
    $url = 'http://127.0.0.1:{port}{launch_path()}'
    for ($i = 0; $i -lt 20; $i++) {{
        try {{
            $r = Invoke-WebRequest -UseBasicParsing -Method Head -Uri $url -TimeoutSec 2 -ErrorAction Stop
            if ($r.Headers['X-Kodefjell'] -eq 'local') {{
                Start-Process -FilePath $url -ErrorAction Stop
                exit 0
            }}
        }} catch {{ }}
        Start-Sleep -Milliseconds 250
    }}
    Write-Host 'Klarte ikkje opne sida automatisk. Prøv adressa over i nettlesaren.'
    """
    try:
        return subprocess.Popen(["powershell.exe", "-NoProfile", "-NonInteractive", "-Command", command])
    except OSError:
        print("Opne adressa over i nettlesaren.", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int)
    parser.add_argument("--open", action="store_true", help="Opne standardnettlesaren i Windows")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("PORT må vere mellom 1 og 65535.")
    url = f"http://{HOST}:{args.port}{launch_path()}"
    handler = partial(Site, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer((HOST, args.port), handler)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        if not already_running(args.port):
            sys.exit(f"Port {args.port} er i bruk av eit anna program. Prøv PORT=5174 ./start.sh --open")
        print(f"Kodefjell køyrer allereie på {url}", flush=True)
        if args.open:
            opener = open_windows(args.port)
            if opener:
                opener.wait()
        return

    with server:
        print(f"Kodefjell er klart på {url}\n"
              "Lat dette vindauget stå ope medan du øver. Trykk Ctrl+C for å stoppe.", flush=True)
        if args.open:
            open_windows(args.port)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nKodefjell er stoppa.")


if __name__ == "__main__":
    main()
