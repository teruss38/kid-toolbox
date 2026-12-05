#!/usr/bin/env python3
"""本地预览服务器（只用标准库）。

    python3 tools/serve.py            # http://127.0.0.1:8000/
    python3 tools/serve.py 8080       # 换端口
    python3 tools/serve.py --open     # 顺手打开浏览器

和 GitHub Pages 的差别只有一个：这里显式发 no-cache，改完刷新就能看到。
"""
import argparse
import functools
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
        ".woff2": "font/woff2",
        ".svg": "image/svg+xml",
        ".js": "text/javascript",
    }

    def end_headers(self):
        # 开发时永远拿最新的文件；顺便关掉 Service Worker，免得改完看不到变化
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Service-Worker-Allowed", "/")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("  %s\n" % (fmt % args))


def main():
    ap = argparse.ArgumentParser(description="小朋友工具箱 · 本地预览")
    ap.add_argument("port", nargs="?", type=int, default=8000)
    ap.add_argument("--open", action="store_true", help="启动后打开浏览器")
    args = ap.parse_args()

    handler = functools.partial(Handler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", args.port), handler) as httpd:
        url = "http://127.0.0.1:%d/" % args.port
        print("小朋友工具箱 · 本地预览")
        print("  " + url)
        print("  Ctrl+C 停止\n")
        if args.open:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n停了。")


if __name__ == "__main__":
    main()
