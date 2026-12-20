#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NFPA 1006 / FEMA US&R Shoring Simulator (Metric CM Edition)
本地端一鍵啟動腳本 (Python HTTP Server)
------------------------------------------------------------
執行方式：
  python3 run_local_server.py [--port 8080] [--no-browser]
"""

import argparse
import functools
import http.server
import os
import socket
import socketserver
import sys
import webbrowser
from pathlib import Path


def find_free_port(preferred_port: int = 8080) -> int:
    """尋找可用連接埠，若預設埠被佔用則自動遞增尋找。"""
    for port in range(preferred_port, preferred_port + 50):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return preferred_port


def main() -> None:
    parser = argparse.ArgumentParser(
        description="啟動 NFPA 1006 / FEMA US&R 結構支撐公制模擬器本地伺服器"
    )
    parser.add_argument(
        "--port", type=int, default=8080, help="指定 HTTP 連接埠 (預設: 8080)"
    )
    parser.add_argument(
        "--no-browser", action="store_true", help="啟動時不自動開啟瀏覽器"
    )
    args = parser.parse_args()

    project_dir = Path(__file__).resolve().parent
    os.chdir(project_dir)

    port = find_free_port(args.port)
    url = f"http://127.0.0.1:{port}/index.html"

    handler = functools.partial(
        http.server.SimpleHTTPRequestHandler, directory=str(project_dir)
    )
    socketserver.TCPServer.allow_reuse_address = True

    print("=" * 68)
    print("  NFPA 1006 / FEMA US&R 結構支撐工程模擬器 (Metric CM Edition)")
    print("  符合：NFPA 1006 / 2500 (1670)、FEMA US&R SOG Ed. 5.0、UN INSARAG")
    print("=" * 68)
    print(f"  專案路徑 : {project_dir}")
    print(f"  本機網址 : {url}")
    print("  停止服務 : 請按 Ctrl + C")
    print("=" * 68)

    if not args.no_browser:
        try:
            webbrowser.open(url)
        except Exception:
            pass

    try:
        with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[系統訊息] 已安全關閉本地端伺服器。")
        sys.exit(0)


if __name__ == "__main__":
    main()
