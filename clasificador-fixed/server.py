#!/usr/bin/env python3
"""Servidor local simple para el clasificador.
Ejecuta: python3 server.py
Luego abre: http://localhost:8080
"""
import http.server, socketserver, os

PORT = 8080
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        super().end_headers()

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"✅ Servidor iniciado en http://localhost:{PORT}")
    print("   Presiona Ctrl+C para detener.")
    httpd.serve_forever()
