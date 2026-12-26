"""Ouvre le site dans le navigateur, avec l'éditeur Godot. Utilisation : python3 lancer.py"""

import functools
import http.server
import pathlib
import webbrowser

PORT = 8060


class Site(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".wasm": "application/wasm"}

    def end_headers(self):
        # L'éditeur Godot a besoin de ces deux en-têtes.
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *args):
        pass


dossier = pathlib.Path(__file__).resolve().parent
serveur = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Site, directory=dossier))
adresse = f"http://localhost:{PORT}/"
print(f"Le site est ouvert sur {adresse}\nLaisse cette fenêtre ouverte. Ctrl+C pour arrêter.")
webbrowser.open(adresse)
try:
    serveur.serve_forever()
except KeyboardInterrupt:
    pass
