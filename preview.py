import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
GIF_FOLDER = ROOT / "assets" / "gifs"
GIF_INDEX = "/assets/gifs/index.json"
SOUNDTRACK = "/assets/music.mp3"


class PreviewHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        path = urlsplit(self.path).path
        if path == SOUNDTRACK:
            del self.headers["If-Modified-Since"]
        if path != GIF_INDEX:
            return super().send_head()

        filenames = [
            file.name for file in GIF_FOLDER.glob("*")
            if file.is_file() and file.suffix.lower() == ".gif" and not file.name.startswith(".")
        ]
        data = json.dumps(filenames, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        return BytesIO(data)

    def end_headers(self):
        if urlsplit(self.path).path in (GIF_INDEX, SOUNDTRACK):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8000), PreviewHandler) as server:
        print("http://127.0.0.1:8000/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
