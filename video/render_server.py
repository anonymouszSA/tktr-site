"""Servidor local do vídeo promocional TKTR.

Serve a pasta do projeto (para a página video/promo.html carregar fotos e fontes)
e recebe do navegador:
  POST /start?name=X   -> abre um ffmpeg que vai montar video/out/X_video.mp4
  POST /frame?name=X   -> um quadro JPEG (enviado em ordem)
  POST /end?name=X     -> fecha o arquivo
  POST /audio?name=X   -> salva video/out/X.wav

Uso: py video/render_server.py [caminho do ffmpeg]
"""
import http.server
import os
import shutil
import subprocess
import sys
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "video", "out")
FFMPEG = (sys.argv[1] if len(sys.argv) > 1 else None) or shutil.which("ffmpeg")
PORT = 5600
procs = {}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        name = urllib.parse.parse_qs(u.query).get("name", [""])[0]
        if not name or not name.replace("-", "").replace("_", "").isalnum():
            return self.send_error(400, "nome inválido")
        size = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(size) if size else b""
        os.makedirs(OUT, exist_ok=True)

        if u.path == "/start":
            if not FFMPEG:
                return self.send_error(500, "ffmpeg não encontrado")
            procs[name] = subprocess.Popen(
                [FFMPEG, "-y", "-loglevel", "error",
                 "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
                 "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                 "-pix_fmt", "yuv420p", "-r", "30",
                 os.path.join(OUT, f"{name}_video.mp4")],
                stdin=subprocess.PIPE)
        elif u.path == "/frame":
            procs[name].stdin.write(body)
        elif u.path == "/end":
            p = procs.pop(name)
            p.stdin.close()
            p.wait()
        elif u.path == "/audio":
            with open(os.path.join(OUT, f"{name}.wav"), "wb") as f:
                f.write(body)
        else:
            return self.send_error(404)

        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        self.wfile.write(b"ok")


if __name__ == "__main__":
    print(f"ffmpeg: {FFMPEG}")
    print(f"http://127.0.0.1:{PORT}/video/promo.html")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
