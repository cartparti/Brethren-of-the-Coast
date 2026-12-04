#!/usr/bin/env python3
"""Make a standalone single-file copy of the game (three.js and fonts from CDNs, no service worker),
for hosting anywhere a single HTML file is accepted.

  python3 tools/artifact.py OUT.html"""
import sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) < 2: sys.exit(__doc__)
s = (root / 'web/index.html').read_text()
HEAD_END = '</head><body>\n'; SW = "\n<script>\nif('serviceWorker'"
body = s[s.index(HEAD_END) + len(HEAD_END):s.rindex(SW)]
fonts = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pirata+One&family=UnifrakturMaguntia&family=IM+Fell+English+SC&family=Rajdhani:wght@500;600;700&family=Share+Tech+Mono&display=swap">\n')
a = '<title>Brethren of the Coast</title>\n'; assert body.startswith(a)
body = a + fonts + body[len(a):]
v = '<script src="vendor/three.min.js"></script>'; assert v in body
body = body.replace(v, '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>')
pathlib.Path(sys.argv[1]).write_text(body); print('wrote', sys.argv[1], len(body), 'bytes')
